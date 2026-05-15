export async function fetchCachedBytes(url: string, cacheName: string): Promise<Uint8Array> {
  const request = new Request(url, { mode: "cors" });
  const cache = "caches" in window ? await caches.open(cacheName) : null;
  const cached = await cache?.match(request);
  if (cached?.ok) return new Uint8Array(await cached.arrayBuffer());

  const response = await fetch(request);
  if (!response.ok) throw new Error(`Failed to load model asset: ${response.status}`);
  if (cache) await cache.put(request, response.clone());
  return new Uint8Array(await response.arrayBuffer());
}
