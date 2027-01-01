// Piezas comunes: iconos, hojas que suben desde abajo, avisos, campos.
import { useEffect, useLayoutEffect, useRef, useState, useReducer } from 'preact/hooks'
import * as datos from './datos.js'
import { AMBITOS } from './ambitos.js'
import { hoy } from './fecha.js'

export const useDatos = () => { const [, f] = useReducer(x => x + 1, 0); useEffect(() => datos.escucha(f), []); return datos.D }
/** El día de hoy y la hora, que avanzan solos aunque la app se quede abierta. */
export function useAhora() { const [t, p] = useState(new Date()); useEffect(() => { const f = () => document.hidden || p(new Date()), i = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, []); return { t, f: hoy(t), h: t.getHours() < 3 ? t.getHours() + 24 : t.getHours() } }
export function useAncho(q) { const [v, p] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => p(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [q]); return v }
export const ve = r => { location.hash = r }
export const toque = () => navigator.vibrate?.(8)

const P = {
  vision: 'M4 5.500A1.500 1.500 0 0 1 5.500 4H11v9H4ZM13 4h5.500A1.500 1.500 0 0 1 20 5.500V9h-7ZM13 11h7v7.500a1.500 1.500 0 0 1-1.500 1.500H13ZM4 15h7v5H5.500A1.500 1.500 0 0 1 4 18.500Z', ver: 'M8 5.500v13l10.500-6.500Z', foto: 'M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500ZM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z', imagen: 'M4 5.500A1.500 1.500 0 0 1 5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500ZM4 16l4.500-4.500L17 20M13.500 16.500 16 14l4 4M15 8.500h.010', frase: 'M5 5h14a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 16h-6l-5 4v-4H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 5ZM8 9h8M8 12h5', trofeo: 'M7.500 4h9v6a4.500 4.500 0 0 1-9 0ZM7.500 6H4.500c0 3 1 4.500 3.200 5M16.500 6h3c0 3-1 4.500-3.200 5M12 14.500V18M8.500 20.500h7M10 18h4', rayo: 'M13 3 5.500 13.500H12L11 21l7.500-10.500H12Z', estrella: 'm12 4 2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8Z',
  hoy: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4', semana: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5ZM4 10h16M8 3v4M16 3v4', metas: 'M6 21V4M6 4.5c4-2.5 7 2 12 0v9c-5 2-8-2.500-12 0', progreso: 'M4 20h16M6.500 16.500v-4M12 16.500V6M17.500 16.500v-7', diario: 'M6.500 3.500H18a1 1 0 0 1 1 1V20a.500.500 0 0 1-.500.500h-12A1.500 1.500 0 0 1 5 19V5a1.500 1.500 0 0 1 1.500-1.500ZM9 8h6M9 12h6',
  luna: 'M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10Z', movil: 'M8 3h8a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 16 21H8a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 8 3ZM11 17.800h2', corazon: 'M12 19.500S4.500 15.200 4.500 9.800A4.100 4.100 0 0 1 12 7.500a4.100 4.100 0 0 1 7.500 2.300c0 5.400-7.500 9.700-7.500 9.700Z', cohete: 'M12 3.500c3.500 2 5 5.500 5 9L15 16H9l-2-3.500c0-3.500 1.500-7 5-9ZM12 9.500h.010M10 19.500h4M7 12.500 4.500 15v3L9 16M17 12.500l2.500 2.500v3L15 16', batido: 'M8.500 3.500h7l-.700 3.500H9.200ZM7.500 7h9l1 12a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 19ZM7.200 12h5', moneda: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM14.800 9.300a3.600 3.600 0 1 0 0 5.400M8 11h4.500M8 13h4.500', calma: 'M5 19.500C5 11 10 5.500 19.500 5c.500 9.500-5 14.500-12 12M5 19.500l7-7', bolsa: 'M6 8h12l1 12H5ZM9 10.500V7a3 3 0 0 1 6 0v3.500', casa: 'M4 11.500 12 4.500l8 7M6 10v9.500h12V10M10 19.500v-5h4v5',
  mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', si: 'm5 12.500 4.500 4.500L19 7.500', x: 'M6 6l12 12M18 6 6 18', der: 'm9 5 7 7-7 7', izq: 'm15 5-7 7 7 7', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.400', borra: 'M5 7h14M10 7V4.500h4V7M7 7l.800 12.500h8.400L17 7', edita: 'M4.500 19.500l.800-3.800L16 5l3 3L8.300 18.700Z', foco: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z',
  peso: 'M5 5h14v14H5ZM9 9.500a4 4 0 0 1 6 0M12 11l1.200-2.200', entreno: 'M3 12h18M6.500 7.500v9M17.500 7.500v9M4 9.500v5M20 9.500v5', ingreso: 'M12 4v12M7.500 11.500 12 16l4.500-4.500M5 20h14', ahorro: 'M5 9.500h14v9H5ZM8 9.500V7a4 4 0 0 1 8 0v2.500M12 13v2.500', inversion: 'M4 18l5.500-6 3.500 3L20 7M15.500 7H20v4.500', operacion: 'M8 4v3M8 15v4M6 7h4v8H6ZM16 5v4M16 16v3M14 9h4v7h-4Z', video: 'M4 6.500h11v11H4ZM15 10.500l5-3v9l-5-3', libro: 'M12 6.500C10 5 7.500 4.800 4 5v13.500c3.500-.200 6 0 8 1.500 2-1.500 4.500-1.700 8-1.500V5c-3.500-.200-6 0-8 1.500ZM12 6.500V20', asignatura: 'M2.500 9.500 12 5l9.500 4.500L12 14ZM6.500 11.500V16c3 2.500 8 2.500 11 0v-4.500', examen: 'M6 3.500h9l3.500 3.500v13.500H6ZM9 11h6M9 15h4', contacto: 'M12 4.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM5 20c.500-4 3.500-5.500 7-5.500s6.500 1.500 7 5.500', nota: 'M5 4.500h14V15l-4.500 4.500H5ZM14.500 19.500V15H19', tarea: 'M5 5h14v14H5ZM8.500 12.200l2.500 2.500 4.500-5.200', copia: 'M8 8h11v12H8ZM5 16V4h11', sync: 'M5 11a7 7 0 0 1 12.500-3.500L19 9M19 5v4h-4M19 13a7 7 0 0 1-12.500 3.500L5 15M5 19v-4h4', valor: 'M4 18l5.500-6 3.500 3L20 7',
}
export const Icono = ({ n, t = 22 }) => <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={P[n] ?? P.valor} /></svg>
const DE_AMBITO = { negocios: 'cohete', cuerpo: 'entreno', dinero: 'moneda', estudios: 'libro', relaciones: 'corazon', mente: 'calma', atencion: 'movil' }
const DE_META = { app: 'cohete', tienda: 'bolsa', venta: 'casa', audiencia: 'video', suelo: 'progreso', musculo: 'entreno', ingresos: 'ingreso', ahorro: 'ahorro', invertir: 'inversion', fondeo: 'operacion', curso: 'asignatura', leer: 'libro', cercanos: 'corazon', calma: 'calma', movil: 'movil' }
const DE_HABITO = { proteina: 'batido', dormir: 'luna', negocio: 'foco', publicar: 'video', estudiar: 'asignatura', leer: 'libro', cierre: 'diario', plan: 'operacion' }
export const icoA = a => DE_AMBITO[a] ?? 'foco', icoM = m => DE_META[m.pl ?? m.id?.replace('meta-', '')] ?? icoA(m.a), icoH = h => DE_HABITO[h.id?.replace('hab-', '')] ?? icoA(h.a)
export const Ico = ({ n, t = 24 }) => <span class="ico"><Icono n={n} t={t} /></span>
/** «1 h 20 min» */
export const dura = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`

let abrir = () => { }, avisar = () => { }
export const abreHoja = c => abrir(c), cierraHoja = () => abrir(null), aviso = (t, accion) => avisar({ t, accion, n: Math.random() })
/** Borra con posibilidad de deshacer. */
export const borra = (id, t = 'Borrado') => { const d = datos.quita(id); cierraHoja(); aviso(t, ['Deshacer', d]) }
export function Capas() {
  const [h, ph] = useState(null), [a, pa] = useState(null), ref = useRef(), vuelve = useRef()
  abrir = c => { if (c && !h) vuelve.current = document.activeElement; ph(() => c) }; avisar = pa
  useEffect(() => { if (!a) return; const i = setTimeout(() => pa(null), a.accion ? 6000 : 2600); return () => clearTimeout(i) }, [a])
  useEffect(() => { document.documentElement.classList.toggle('con-hoja', !!h); if (!h) { vuelve.current?.focus?.({ preventScroll: true }); return } ref.current?.focus({ preventScroll: true }); const t = e => { if (e.key === 'Escape') ph(null); if (e.key === 'Tab') { const f = [...ref.current.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled); if (!f.length) return; const [p, u] = [f[0], f.at(-1)]; if (e.shiftKey && (document.activeElement === p || document.activeElement === ref.current)) { e.preventDefault(); u.focus() } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus() } } }; addEventListener('keydown', t); return () => removeEventListener('keydown', t) }, [!!h])
  useEffect(() => { const f = () => ph(null); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return <>
    {h && <div class="velo" onClick={e => e.target === e.currentTarget && ph(null)}><div class="hoja" role="dialog" aria-modal="true" aria-label={h.t} tabIndex={-1} ref={ref}><header><h2>{h.t}</h2><button class="redondo" onClick={() => ph(null)} aria-label="Cerrar"><Icono n="x" /></button></header><div class="hoja-c">{typeof h.c === 'function' ? <h.c /> : h.c}</div></div></div>}
    <div class="avisos" role="status">{a && <div class="aviso" key={a.n}><span>{a.t}</span>{a.accion && <button onClick={() => { a.accion[1](); pa(null) }}>{a.accion[0]}</button>}</div>}</div>
  </>
}

/** Texto que se guarda solo, sin botón: al parar de escribir, al salir del campo o al cerrar la app. */
// Safari aún no sabe hacer crecer solos los cuadros de texto (field-sizing)
const creceSolo = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')
const crece = e => { if (!e || creceSolo) return; e.style.height = 'auto'; e.style.height = e.scrollHeight + e.offsetHeight - e.clientHeight + 'px' }
export function Texto({ v = '', pon, filas, ...p }) {
  const [t, pt] = useState(v), r = useRef({ t: v, s: v, i: 0 }), z = r.current; z.pon = pon
  const guarda = () => { clearTimeout(z.i); if (z.t !== z.s) { z.s = z.t; z.pon(z.t) } }
  useEffect(() => { if (v !== z.s && z.t === z.s) { z.t = z.s = v; pt(v) } }, [v])
  useEffect(() => { const f = () => document.hidden && guarda(); document.addEventListener('visibilitychange', f); addEventListener('pagehide', guarda); return () => { document.removeEventListener('visibilitychange', f); removeEventListener('pagehide', guarda); guarda() } }, [])
  const n = useRef(); useLayoutEffect(() => { if (filas) crece(n.current) }, [t])
  const C = filas ? 'textarea' : 'input'; return <C {...p} ref={n} rows={filas} value={t} onInput={e => { z.t = e.target.value; pt(z.t); clearTimeout(z.i); z.i = setTimeout(guarda, 700) }} onBlur={guarda} />
}
/** Admite coma o punto decimal. */
export const aNum = t => { const s = String(t).trim().replace(/\s|€|%/g, ''), n = parseFloat(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.')); return Number.isFinite(n) ? n : null }
export const deNum = n => n == null ? '' : String(n).replace('.', ',')
export const Cinco = ({ t, v, pon, bajo, alto }) => <div class="cinco"><span id={'c-' + t}>{t}</span><div role="radiogroup" aria-labelledby={'c-' + t}>{[1, 2, 3, 4, 5].map(n => <button role="radio" aria-checked={v === n} class={v >= n ? 'on' : ''} aria-label={n + (n === 1 ? ', ' + bajo : n === 5 ? ', ' + alto : '')} onClick={() => { toque(); pon(v === n ? null : n) }}><i style={{ height: 16 + n * 6 + 'px' }} /></button>)}</div></div>
export const Paso = ({ v, pon, paso, uni, min = 0, ini = 0, et }) => { const n = x => Math.max(min, Math.round(x * 100) / 100); return <div class="paso"><button aria-label={`Menos ${et}`} disabled={v == null || v <= min} onClick={() => { toque(); pon(n(v - paso)) }}><Icono n="menos" t={18} /></button><output>{v == null ? '—' : deNum(v)}<small>{uni}</small></output><button aria-label={`Más ${et}`} onClick={() => { toque(); pon(v == null ? ini : n(v + paso)) }}><Icono n="mas" t={18} /></button></div> }
export const Elige = ({ v, pon, op, et }) => <div class="elige" role="radiogroup" aria-label={et}>{op.map(([k, t]) => <button type="button" role="radio" aria-checked={v === k} class={v === k ? 'on' : ''} onClick={() => pon(k)}>{t}</button>)}</div>
export const EligeAmbito = ({ v, pon }) => <div class="elige" role="radiogroup" aria-label="Ámbito">{AMBITOS.map(a => <button type="button" role="radio" aria-checked={v === a.id} class={v === a.id ? 'on' : ''} onClick={() => pon(a.id)}>{a.t}</button>)}</div>
export const Bloque = ({ t, d, accion, children, c = '', id }) => <section class={'bloque ' + c} id={id}>{t && <header><h2>{t}</h2>{accion}</header>}{d && <p class="sub">{d}</p>}{children}</section>
export const Vacio = ({ t, x, accion }) => <div class="vacio"><strong>{t}</strong><p>{x}</p>{accion}</div>
export const Titulo = ({ t, s, atras, accion }) => <header class="titulo">{atras && <button class="redondo" onClick={() => history.length > 1 ? history.back() : ve('#/inicio')} aria-label="Volver"><Icono n="izq" /></button>}<div><h1>{t}</h1>{s && <p>{s}</p>}</div>{accion}</header>
/** Dos o tres vistas de una misma pantalla. */
export const Lados = ({ v, op }) => <nav class="lados" aria-label="Vista">{op.map(([k, t, ir]) => <a href={ir} aria-current={v === k ? 'page' : undefined}>{t}</a>)}</nav>
export const DIA_SEMANA = [['hoy', 'Día', '#/inicio'], ['semana', 'Semana', '#/semana']]
export async function copiaTexto(t, ok = 'Copiado') { try { await navigator.clipboard.writeText(t); aviso(ok) } catch { abreHoja({ t: 'Copia este texto', c: <textarea class="codigo" rows={10} readOnly value={t} onFocus={e => e.target.select()} /> }) } }
export async function descarga(nombre, contenido, tipo) {
  const a = new File([contenido], nombre, { type: tipo }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [a] })) { try { await navigator.share({ files: [a] }); return true } catch (e) { if (e.name === 'AbortError') return false } }
  const u = URL.createObjectURL(a), l = document.createElement('a'); l.href = u; l.download = nombre; l.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); return true
}
