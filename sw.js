// Guarda la app en el aparato para que abra al momento y funcione sin conexión. vite.config.js rellena la lista de archivos.
const V = {"assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2":"5717f37059","assets/archivo-latin-wdth-normal-DY7AcnAa.woff2":"e3a28eade2","assets/archivo-vietnamese-wdth-normal-rJmnGBSt.woff2":"332e6f66de","assets/bodoni-moda-latin-ext-opsz-normal-CoJBavOu.woff2":"f156e4a7ce","assets/bodoni-moda-latin-opsz-normal-X2BzlAjV.woff2":"c032219ef6","assets/bodoni-moda-math-opsz-normal-CbZAXtrh.woff2":"ddba751f56","assets/bodoni-moda-symbols-opsz-normal-d21etpfE.woff2":"8aabdfd3a1","assets/index-CSdr9BZy.js":"1f185ad4b2","assets/index-D7rB_9KA.css":"332b5046bb","icono-180.png":"8c901dc3e6","icono-192.png":"73cdb40ea4","icono-512.png":"6dd1c8d458","manifest-ios.webmanifest":"60eeabfe3f","manifest.webmanifest":"cb059eeb5a"}, YA = ["assets/archivo-latin-wdth-normal-DY7AcnAa.woff2","assets/bodoni-moda-latin-opsz-normal-X2BzlAjV.woff2","assets/index-CSdr9BZy.js","assets/index-D7rB_9KA.css","icono-180.png","icono-192.png","icono-512.png","manifest-ios.webmanifest","manifest.webmanifest"], C = 'rumbo', B = new URL('./', self.location).href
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
