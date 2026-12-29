// Lets iPhones play /tuition/psle-sample.mp4: Safari needs partial ("range") replies, which static hosting doesn't give.
export async function onRequest({ request, next }) {
  const res = await next();
  if (request.method !== "GET" || res.status !== 200) return res;
  const headers = new Headers(res.headers);
  headers.set("Accept-Ranges", "bytes");
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (!m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers });
  const data = await res.arrayBuffer(), size = data.byteLength;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
