/* Keeps the app opening without a signal. The plan itself is cached by Firestore. */
const APP = 'savs-bach-', CACHE = APP + 'v1';
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const CORE = ['./', 'manifest.json', 'icon.png', FB + 'firebase-app.js', FB + 'firebase-auth.js', FB + 'firebase-firestore.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
/* other apps share this site, so only this app's old caches are removed */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(APP) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const keep = (req, res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
const saved = req => caches.open(CACHE).then(c => c.match(req));

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    /* always ask for the newest page when online, saved page when not */
    e.respondWith(fetch(request, { cache: 'no-cache' }).then(r => keep('./', r)).catch(() => saved('./')));
  } else if (url.href.startsWith(FB) || url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com' || url.origin === location.origin) {
    e.respondWith(saved(request).then(hit => hit || fetch(request).then(r => keep(request, r))));
  }
});
