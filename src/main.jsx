import '@fontsource/cal-sans/latin-600.css'
import '@fontsource-variable/figtree/index.css'
import './estilos.css'
import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import * as datos from './datos.js'
import * as sync from './sync.js'
import { hoy, may } from './fecha.js'
import { METAS, EMPUJA } from './ambitos.js'
import { descodifica, expande } from './plan.js'
import { Icono, Ico, Capas, Vacio, useDatos, useAhora, abreHoja, cierraHoja, aviso, aNum, deNum, ve, copiaTexto } from './ui.jsx'
import { Hoy } from './hoy.jsx'
import { Semana, Revision, editaBloque } from './semana.jsx'
import { Metas, Meta, Plan } from './metas.jsx'
import { Vision, Mood, Ver, Img, corto } from './tablero.jsx'
import { imagenDe } from './vision.js'
import { Progreso, Registros, Diario, Ajustes, temaDe } from './progreso.jsx'
import { Marca } from './graficos.jsx'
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
function Codigo({ alTerminar }) {
  const [t, pt] = useState(''), [mal, pm] = useState('')
  const pega = async e => { e.preventDefault(); const x = await lee(t); if (!x) return pm('Ese código no es válido. Cópialo entero, desde «R1.» hasta el final.'); if (await aplica(x)) { cierraHoja(); alTerminar?.() } }
  return <form class="formulario" onSubmit={pega}><div class="campo"><label for="c-t">Pega aquí tu código</label><textarea id="c-t" class="codigo" rows={5} value={t} onInput={e => { pt(e.target.value); pm('') }} autocapitalize="off" autocorrect="off" spellcheck={false} /></div>{mal && <p class="error" role="alert">{mal}</p>}<div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Usar este código</button></div></form>
}
const entra = () => abreHoja({ t: 'Pega tu código', c: Codigo })

function Bienvenida({ llega, olvida }) {
  const [paso, pp] = useState(llega ? 'plan' : 'inicio'), [n, pn] = useState(''), [sel, ps] = useState({})
  const pon = (k, v) => ps(s => { const x = { ...s }; if (v === undefined) delete x[k]; else x[k] = v; return x }), listo = Object.keys(sel).length
  const crea = () => { const m = Object.entries(sel).map(([k, v]) => { const x = aNum(v); return [k, x ? { fin: x } : {}] }), h = [...new Set(m.flatMap(([k]) => EMPUJA[k] ?? [])), 'cierre'].filter((x, i, a) => a.indexOf(x) === i).map(k => [k]); datos.junta(expande({ n: n.trim(), m, h }, hoy())); ve('#/vision') }
  if (paso === 'plan') { const p = llega.plan, tot = p?.m.length ?? 0
    return <main class="bienvenida ancha"><h1>{p?.n ? `${p.n}, este es tu 2027` : 'Tu 2027'}</h1><p>{llega.sync ? 'Este código trae todo lo que tienes en tu otro aparato.' : `${tot} metas con sus pasos por trimestre, ${p.h?.length ?? 0} hábitos y tu semana tipo.`}</p>
      {p && <ul class="posters">{p.m.map(([k, o = {}]) => { const m = { ...METAS[k], ...o, pl: k }; return METAS[k] && <li class="t"><Img n={imagenDe(m)} /><span class="t-x">{corto(m) && <em>{m.t}</em>}<strong>{corto(m) || m.t}</strong></span></li> })}</ul>}
      {IOS && !INSTALADA && <div class="tarjeta pasos"><h2>Primero, ponla como app</h2><ol><li>Copia tu código por si acaso. <button class="enlace" onClick={() => copiaTexto(llega.t ?? llega.sync, 'Código copiado')}>Copiar</button></li><li>Toca Compartir y elige «Añadir a pantalla de inicio».</li><li>Ábrela desde su icono. Si te lo pide, pega el código.</li></ol></div>}
      <button class="boton lleno ancho" onClick={async () => { if (await aplica(llega)) { olvida(); ve('#/vision') } }}>{IOS && !INSTALADA ? 'Usarla aquí, en Safari' : 'Entrar con mi plan'}</button><button class="enlace" onClick={() => { olvida(); pp('inicio') }}>No usar este plan</button></main> }
  if (paso === 'metas') return <main class="bienvenida ancha"><h1>¿Qué quieres conseguir en 2027?</h1><p>Elige entre tres y seis. Puedes cambiar las cifras ahora o más tarde.</p><ul class="elige-m">{Object.entries(METAS).map(([k, m]) => { const on = k in sel; return <li class={on ? 'on' : ''}><button role="checkbox" aria-checked={on} onClick={() => pon(k, on ? undefined : deNum(m.fin || ''))}><span class="mini"><Img n={imagenDe({ pl: k, a: m.a })} />{on && <Icono n="si" />}</span><span><strong>{m.t}</strong><em>{m.d}</em></span></button>{on && m.tipo !== 'hitos' && k !== 'curso' && <label><input inputMode="decimal" value={sel[k]} aria-label={`Cifra para ${m.t}`} onInput={e => pon(k, e.target.value)} /><span>{m.uni}{m.tipo === 'mes' ? ' al mes' : ''}</span></label>}</li> })}</ul><button class="boton lleno ancho" disabled={!listo} onClick={crea}>{listo ? `Crear mi plan con ${listo} ${listo === 1 ? 'meta' : 'metas'}` : 'Elige al menos una'}</button></main>
  return <main class="bienvenida"><Img n="numeros" c="b-img" pronto /><h1>Tu visión de 2027</h1><p>Un tablero con lo que quieres conseguir y un plan para llegar.</p><label class="campo"><span>¿Cómo te llamas?</span><input value={n} onInput={e => pn(e.target.value)} autocomplete="given-name" /></label><button class="boton lleno ancho" onClick={() => pp('metas')}>Crear un plan nuevo</button><button class="boton ancho" onClick={entra}>Ya tengo mi plan</button><p class="sub">Lo que escribas se queda en tu aparato.</p></main>
}

const NAV = [['vision', 'Visión'], ['hoy', 'Hoy'], ['metas', 'Metas'], ['progreso', 'Progreso']], DE = { mood: 'vision', semana: 'hoy', revision: 'hoy', meta: 'metas', plan: 'metas', registro: 'progreso', registros: 'progreso', diario: 'progreso' }, ALTA = ['vision', 'mood', 'meta']
const rapido = f => abreHoja({ t: 'Apuntar', c: <div class="rapido">{deRapido.map(k => <button onClick={() => { cierraHoja(); apunta(k) }}><Ico n={k}/>{may(REG[k].uno.split(' o ')[0].replace('movimiento de ', ''))}</button>)}<button onClick={() => { const C = () => { const [t, pt] = useState(''); return <form class="formulario" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; datos.pon({ k: 'nota', t: t.trim(), f }); cierraHoja(); aviso('Nota guardada') }}><textarea rows={4} autofocus value={t} onInput={e => pt(e.target.value)} aria-label="Nota" /><div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Guardar nota</button></div></form> }; abreHoja({ t: 'Nota o idea', c: C }) }}><Ico n="nota"/>Nota</button><button onClick={() => editaBloque({ f })}><Ico n="semana"/>Plan</button></div> })

function App() {
  const D = useDatos(), { t, f, h } = useAhora(), [r, pr] = useState(location.hash), [llega, pl] = useState(null), [listo, pli] = useState(false), a = D.uno('ajustes')
  useEffect(() => {
    const mira = async () => { const x = location.hash; if (/^#(plan|sync)=/.test(x)) { const c = await lee(decodeURIComponent(x)); if (!c) { aviso('Ese enlace no trae un plan válido'); ve('#/vision') } else if (c.plan && !datos.vacio()) { if (INSTALADA) ve('#/vision'); else { pl(c); if (!IOS) history.replaceState(null, '', './') } } else { pl(c); if (!IOS || INSTALADA) history.replaceState(null, '', './') } } else { pr(x); scrollTo(0, 0) } pli(true) }
    mira(); addEventListener('hashchange', mira); return () => removeEventListener('hashchange', mira)
  }, [])
  const tema = temaDe(a), oscuro = tema === 'oscuro' || tema === 'auto' && (h >= 21 || h < 7 || matchMedia('(prefers-color-scheme:dark)').matches), paleta = a?.paleta ?? 'negro'
  useEffect(() => { const e = document.documentElement; e.dataset.tema = oscuro ? 'oscuro' : 'claro'; e.dataset.paleta = paleta; e.classList.toggle('fotos-tono', a?.fotosTono !== false); const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; document.querySelector('meta[name=theme-color]')?.setAttribute('content', `rgb(${r},${g},${b})`) }, [oscuro, paleta, a?.fotosTono])
  if (!listo) return null; if (llega || datos.vacio()) return <><Bienvenida key={llega ? 'p' : 'i'} llega={llega} olvida={() => { pl(null); history.replaceState(null, '', './') }} /><Capas /></>
  const [z0, id] = r.replace(/^#\/?/, '').split('/').map(decodeURIComponent), z = z0 || 'vision', en = DE[z] ?? z, P = { D, f }
  const V = { vision: () => <Vision {...P} />, ver: () => <Ver {...P} />, mood: () => <Mood key={id} {...P} id={id} />, hoy: () => <Hoy {...P} t={t} h={h} />, semana: () => <Semana {...P} />, revision: () => <Revision key={id} {...P} l={id} />, metas: () => <Metas {...P} />, plan: () => <Plan {...P} />, meta: () => <Meta key={id} {...P} id={id} />, progreso: () => <Progreso {...P} />, registros: () => <Registros {...P} />, registro: () => <Registro key={id} k={id} {...P} />, diario: () => <Diario {...P} />, ajustes: () => <Ajustes {...P} entra={entra} /> }[z] ?? (() => <Vacio t="Esa página no existe" x="Vuelve al inicio." accion={<a class="boton lleno" href="#/vision">Ir a mi visión</a>} />)
  if (z === 'ver') return <main class="todo">{V()}<Capas /></main>
  const N = ([k, n]) => <a href={'#/' + k} aria-current={en === k ? 'page' : undefined}><Icono n={k} t={25} /><span>{n}</span></a>
  return <><nav class="nav" aria-label="Principal"><a class="marca" href="#/vision" tabIndex={-1} aria-hidden="true"><Marca t={38} />Rumbo</a>{NAV.slice(0, 2).map(N)}<button class="mas" onClick={() => rapido(f)} aria-label="Apuntar algo"><Icono n="mas" t={26} /><span>Apuntar</span></button>{NAV.slice(2).map(N)}<a class="aj" href="#/ajustes" aria-current={z === 'ajustes' ? 'page' : undefined}><Icono n="ajustes" t={25} /><span>Ajustes</span></a></nav>
    <main key={z + (id ?? '')} class={ALTA.includes(z) ? 'alta' : ''}>{z === 'vision' && <a class="redondo sobre engr" href="#/ajustes" aria-label="Ajustes"><Icono n="ajustes" /></a>}{V()}</main><Capas /></>
}

// Sin zoom: ni con dos dedos, ni con doble toque, ni con el trackpad.
const no = e => e.preventDefault(), fijo = { passive: false }
for (const e of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(e, no, fijo)
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, fijo); document.addEventListener('dblclick', no, fijo); addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, fijo)
document.addEventListener('contextmenu', e => { if (e.target.closest?.('.ver,.img')) e.preventDefault() })

try { await datos.abre() } catch (e) { console.error(e); setTimeout(() => aviso('Este navegador no deja guardar datos. Sal del modo privado.'), 500) }
sync.arranca(); render(<App />, document.getElementById('app'))
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const habia = navigator.serviceWorker.controller; navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sin conexión no disponible', e)); let ya = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !ya) { ya = true; aviso('Hay una versión nueva', ['Actualizar', () => location.reload()]) } })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { }) })
}
