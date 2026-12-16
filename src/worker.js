const STATIC_ASSET_EXT_RE = /\.(?:js|mjs|css|map|mp4|webm|mov|jpg|jpeg|png|webp|avif|gif|svg|ico|woff2?|ttf|eot|json|txt)$/i;

/**
 * Stream-slice a ReadableStream to [start, end] inclusive without buffering
 * the entire asset in Worker memory.
 */
function sliceStream(body, start, end) {
  if (!body) return null;
  const reader = body.getReader();
  let offset = 0;

  return new ReadableStream({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        const chunkStart = offset;
        const chunkEnd = offset + value.byteLength - 1;
        offset += value.byteLength;

        if (chunkEnd < start) {
          continue;
        }
        if (chunkStart > end) {
          await reader.cancel();
          controller.close();
          return;
        }

        const sliceStart = Math.max(0, start - chunkStart);
        const sliceEnd = Math.min(value.byteLength, end - chunkStart + 1);
        controller.enqueue(value.subarray(sliceStart, sliceEnd));

        if (chunkEnd >= end) {
          await reader.cancel();
          controller.close();
          return;
        }
        return;
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}

function parseRangeHeader(rangeHeader, totalSize) {
  const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
  if (!match) return { invalidSyntax: true };

  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return { invalidSyntax: true };

  let start;
  let end;
  if (rawStart === '') {
    // Suffix range: bytes=-500 (last 500 bytes)
    const suffixLength = parseInt(rawEnd, 10);
    if (!suffixLength || suffixLength <= 0) return { unsatisfiable: true };
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = parseInt(rawStart, 10);
    end = rawEnd ? Math.min(parseInt(rawEnd, 10), totalSize - 1) : totalSize - 1;
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start >= totalSize || start > end) {
    return { unsatisfiable: true };
  }
  return { start, end };
}

async function handleVideoRequest(request, env, ctx, url) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(url.toString(), { method: 'GET' });

  // Serve from Cloudflare's edge Cache API when warm. caches.default natively
  // handles Range requests against a cached 200 OK entry and streams 206
  // Partial Content directly at the edge without touching Worker JS memory.
  if (cache && (request.method === 'GET' || request.method === 'HEAD')) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
  }

  const assetResponse = await env.ASSETS.fetch(cacheKey);
  if (!assetResponse.ok) {
    return assetResponse;
  }

  const contentType = assetResponse.headers.get('Content-Type') || 'video/mp4';
  const contentLengthHeader = assetResponse.headers.get('Content-Length');
  const etag = assetResponse.headers.get('ETag');

  const baseHeaders = new Headers();
  baseHeaders.set('Content-Type', contentType);
  baseHeaders.set('Accept-Ranges', 'bytes');
  baseHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (contentLengthHeader) baseHeaders.set('Content-Length', contentLengthHeader);
  if (etag) baseHeaders.set('ETag', etag);

  const rangeHeader = request.headers.get('Range');

  // Populate edge cache with the full 200 OK response in the background.
  if (cache && request.method === 'GET') {
    const cacheableResponse = new Response(assetResponse.clone().body, {
      status: 200,
      headers: baseHeaders,
    });
    ctx.waitUntil(cache.put(cacheKey, cacheableResponse));
  }

  if (!rangeHeader) {
    return new Response(request.method === 'HEAD' ? null : assetResponse.body, {
      status: 200,
      headers: baseHeaders,
    });
  }

  let totalSize = contentLengthHeader ? parseInt(contentLengthHeader, 10) : NaN;
  let fallbackBuffer = null;

  if (!Number.isFinite(totalSize)) {
    fallbackBuffer = await assetResponse.arrayBuffer();
    totalSize = fallbackBuffer.byteLength;
  }

  const parsed = parseRangeHeader(rangeHeader, totalSize);
  if (parsed.invalidSyntax) {
    return new Response(request.method === 'HEAD' ? null : (fallbackBuffer || assetResponse.body), {
      status: 200,
      headers: baseHeaders,
    });
  }
  if (parsed.unsatisfiable) {
    if (assetResponse.body) await assetResponse.body.cancel().catch(() => {});
    return new Response(null, {
      status: 416,
      headers: {
        'Content-Range': `bytes */${totalSize}`,
        'Accept-Ranges': 'bytes',
      },
    });
  }

  const { start, end } = parsed;
  const partLength = end - start + 1;

  const partialHeaders = new Headers(baseHeaders);
  partialHeaders.set('Content-Length', String(partLength));
  partialHeaders.set('Content-Range', `bytes ${start}-${end}/${totalSize}`);

  if (request.method === 'HEAD') {
    if (assetResponse.body) await assetResponse.body.cancel().catch(() => {});
    return new Response(null, { status: 206, headers: partialHeaders });
  }

  const body = fallbackBuffer
    ? fallbackBuffer.slice(start, end + 1)
    : sliceStream(assetResponse.body, start, end);

  return new Response(body, {
    status: 206,
    headers: partialHeaders,
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Force HTTPS. The zone's "Always Use HTTPS" setting is off and this
    // project's Cloudflare API token doesn't have permission to flip it,
    // so enforce the redirect here instead.
    if (url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith('/videos/')) {
      return handleVideoRequest(request, env, ctx, url);
    }

    const response = await env.ASSETS.fetch(request);
    const contentType = response.headers.get('Content-Type') || '';

    // Never serve the SPA index.html fallback with 200 OK for missing static
    // asset files (e.g. stale hashed JS chunks from an older deploy).
    const isStaticPath =
      url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/images/') ||
      url.pathname.startsWith('/frames/') ||
      STATIC_ASSET_EXT_RE.test(url.pathname);

    if (isStaticPath && contentType.includes('text/html')) {
      return new Response('Not Found', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
          'Cloudflare-CDN-Cache-Control': 'no-store',
        },
      });
    }

    // Prevent both browsers and Cloudflare's edge from caching index.html so
    // deploys never point visitors at stale JS chunk hashes.
    if (contentType.includes('text/html')) {
      const newHeaders = new Headers(response.headers);
      newHeaders.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      newHeaders.set('Cloudflare-CDN-Cache-Control', 'no-store');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    return response;
  },
};
