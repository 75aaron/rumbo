// Guarda cajas cerradas: cada una es de quien tiene su código. Los datos llegan ya cifrados y aquí no se pueden leer.
const CAJAS = 40, PIEZAS = 80, TOPE = 1.5e6
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,x-base,x-tengo,content-type', 'access-control-allow-methods': 'GET,PUT,OPTIONS', 'access-control-expose-headers': 'x-rev', 'access-control-max-age': '86400', 'cache-control': 'no-store' }
const da = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...CORS } })
const huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rumbo:' + t)))].map(b => b.toString(16).padStart(2, '0')).join('')
async function atiende(r, env) {
  if (r.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  const ip = r.headers.get('cf-connecting-ip') ?? 'local', pasa = async l => !l || (await l.limit({ key: ip })).success, bd = env.BD, t = Date.now()
  if (!await pasa(env.TODAS)) return da({ error: 'despacio' }, 429)
  const id = new URL(r.url).pathname.match(/^\/v1\/(estado|foto\/[\w-]{1,50})$/)?.[1], c = (r.headers.get('authorization') ?? '').replace(/^Bearer /, '')
  if (!id || !/^[0-9a-f]{64}$/.test(c)) return da({ error: 'ruta' }, 404)
  const caja = await huella(c), hay = await bd.prepare('select 1 from cajas where h=?').bind(caja).first()
  if (r.method === 'GET') {
    const x = hay && await bd.prepare('select rev,datos from piezas where caja=? and id=?').bind(caja, id).first(); if (!x) return da({ error: 'no está' }, 404)
    const h = { ...CORS, 'x-rev': String(x.rev), 'content-type': 'application/octet-stream' }; return r.headers.get('x-tengo') === String(x.rev) ? new Response(null, { status: 204, headers: h }) : new Response(new Uint8Array(x.datos), { headers: h })
  }
  if (r.method !== 'PUT') return da({ error: 'ruta' }, 404)
  if (Number(r.headers.get('content-length') ?? 0) > TOPE) return da({ error: 'grande' }, 413); const d = await r.arrayBuffer(); if (d.byteLength > TOPE) return da({ error: 'grande' }, 413); if (d.byteLength < 28) return da({ error: 'datos' }, 400)
  if (!hay) { if (!await pasa(env.NUEVAS)) return da({ error: 'despacio' }, 429); const q = await bd.prepare('insert into cajas (h,creada,vista) select ?,?,? where (select count(*) from cajas) < ?').bind(caja, t, t, CAJAS).run(); if (!q.meta.changes) return da({ error: 'lleno' }, 507) }
  // solo se escribe si nadie ha guardado otra cosa desde la última vez que este aparato miró
  const base = Number(r.headers.get('x-base') ?? 0)
  const q = base ? await bd.prepare('update piezas set rev=rev+1,t=?,datos=? where caja=? and id=? and rev=? returning rev').bind(t, d, caja, id, base).first()
    : await bd.prepare('insert into piezas (caja,id,rev,t,datos) select ?,?,1,?,? where (select count(*) from piezas where caja=?) < ? on conflict do nothing returning rev').bind(caja, id, t, d, caja, PIEZAS).first()
  return q ? da({ rev: q.rev }) : da({ error: 'cambió' }, 409)
}
export default { fetch: (r, env) => atiende(r, env).catch(e => { console.error(e); return da({ error: 'servidor' }, 500) }) }
