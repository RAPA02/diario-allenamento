/* Diario Vetro: guscio in cache, dati sempre dalla rete. A ogni rilascio aumentare V. */
const V = 'vetro-v19';
const SHELL = ['./', 'app.js', 'standard.js', 'registro.js', 'accesso.js', 'dati.js', 'corpo.js', 'sfondi.js', 'programmi.js', 'ospite.js', 'atleta.js', 'jiujitsu.js', 'stile.css', 'vendor/supabase.js', 'manrope.woff2', 'monte-m.jpg', 'monte.jpg', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('vetro-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/collegato.html')) return;
  e.respondWith(caches.open(V).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(h => h || fetch(r)));
});
