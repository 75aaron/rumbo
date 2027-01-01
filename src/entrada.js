// Entrar con un código corto. El plan y el tablero de cada uno viajan en «entrada.bin», cifrados (AES-256) con una llave que sale del código:
// aquí no están ni el código ni los datos. Al acertar, el aparato guarda la llave y ya no vuelve a preguntar.
import { encoge, estira, aB64, deB64 } from './plan.js'
const VUELTAS = 4e6, T = new TextEncoder(), CL = 'rumbo-yo'
export const normaliza = t => String(t).toUpperCase().replace(/[^0-9A-Z]/g, '')
export async function llaveDe(codigo, sal, vueltas = VUELTAS) { const k = await crypto.subtle.importKey('raw', T.encode(normaliza(codigo)), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, k, 256)) }
const aes = (b, uso) => crypto.subtle.importKey('raw', b, 'AES-GCM', false, [uso])
/** sal (16) + vector (12) + cifrado. El vector sale del propio contenido: si nada cambia, el archivo es idéntico y nadie lo vuelve a bajar. */
export async function cierra(llave, sal, texto) {
  const h = await crypto.subtle.importKey('raw', llave, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), iv = new Uint8Array(await crypto.subtle.sign('HMAC', h, T.encode(texto))).slice(0, 12), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(llave, 'encrypt'), await encoge(texto))), r = new Uint8Array(28 + c.length)
  r.set(sal); r.set(iv, 16); r.set(c, 28); return r
}
/** Devuelve lo que hay dentro, o null si la llave no es la buena. */
export async function destapa(llave, b) { try { return JSON.parse(await estira(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, await aes(llave, 'decrypt'), b.slice(28))))) } catch { return null } }

const pide = async (r, o) => { const q = await fetch('./' + r, { cache: 'no-cache', signal: AbortSignal.timeout(45000), ...o }); if (!q.ok) throw Error(r + ' ' + q.status); return q }
const ultima = async () => (await (await pide('version.json')).json()).entrada ?? '', guarda = x => localStorage.setItem(CL, JSON.stringify(x))
export const yo = () => { try { return JSON.parse(localStorage.getItem(CL)) } catch { return null } }, olvidame = () => localStorage.removeItem(CL)
/** Se llama cuando todo ha quedado guardado. Hasta entonces la versión está vacía: si se corta a medias, se repite al volver a abrir. */
export const hecho = v => { const y = yo(); if (y) guarda({ ...y, v }) }
/** Prueba un código. { c, v } si es bueno, { mal } si no lo es o no hay conexión. */
export async function entraCon(t) {
  if (normaliza(t).length < 4) return { mal: 'Ese código no es correcto.' }
  let b, v = ''; try { b = new Uint8Array(await (await pide('entrada.bin')).arrayBuffer()); v = await ultima().catch(() => '') } catch { return { mal: 'La primera vez hace falta conexión. Prueba otra vez.' } }
  const k = await llaveDe(t, b.slice(0, 16)), c = await destapa(k, b); if (!c) return { mal: 'Ese código no es correcto.' }
  guarda({ n: c.plan?.n ?? '', k: aB64(k), v: '' }); return { c, v }
}
/** En un aparato que ya te conoce: si hay un tablero nuevo, lo trae solo. */
export async function novedad(fuerza) {
  const y = yo(); if (!y) return null
  try { const v = await ultima(); if (!fuerza && (!v || v === y.v)) return null; const c = await destapa(deB64(y.k), new Uint8Array(await (await pide('entrada.bin')).arrayBuffer())); if (c) return { c, v }; hecho(v); return null /* el código ha cambiado: lo de este aparato se queda como está */ } catch { return null }
}
