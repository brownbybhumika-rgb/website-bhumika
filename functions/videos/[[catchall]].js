export async function onRequest(context) {
  const { request, env } = context;
  const rangeHeader = request.headers.get("Range");

  // Fetch underlying clean asset without Range header to always get 200 OK
  const cleanRequest = new Request(request.url, { method: "GET" });
  const assetResponse = await env.ASSETS.fetch(cleanRequest);

  if (!rangeHeader || assetResponse.status !== 200) {
    const newHeaders = new Headers(assetResponse.headers);
    newHeaders.set("Accept-Ranges", "bytes");
    newHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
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
    newHeaders.set("Accept-Ranges", "bytes");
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
        "Content-Range": `bytes */${totalSize}`,
        "Accept-Ranges": "bytes",
      },
    });
  }

  const chunk = arrayBuffer.slice(start, end + 1);

  return new Response(chunk, {
    status: 206,
    headers: {
      "Content-Type": assetResponse.headers.get("Content-Type") || "video/mp4",
      "Content-Length": String(chunk.byteLength),
      "Content-Range": `bytes ${start}-${end}/${totalSize}`,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
