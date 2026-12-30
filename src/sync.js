// Sincronización entre aparatos. El código secreto no sale nunca de tus aparatos: de él se sacan un nombre de caja y una llave,
// y al servidor solo llegan datos ya cifrados (AES-256) que ni el servidor puede leer.
import * as datos from './datos.js'
import { encoge, estira } from './plan.js'
export const SERVIDOR = import.meta.env?.VITE_SERVIDOR ?? ''
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', T = new TextEncoder()
export const nuevoCodigo = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => LETRAS[b & 31]).join('')
export const limpia = t => { const c = String(t).toUpperCase().replace(/.*#SYNC=/, '').replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return /^[0-9A-HJKMNP-TV-Z]{24}$/.test(c) ? c : null }
export const bonito = c => c.match(/.{4}/g).join(' ')
async function llaves(c) {
  const k = await crypto.subtle.importKey('raw', T.encode(c), 'HKDF', false, ['deriveBits', 'deriveKey']), p = x => ({ name: 'HKDF', hash: 'SHA-256', salt: T.encode('rumbo'), info: T.encode(x) })
  const caja = [...new Uint8Array(await crypto.subtle.deriveBits(p('caja'), k, 256))].map(b => b.toString(16).padStart(2, '0')).join('')
  return { caja, llave: await crypto.subtle.deriveKey(p('llave'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) }
}
export async function cifra(llave, t) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, await encoge(t))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r }
export const descifra = async (llave, b) => estira(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, llave, b.slice(12))))
export { llaves }

const CL = 'rumbo-sync', lee = () => { try { return JSON.parse(localStorage.getItem(CL)) } catch { return null } }
let S = null, K = null, est = { e: 'nada' }, reloj = 0, corre = null, otra = false; const oyen = new Set()
const di = e => { est = e; oyen.forEach(f => f()) }
export const estado = () => est, codigo = () => S?.c ?? null, escucha = f => (oyen.add(f), () => oyen.delete(f))
const pide = (ruta, o = {}) => fetch(`${SERVIDOR}/v1/${ruta}`, { ...o, headers: { authorization: 'Bearer ' + K.caja, ...o.headers }, signal: AbortSignal.timeout(20000) })
/** Trae lo que haya en el servidor si ha cambiado y lo junta con lo de aquí. */
async function baja() {
  const q = await pide('estado', { headers: { 'x-tengo': String(S.rev) } }); if (q.status === 404) return { rev: 0 }; if (q.status === 204) return { rev: S.rev, h: S.h }; if (!q.ok) throw Error('servidor ' + q.status)
  const t = await descifra(K.llave, new Uint8Array(await q.arrayBuffer())); datos.junta(JSON.parse(t)); return { rev: +q.headers.get('x-rev'), h: await huella(t) }
}
async function vuelta() {
  K ??= await llaves(S.c)
  for (let i = 0; i < 4; i++) {
    const r = await baja(), v = datos.version(), t = JSON.stringify(datos.todo().sort((a, b) => a.id < b.id ? -1 : 1)), h = await huella(t); let rev = r.rev
    if (h !== r.h) { // solo se sube si aquí hay algo que el servidor no tiene
      const q = await pide('estado', { method: 'PUT', headers: { 'x-base': String(rev) }, body: await cifra(K.llave, t) }); if (q.status === 409) continue; if (!q.ok) throw Error('servidor ' + q.status); rev = (await q.json()).rev
    }
    S = { ...S, rev, h }; localStorage.setItem(CL, JSON.stringify(S)); if (datos.version() === v) break
  }
  // fotos del tablero de visión: se sube cada una una sola vez
  const mias = new Set(await datos.fotos()), usadas = new Set(datos.de('imagen').map(i => i.id)), sub = new Set(S.fotos ?? [])
  for (const id of usadas) {
    if (mias.has(id) && !sub.has(id)) { const q = await pide('foto/' + id, { method: 'PUT', body: await cifra(K.llave, await datos.foto(id)) }); if (q.ok || q.status === 409) sub.add(id) }
    else if (!mias.has(id)) { const q = await pide('foto/' + id); if (q.ok) { await datos.ponFoto(id, await descifra(K.llave, new Uint8Array(await q.arrayBuffer()))); sub.add(id); datos.junta([{ ...datos.uno(id), u: datos.uno(id).u + .001 }]) } }
  }
  S = { ...S, fotos: [...sub] }; localStorage.setItem(CL, JSON.stringify(S))
}
const huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', T.encode(t)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')
export function sincroniza() {
  if (!S || !SERVIDOR) return Promise.resolve(); if (corre) { otra = true; return corre }
  di({ e: 'va' }); corre = vuelta().then(() => di({ e: 'bien', t: Date.now() }), e => { console.warn('sync', e); di({ e: navigator.onLine === false ? 'sinred' : 'mal' }) }).finally(() => { corre = null; if (otra) { otra = false; pronto() } }); return corre
}
const pronto = () => { clearTimeout(reloj); reloj = setTimeout(sincroniza, 2500) }
/** Enlaza este aparato. Con un código de otro aparato, comprueba antes que esa caja existe. */
export async function enlaza(c, nuevo) {
  K = await llaves(c); S = { c, rev: 0 }
  try { if (!nuevo) { const q = await pide('estado'); if (q.status === 404) { S = K = null; return 'noesta' } } } catch { S = K = null; return 'sinred' }
  localStorage.setItem(CL, JSON.stringify(S)); await sincroniza(); return est.e === 'bien' ? 'bien' : 'mal'
}
export function suelta() { localStorage.removeItem(CL); S = K = null; di({ e: 'nada' }) }
export function arranca() {
  S = lee(); datos.alCambiar(pronto); if (!SERVIDOR) return
  sincroniza(); document.addEventListener('visibilitychange', () => { if (S) sincroniza() }); addEventListener('online', () => sincroniza()); setInterval(() => { if (!document.hidden) sincroniza() }, 60000)
}
