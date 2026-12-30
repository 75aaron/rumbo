// Guarda la app en el aparato para que abra al momento y funcione sin conexión. vite.config.js rellena la lista de archivos.
const V = {"assets/cal-sans-latin-600-normal-Dt4NOXhK.woff2":"f8e96194e7","assets/figtree-extra-wght-normal-sHE8hrTp.woff2":"07583fe5e3","assets/figtree-latin-ext-wght-normal-BIPWKNyR.woff2":"d954d64002","assets/figtree-latin-wght-normal-BotCrtXF.woff2":"85d7f36bea","assets/index-B9pizqfk.js":"313cf667e0","assets/index-BS85Npek.css":"3259548c33","icono-180.png":"e9d0365668","icono-192.png":"cbc9ec848e","icono-512.png":"5ab33bcd6e","manifest-ios.webmanifest":"9afb02df55","manifest.webmanifest":"00f40155fa"}, YA = ["assets/cal-sans-latin-600-normal-Dt4NOXhK.woff2","assets/figtree-extra-wght-normal-sHE8hrTp.woff2","assets/figtree-latin-wght-normal-BotCrtXF.woff2","assets/index-B9pizqfk.js","assets/index-BS85Npek.css","icono-180.png","icono-192.png","icono-512.png","manifest-ios.webmanifest","manifest.webmanifest"], C = 'rumbo', B = new URL('./', self.location).href
const clave = r => B + r + '?h=' + V[r]
const baja = async r => { const c = await caches.open(C), k = clave(r); let q = await c.match(k); if (q) return q; q = await fetch(B + r, { cache: 'no-cache' }); if (q.status === 200) await c.put(k, q.clone()).catch(() => { }); return q }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.allSettled([...YA.map(baja), caches.open(C).then(async c => { const q = await fetch(B, { cache: 'no-cache' }); if (q.ok) await c.put(B, q) })])) })
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C), vale = new Set([B, ...Object.keys(V).map(clave)]); for (const q of await c.keys()) if (!vale.has(q.url)) await c.delete(q); await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith(B)) return; const r = u.slice(B.length).split(/[?#]/)[0]
  // la página, siempre la última; si no hay conexión, la guardada
  if (e.request.mode === 'navigate' && (!r || r === 'index.html')) return e.respondWith((async () => { const c = await caches.open(C); try { const q = await fetch(u, { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (q.ok) await c.put(B, q.clone()).catch(() => { }); return q } catch { return await c.match(B) ?? Response.error() } })())
  if (V[r]) e.respondWith(baja(r))
})
