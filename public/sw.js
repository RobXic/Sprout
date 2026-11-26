// Sprout offline support: keeps the app's files on the phone so it opens without internet.
const CACHE = 'sprout-v2'
// The folder the app lives in ('/' or '/sprout/'), so the same file works on any host.
const BASE = new URL('./', self.location).pathname
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE, BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'apple-touch-icon.png'])))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // Pages: try the network first (to get updates), fall back to the saved app when offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(BASE, copy)); return res }).catch(() => caches.match(BASE)))
    return
  }
  // Files (scripts, styles, images, fonts): use the saved copy, and save new ones as they load.
  if (url.origin === location.origin || url.host.endsWith('fonts.gstatic.com') || url.host.endsWith('fonts.googleapis.com')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) } return res })))
  }
})
