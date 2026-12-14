async function inflate(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Runtime download failed");
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}
