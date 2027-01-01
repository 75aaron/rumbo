// Un plan personal cabe en un código corto que se pega en la app. Solo lleva qué plantillas se usan, los nombres y las cifras propias.
import { METAS, HABITOS, RUTINAS, AMBITOS } from './ambitos.js'
import { INI } from './calculo.js'
const aB64 = b => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const deB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pasa = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer())
export const encoge = t => pasa(new TextEncoder().encode(t), new CompressionStream('deflate-raw'))
export const estira = async b => new TextDecoder().decode(await pasa(b, new DecompressionStream('deflate-raw')))
export { aB64, deB64 }
export const codifica = async p => 'R1.' + aB64(await encoge(JSON.stringify(p)))
/** Lee un código de plan aunque venga dentro de un enlace o con espacios. Devuelve null si no lo es. */
export async function descodifica(t) {
  const c = String(t).replace(/\s+/g, '').match(/R1\.([\w-]+)/)?.[1]; if (!c) return null
  try { const p = JSON.parse(await estira(deB64(c))); return Array.isArray(p.m) ? p : null } catch { return null }
}
const hora = t => t.slice(0, 2) + ':' + t.slice(2)
/** Convierte el plan en registros. Llevan identificadores fijos y la marca de tiempo más baja: el mismo plan en dos aparatos no se duplica y nunca pisa un cambio tuyo. */
export function expande(p, hoy) {
  const r = [], u = 1, desde = hoy < INI ? hoy : INI, visto = {}
  r.push({ id: 'ajustes', k: 'ajustes', u, nombre: p.n ?? '', desde, palabras: p.pal ?? [], vision: p.vis ?? {}, tema: 'auto' })
  p.m.forEach(([k, o = {}], i) => { const b = METAS[k]; if (!b) return; const n = visto[k] = (visto[k] ?? 0) + 1; r.push({ ...b, k: 'meta', id: 'meta-' + k + (n > 1 ? n : ''), u, o: i, h: b.h.map(x => ({ ...x })), ...o, pl: k }); if (b.src === 'peso' && o.ini) r.push({ id: 'peso-ini', k: 'peso', u, f: desde, v: o.ini }) })
  ;(p.h ?? []).forEach(([k, o = {}], i) => { const b = HABITOS[k]; if (b) r.push({ ...b, k: 'habito', id: 'hab-' + k, u, o: i, desde: b.on === 2 ? '2027-02-01' : desde, ...o }) })
  ;(p.b ?? []).forEach(([d, a, b, t, z, x], i) => r.push({ id: 'blo-' + i, k: 'bloque', u, d: [...String(d)].map(Number), a: hora(a), b: hora(b), t, z: AMBITOS[z]?.id ?? '', ...(x ? { n: x } : {}) }))
  if (p.h?.some(([k]) => k === 'entrenar')) RUTINAS.forEach((x, i) => r.push({ ...x, k: 'rutina', u, o: i }))
  ;(p.as ?? []).forEach((t, i) => r.push({ id: 'asi-' + i, k: 'asignatura', u, t }))
  return r
}
/** El vaso de agua llegó después que los planes: se añade una sola vez y, si lo borras, no vuelve. */
export const conAgua = hoy => [{ ...HABITOS.agua, k: 'habito', id: 'hab-agua', u: 1, o: 1.5, desde: hoy }]
/** Copia de seguridad completa, con fotos. */
export const copia = (regs, fotos) => JSON.stringify({ app: 'rumbo', v: 1, hecha: new Date().toISOString(), regs, fotos })
export function leeCopia(t) { try { const c = JSON.parse(t); return c.app === 'rumbo' && Array.isArray(c.regs) ? c : null } catch { return null } }
