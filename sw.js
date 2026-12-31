const revision = 'e33420545764'
const assets = ["airwave.webp","art-1.webp","art-2.webp","art-3.webp","art-4.webp","bloom-bags.webp","bloom-sign.webp","bloom.webp","brand-1.webp","brand-2.webp","brand-3.webp","brand-4.webp","chloe-C6-8UDcz.css","chloe-pyTZrbgB.js","client.webp","designer.webp","face1.webp","face10.webp","face11.webp","face12.webp","face2.webp","face3.webp","face4.webp","face5.webp","face6.webp","face7.webp","face8.webp","face9.webp","icon-192.png","icon.png","index.html","limbo.webp","manifest.webmanifest","manrope-cyrillic-wght-normal.woff2","manrope-latin-wght-normal.woff2","mascot.webp","montserrat-cyrillic-wght-normal.woff2","montserrat-latin-wght-normal.woff2","pace.webp","ticket.webp","viso-portrait.webp","viso-product.webp","work1.webp","work2.webp","work3.webp","work4.webp","work5.webp","work6.webp"]
// The build supplies revision and the exact list of static files. Keep this cache
// independent of other projects served from the same GitHub Pages origin.
const root = new URL(self.registration.scope)
const prefix = 'chloe-link/' + root.pathname + '/'
const name = prefix + revision
const files = new Set(assets.map((path) => new URL(path, root).href))
const index = new URL('index.html', root).href
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) => cache.addAll(Array.from(files, (url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((key) => key.startsWith(prefix) && key !== name).map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const u = new URL(request.url)
  if (u.origin !== root.origin || !u.pathname.startsWith(root.pathname)) return
  const page =
    request.mode === 'navigate' &&
    (u.pathname === root.pathname || u.pathname === root.pathname + 'index.html')
  if (page) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(name)).match(index)))
  } else if (files.has(u.href) && u.href !== index) {
    event.respondWith(
      caches.open(name).then(async (cache) => (await cache.match(request)) || fetch(request)),
    )
  }
})
