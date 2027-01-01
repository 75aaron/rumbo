import '@fontsource/cal-sans/latin-600.css'
import '@fontsource-variable/figtree/index.css'
import './estilos.css'
import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import * as datos from './datos.js'
import * as sync from './sync.js'
import { hoy, may } from './fecha.js'
import { METAS, EMPUJA } from './ambitos.js'
import { descodifica, expande, conAgua } from './plan.js'
import { Icono, Ico, Capas, Vacio, useDatos, useAhora, abreHoja, cierraHoja, aviso, aNum, deNum, ve, copiaTexto } from './ui.jsx'
import { Inicio, Negocios, Gimnasio, Estudios, Dinero, cobraFoco } from './paneles.jsx'
import { Paisaje, tonoDe } from './objetos.jsx'
import { Semana, Revision, editaBloque } from './semana.jsx'
import { Metas, Meta, Plan } from './metas.jsx'
import { Vision, Ver, Img, corto, pontodo } from './tablero.jsx'
import { entraCon, novedad, hecho, yo } from './entrada.js'
import { imagenDe } from './vision.js'
import { Progreso, Registros, Diario, Ajustes } from './progreso.jsx'
import { Registro, REG, deRapido, apunta } from './registros.jsx'

const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, INSTALADA = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true
// en iPhone la app instalada guarda sus datos aparte de Safari: sin «start_url», el icono recuerda el enlace con el que se añadió
if (IOS) document.querySelector('link[rel=manifest]')?.setAttribute('href', './manifest-ios.webmanifest')
let instala = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instala = e })

/** Añade un plan o un código de sincronización, venga de un enlace o pegado a mano. */
async function lee(t) { const c = sync.limpia(t); if (c && sync.SERVIDOR) return { sync: c }; const p = await descodifica(t); return p ? { plan: p, t } : null }
async function aplica(x) {
  if (x.sync) { const r = await sync.enlaza(x.sync); aviso({ bien: 'Aparato enlazado', noesta: 'Ese código no existe', sinred: 'No hay conexión', mal: 'No se ha podido enlazar' }[r]); return r === 'bien' }
  const n = datos.junta(expande(x.plan, hoy())); aviso(n ? 'Tu plan está listo' : 'Ese plan ya estaba en este aparato'); return true
}
/** Pone en este aparato el plan y el tablero que trae un código. */
const instalaTodo = async ({ c, v }) => { await pontodo(c, c.plan && expande(c.plan, hoy())); hecho(v) }
const PREG = 'rumbo-preguntado', preguntado = () => localStorage.getItem(PREG), yaPreguntado = () => localStorage.setItem(PREG, '1')
/** Un solo campo para todo: tu código de entrada, un plan pegado o el código de otro aparato. */
function Entrar({ foco }) {
  const [t, pt] = useState(''), [mal, pm] = useState(''), [va, pv] = useState(false)
  const entra = async e => {
    e.preventDefault(); if (va) return; pv(true); pm(''); const x = await lee(t); if (x) { if (await aplica(x)) { yaPreguntado(); cierraHoja() } return pv(false) }
    const r = await entraCon(t); if (r.mal) { pv(false); return pm(r.mal) }
    yaPreguntado(); ve('#/vision'); await instalaTodo(r); cierraHoja(); aviso(`${r.c.plan?.n ? `Hola, ${r.c.plan.n}. ` : ''}Este aparato ya te recuerda`)
  }
  return <form class="formulario entrar" onSubmit={entra}><label class="campo"><span>Tu código</span><input class="clave" value={t} onInput={e => { pt(e.target.value); pm('') }} autofocus={foco} autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="go" aria-invalid={!!mal} /></label>{mal && <p class="error" role="alert">{mal}</p>}<button class="boton lleno ancho" disabled={!t.trim() || va}>{va ? 'Entrando…' : 'Entrar'}</button></form>
}
const entra = () => abreHoja({ t: 'Escribe tu código', c: () => <><p class="sub">Solo una vez. Después este aparato te recuerda.</p><Entrar foco /></> })

function Bienvenida({ llega, olvida }) {
  const [paso, pp] = useState(llega ? 'plan' : 'inicio'), [n, pn] = useState(''), [sel, ps] = useState({})
  const pon = (k, v) => ps(s => { const x = { ...s }; if (v === undefined) delete x[k]; else x[k] = v; return x }), listo = Object.keys(sel).length
  const crea = () => { const m = Object.entries(sel).map(([k, v]) => { const x = aNum(v); return [k, x ? { fin: x } : {}] }), h = [...new Set(m.flatMap(([k]) => EMPUJA[k] ?? [])), 'cierre'].filter((x, i, a) => a.indexOf(x) === i).map(k => [k]); yaPreguntado(); datos.junta(expande({ n: n.trim(), m, h }, hoy())); ve('#/inicio') }
  if (paso === 'plan') { const p = llega.plan, tot = p?.m.length ?? 0
    return <main class="bienvenida ancha"><h1>{p?.n ? `${p.n}, este es tu 2027` : 'Tu 2027'}</h1><p>{llega.sync ? 'Este código trae todo lo que tienes en tu otro aparato.' : `${tot} metas con sus pasos por trimestre, ${p.h?.length ?? 0} hábitos y tu semana tipo.`}</p>
      {p && <ul class="posters">{p.m.map(([k, o = {}]) => { const m = { ...METAS[k], ...o, pl: k }; return METAS[k] && <li class="t"><Img n={imagenDe(m)} /><span class="t-x">{corto(m) && <em>{m.t}</em>}<strong>{corto(m) || m.t}</strong></span></li> })}</ul>}
      {IOS && !INSTALADA && <div class="tarjeta pasos"><h2>Primero, ponla como app</h2><ol><li>Copia tu código por si acaso. <button class="enlace" onClick={() => copiaTexto(llega.t ?? llega.sync, 'Código copiado')}>Copiar</button></li><li>Toca Compartir y elige «Añadir a pantalla de inicio».</li><li>Ábrela desde su icono. Si te lo pide, pega el código.</li></ol></div>}
      <button class="boton lleno ancho" onClick={async () => { if (await aplica(llega)) { olvida(); ve('#/inicio') } }}>{IOS && !INSTALADA ? 'Usarla aquí, en Safari' : 'Entrar con mi plan'}</button><button class="enlace" onClick={() => { olvida(); pp('inicio') }}>No usar este plan</button></main> }
  if (paso === 'metas') return <main class="bienvenida ancha"><h1>¿Qué quieres conseguir en 2027?</h1><p>Elige entre tres y seis. Puedes cambiar las cifras ahora o más tarde.</p><ul class="elige-m">{Object.entries(METAS).map(([k, m]) => { const on = k in sel; return <li class={on ? 'on' : ''}><button role="checkbox" aria-checked={on} onClick={() => pon(k, on ? undefined : deNum(m.fin || ''))}><span class="mini"><Img n={imagenDe({ pl: k, a: m.a })} />{on && <Icono n="si" />}</span><span><strong>{m.t}</strong><em>{m.d}</em></span></button>{on && m.tipo !== 'hitos' && k !== 'curso' && <label><input inputMode="decimal" value={sel[k]} aria-label={`Cifra para ${m.t}`} onInput={e => pon(k, e.target.value)} /><span>{m.uni}{m.tipo === 'mes' ? ' al mes' : ''}</span></label>}</li> })}</ul><button class="boton lleno ancho" disabled={!listo} onClick={crea}>{listo ? `Crear mi plan con ${listo} ${listo === 1 ? 'meta' : 'metas'}` : 'Elige al menos una'}</button></main>
  if (paso === 'nuevo') return <main class="bienvenida"><h1>Empieza tu 2027</h1><p>Un tablero con lo que quieres conseguir y un plan para llegar.</p><label class="campo"><span>¿Cómo te llamas?</span><input value={n} onInput={e => pn(e.target.value)} autocomplete="given-name" /></label><button class="boton lleno ancho" onClick={() => pp('metas')}>Elegir mis metas</button><button class="enlace" onClick={() => pp('inicio')}>Ya tengo un código</button><p class="sub">Lo que escribas se queda en tu aparato.</p></main>
  return <main class="bienvenida puerta"><Img n="numeros" c="b-img" pronto /><h1>Tu 2027</h1><Entrar />{IOS && !INSTALADA && <p class="sub">¿La quieres como app? Toca Compartir, «Añadir a pantalla de inicio», ábrela desde su icono y escribe ahí el código.</p>}<button class="enlace" onClick={() => pp('nuevo')}>No tengo código</button></main>
}

const NAV = [['inicio', 'Inicio'], ['negocios', 'Negocios'], ['gimnasio', 'Gimnasio'], ['estudios', 'Estudios'], ['dinero', 'Dinero']], AREAS = { negocios: 'negocios', gimnasio: 'cuerpo', estudios: 'estudios', dinero: 'dinero' }
const PARADA = { cuerpo: 'gimnasio', negocios: 'negocios', estudios: 'estudios', dinero: 'dinero' }, DE_REG = { peso: 'cuerpo', entreno: 'cuerpo', ingreso: 'dinero', ahorro: 'dinero', inversion: 'dinero', operacion: 'dinero', video: 'negocios', libro: 'estudios', asignatura: 'estudios', examen: 'estudios' }
const menu = () => abreHoja({ t: 'Más', c: <div class="opciones">{[['semana', 'Mi semana', '#/semana'], ['metas', 'Plan del año', '#/plan'], ['progreso', 'Progreso', '#/progreso'], ['diario', 'Diario y notas', '#/diario'], ['valor', 'Todos los registros', '#/registros'], ['tarea', 'Revisión de la semana', '#/revision'], ['ajustes', 'Ajustes', '#/ajustes']].map(([n, t, ir]) => <a key={ir} class="opcion" href={ir} onClick={cierraHoja}><Icono n={n} />{t}</a>)}</div> })
/** El menú: una cápsula de cristal con una pastilla que se desliza hasta donde estás o hasta donde señalas. */
function Menu({ en, f }) {
  const caja = useRef(), [sobre, ps] = useState(null), [m, pm] = useState(null), cual = sobre ?? en
  const mide = () => { const e = caja.current?.querySelector(`[data-k=${cual}]`); pm(e ? { x: e.offsetLeft, w: e.offsetWidth } : null) }
  useLayoutEffect(mide, [cual]); useEffect(() => { const o = new ResizeObserver(mide); o.observe(caja.current); document.fonts?.ready.then(mide); return () => o.disconnect() }, [cual])
  return <nav class="menu" aria-label="Principal"><div class="capsula" ref={caja} onPointerLeave={() => ps(null)}><i class="pastilla" style={m ? { width: m.w + 'px', transform: `translateX(${m.x}px)` } : { opacity: 0 }} />{NAV.map(([k, n]) => <a key={k} data-k={k} href={'#/' + k} aria-current={en === k ? 'page' : undefined} onPointerEnter={e => e.pointerType === 'mouse' && ps(k)}><Icono n={{ inicio: 'casa', negocios: 'cohete', gimnasio: 'entreno', estudios: 'libro', dinero: 'moneda' }[k]} t={23} /><span>{n}</span></a>)}</div><button class="mas" onClick={() => rapido(f)} aria-label="Apuntar algo"><Icono n="mas" t={27} /></button></nav>
}
const rapido = f => abreHoja({ t: 'Apuntar', c: <div class="rapido">{deRapido.map(k => <button onClick={() => { cierraHoja(); apunta(k) }}><Ico n={k}/>{may(REG[k].uno.split(' o ')[0].replace('movimiento de ', ''))}</button>)}<button onClick={() => { const C = () => { const [t, pt] = useState(''); return <form class="formulario" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; datos.pon({ k: 'nota', t: t.trim(), f }); cierraHoja(); aviso('Nota guardada') }}><textarea rows={4} autofocus value={t} onInput={e => pt(e.target.value)} aria-label="Nota" /><div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Guardar nota</button></div></form> }; abreHoja({ t: 'Nota o idea', c: C }) }}><Ico n="nota"/>Nota</button><button onClick={() => editaBloque({ f })}><Ico n="semana"/>Plan</button></div> })

function App() {
  const D = useDatos(), { t, f, h } = useAhora(), [r, pr] = useState(location.hash), [llega, pl] = useState(null), [listo, pli] = useState(false), a = D.uno('ajustes')
  useEffect(() => {
    const mira = async () => { const x = location.hash; if (/^#(plan|sync)=/.test(x)) { const c = await lee(decodeURIComponent(x)); if (!c) { aviso('Ese enlace no trae un plan válido'); ve('#/inicio') } else if (c.plan && !datos.vacio()) { if (INSTALADA) ve('#/inicio'); else { pl(c); if (!IOS) history.replaceState(null, '', './') } } else { pl(c); if (!IOS || INSTALADA) history.replaceState(null, '', './') } } else { pr(x); scrollTo(0, 0) } pli(true) }
    mira(); addEventListener('hashchange', mira); return () => removeEventListener('hashchange', mira)
  }, [])
  const [z0, id] = r.replace(/^#\/?/, '').split('/').map(decodeURIComponent), z = { '': 'inicio', hoy: 'inicio', mood: PARADA[id] ?? 'vision' }[z0] ?? z0, P = { D, f }
  const area = AREAS[z] ?? (z === 'meta' ? tonoDe(D.uno(id)?.a) : z === 'registro' ? DE_REG[id] : null) ?? 'inicio', tono = a?.tono && a.tono !== 'area' ? a.tono : area, panel = NAV.some(x => x[0] === z)
  useEffect(() => { const e = document.documentElement; e.dataset.tono = tono; e.classList.toggle('fotos-tono', a?.fotosTono === 1); document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(e).getPropertyValue('--fondo').trim()) }, [tono, a?.fotosTono])
  useEffect(() => { if (!listo || datos.vacio()) return; if (!a?.agua) { datos.junta(conAgua(f)); datos.pon({ ...(datos.uno('ajustes') ?? { id: 'ajustes', k: 'ajustes' }), agua: 1 }) } cobraFoco() }, [listo, a?.agua, !a])
  useEffect(() => {
    if (!listo || llega || datos.vacio()) return
    if (yo()) novedad().then(async r => { if (r) { await instalaTodo(r); aviso('Tu tablero se ha actualizado') } }); else if (!preguntado()) { yaPreguntado(); entra() }
  }, [listo])
  if (!listo) return null; if (llega || datos.vacio()) return <><Paisaje tono="inicio" lejos /><Bienvenida key={llega ? 'p' : 'i'} llega={llega} olvida={() => { pl(null); history.replaceState(null, '', './') }} /><Capas /></>
  const V = { inicio: () => <Inicio {...P} t={t} h={h} />, negocios: () => <Negocios {...P} />, gimnasio: () => <Gimnasio {...P} />, estudios: () => <Estudios {...P} />, dinero: () => <Dinero {...P} />, vision: () => <Vision {...P} />, ver: () => <Ver {...P} />, semana: () => <Semana {...P} />, revision: () => <Revision key={id} {...P} l={id} />, metas: () => <Metas {...P} />, plan: () => <Plan {...P} />, meta: () => <Meta key={id} {...P} id={id} />, progreso: () => <Progreso {...P} />, registros: () => <Registros {...P} />, registro: () => <Registro key={id} k={id} {...P} />, diario: () => <Diario {...P} />, ajustes: () => <Ajustes {...P} entra={entra} /> }[z] ?? (() => <Vacio t="Esa página no existe" x="Vuelve al inicio." accion={<a class="boton lleno" href="#/inicio">Ir al inicio</a>} />)
  if (z === 'ver') return <main class="todo">{V()}<Capas /></main>
  const en = panel ? z : NAV.find(([k]) => (z === 'meta' || z === 'registro') && AREAS[k] === area)?.[0]
  return <><Paisaje tono={tono} lejos={!panel && z !== 'vision'} /><header class="cabeza"><a class="marca" href="#/inicio" aria-label="Rumbo 2027, inicio">2027</a><a class="boton" href="#/vision" aria-current={z === 'vision' ? 'page' : undefined}>Visión</a><a class="boton" href="#/metas" aria-current={['metas', 'plan'].includes(z) ? 'page' : undefined}>Metas</a><button class="redondo" onClick={menu} aria-label="Más pantallas"><Icono n="ajustes" /></button></header>
    <Menu en={en} f={f} /><main key={z + (id ?? '')}>{V()}</main><Capas /></>
}

// Sin zoom: ni con dos dedos, ni con doble toque, ni con el trackpad.
const no = e => e.preventDefault(), fijo = { passive: false }
for (const e of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(e, no, fijo)
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, fijo); document.addEventListener('dblclick', no, fijo); addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, fijo)
document.addEventListener('contextmenu', e => { if (e.target.closest?.('.ver,.img')) e.preventDefault() })

try { await datos.abre() } catch (e) { console.error(e); setTimeout(() => aviso('Este navegador no deja guardar datos. Sal del modo privado.'), 500) }
if (yo() && datos.vacio()) { const r = await novedad(true); if (r) await instalaTodo(r) }
sync.arranca(); render(<App />, document.getElementById('app'))
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const habia = navigator.serviceWorker.controller; navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sin conexión no disponible', e)); let ya = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !ya) { ya = true; aviso('Hay una versión nueva', ['Actualizar', () => location.reload()]) } })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { }) })
}
