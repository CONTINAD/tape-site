// Lets the page be installed and open without a connection. It keeps the page itself and nothing else: no price, no trade and no picture is ever kept, so an old number can't be shown as a new one.
const KEEP = 'tape-page', names = (s) => [...new Set(s.match(/[\w-]+-[\w-]{8}\.(?:js|css)/g) || [])]
async function fill(html) {
  const c = await caches.open(KEEP), text = await html.clone().text(), old = await c.match('/').then((r) => r?.text()); if (text === old) return
  for (const k of await c.keys()) await c.delete(k); await c.put('/', html)
  for (const n of names(text)) { const r = await fetch(`/assets/${n}`).catch(() => null); if (!r?.ok) continue; await c.put(`/assets/${n}`, r.clone()); if (n.endsWith('.js')) for (const m of names(await r.text())) if (!await c.match(`/assets/${m}`)) await c.add(`/assets/${m}`).catch(() => {}) }
  for (const n of ['/theme.js', '/favicon.svg']) await c.add(n).catch(() => {})
}
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(fetch('/', { cache: 'no-store' }).then(fill).catch(() => {})) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(api|img|made)\//.test(u.pathname)) return
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).then((r) => { if (r.ok && /html/.test(r.headers.get('content-type') || '')) e.waitUntil(fill(r.clone())); return r }).catch(async () => (await caches.match('/')) || Response.error()))
  else e.respondWith(fetch(e.request).catch(async () => (await caches.match(u.pathname)) || Response.error()))
})
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => l[0] ? l[0].focus() : self.clients.openWindow('/'))) })
