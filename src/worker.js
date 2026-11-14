export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Intercept video requests to provide spec-compliant HTTP 206 Partial Content (Range requests)
    if (url.pathname.startsWith('/videos/')) {
      const rangeHeader = request.headers.get('Range');
      const assetResponse = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }));

      if (!rangeHeader) {
        const newHeaders = new Headers(assetResponse.headers);
        newHeaders.set('Accept-Ranges', 'bytes');
        newHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
        newHeaders.set('X-Worker-Debug', 'no-range');
        return new Response(assetResponse.body, {
          status: assetResponse.status,
          statusText: assetResponse.statusText,
          headers: newHeaders,
        });
      }

      const arrayBuffer = await assetResponse.arrayBuffer();
      const totalSize = arrayBuffer.byteLength;

      const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
      if (!match) {
        const newHeaders = new Headers(assetResponse.headers);
        newHeaders.set('Accept-Ranges', 'bytes');
        newHeaders.set('X-Worker-Debug', 'bad-range-match');
        return new Response(arrayBuffer, {
          status: 200,
          headers: newHeaders,
        });
      }

      const start = parseInt(match[1], 10);
      const end = match[2] ? parseInt(match[2], 10) : totalSize - 1;

      if (start >= totalSize || end >= totalSize || start > end) {
        return new Response(null, {
          status: 416,
          headers: {
            'Content-Range': `bytes */${totalSize}`,
            'Accept-Ranges': 'bytes',
          },
        });
      }

      const chunk = arrayBuffer.slice(start, end + 1);

      return new Response(chunk, {
        status: 206,
        headers: {
          'Content-Type': assetResponse.headers.get('Content-Type') || 'video/mp4',
          'Content-Length': String(chunk.byteLength),
          'Content-Range': `bytes ${start}-${end}/${totalSize}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Worker-Debug': `sliced-${start}-${end}`,
        },
      });
    }

    // Default static assets fetch
    const response = await env.ASSETS.fetch(request);
    return response;
  },
};
