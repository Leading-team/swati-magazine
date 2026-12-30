const IMAGE_CACHE = 'swati-blob-images-v1'
const IMAGE_CACHE_TTL_MS = 8 * 60 * 60 * 1000

function isBlobImageRequest(request, url) {
  return (
    request.destination === 'image' &&
    url.protocol === 'https:' &&
    url.hostname.endsWith('.blob.core.windows.net')
  )
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (!isBlobImageRequest(event.request, url)) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(IMAGE_CACHE)
      const cachedResponse = await cache.match(event.request)

      if (cachedResponse) {
        const cachedAt = Number(cachedResponse.headers.get('swati-cached-at')) || 0
        if (Date.now() - cachedAt < IMAGE_CACHE_TTL_MS) {
          return cachedResponse
        }
        await cache.delete(event.request)
      }

      const response = await fetch(event.request)
      if (!response.ok) return response

      const responseToCache = response.clone()
      const headers = new Headers(responseToCache.headers)
      headers.set('swati-cached-at', String(Date.now()))
      await cache.put(
        event.request,
        new Response(responseToCache.body, {
          headers,
        }),
      )

      return response
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys()
      await Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('swati-blob-images-') && cacheName !== IMAGE_CACHE)
          .map((cacheName) => caches.delete(cacheName)),
      )
      await self.clients.claim()
    })(),
  )
})
