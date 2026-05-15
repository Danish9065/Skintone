export async function fetchModelAsset(url: string, cacheName = "aurapalette-models-v1"): Promise<Uint8Array> {
  const request = new Request(url);
  const cache = "caches" in globalThis ? await caches.open(cacheName) : null;
  const cached = await cache?.match(request);
  if (cached?.ok) return new Uint8Array(await cached.arrayBuffer());

  const response = await fetch(request);
  if (!response.ok) throw new Error(`Failed to load model asset: ${response.status}`);
  if (cache) await cache.put(request, response.clone());
  return new Uint8Array(await response.arrayBuffer());
}
