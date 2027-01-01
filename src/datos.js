// Todos los datos viven en el aparato (IndexedDB). Cada registro es {id, k: tipo, u: cuándo cambió, x: 1 si está borrado, …}; así dos aparatos se pueden juntar sin pisarse.
const R = new Map(); let I = null, bd = null, V = 0; const oyen = new Set(), cambian = new Set()
const espera = q => new Promise((s, n) => { q.onsuccess = () => s(q.result); q.onerror = () => n(q.error) })
export async function abre(nombre = 'rumbo') {
  const q = indexedDB.open(nombre, 1); q.onupgradeneeded = () => { q.result.createObjectStore('registros', { keyPath: 'id' }); q.result.createObjectStore('fotos') }
  bd = await espera(q); for (const r of await espera(bd.transaction('registros').objectStore('registros').getAll())) R.set(r.id, r)
  I = null; navigator.storage?.persist?.().catch(() => { })
}
function indice() {
  if (I) return I; I = { k: new Map(), f: new Map() }; const mete = (m, c, r) => { const a = m.get(c); a ? a.push(r) : m.set(c, [r]) }
  for (const r of R.values()) if (!r.x) { mete(I.k, r.k, r); if (r.f) mete(I.f, r.k + '|' + r.f, r) }
  return I
}
export const uno = id => { const r = R.get(id); return r && !r.x ? r : null }
export const de = k => indice().k.get(k) ?? []
export const del = (k, f) => indice().f.get(k + '|' + f) ?? []
export const D = { uno, de, del }
export const vacio = () => !de('meta').length && !de('habito').length
export const version = () => V
export const escucha = f => (oyen.add(f), () => oyen.delete(f)), alCambiar = f => (cambian.add(f), () => cambian.delete(f))
function guarda(rs, propio) {
  if (!rs.length) return; for (const r of rs) R.set(r.id, r); I = null; V++
  if (bd) { const t = bd.transaction('registros', 'readwrite'), s = t.objectStore('registros'); for (const r of rs) s.put(r); t.onerror = () => console.error(t.error) }
  oyen.forEach(f => f()); if (propio) cambian.forEach(f => f())
}
export const nuevoId = k => k + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const sella = r => ({ ...r, u: Math.max(Date.now(), (R.get(r.id)?.u ?? 0) + 1) })
export function pon(...rs) { rs = rs.map(r => sella({ ...r, id: r.id ?? nuevoId(r.k) })); guarda(rs, true); return rs[0] }
export const cambia = (id, c) => { const r = uno(id); return r && pon({ ...r, ...c }) }
/** Borra y devuelve la función que lo deshace. */
export function quita(id) { const r = uno(id); if (!r) return () => { }; guarda([sella({ id, k: r.k, x: 1 })], true); return () => pon(r) }
/** Junta registros de otro aparato o de una copia: gana el cambio más reciente. Devuelve cuántos han entrado. */
export function junta(rs) { const n = rs.filter(r => r?.id && r.k && Number.isFinite(r.u) && r.u > (R.get(r.id)?.u ?? 0)); guarda(n, false); return n.length }
export const todo = () => [...R.values()]
export async function borraTodo() { R.clear(); I = null; V++; if (bd) for (const s of ['registros', 'fotos']) await espera(bd.transaction(s, 'readwrite').objectStore(s).clear()); oyen.forEach(f => f()) }
export const foto = async id => bd ? espera(bd.transaction('fotos').objectStore('fotos').get(id)) : null
export const ponFoto = (id, d) => espera(bd.transaction('fotos', 'readwrite').objectStore('fotos').put(d, id))
export const quitaFoto = id => espera(bd.transaction('fotos', 'readwrite').objectStore('fotos').delete(id))
export const fotos = async () => bd ? espera(bd.transaction('fotos').objectStore('fotos').getAllKeys()) : []
