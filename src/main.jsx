import '@fontsource/cal-sans/latin-600.css'
import '@fontsource-variable/figtree/index.css'
import './estilos.css'
import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import * as datos from './datos.js'
import * as sync from './sync.js'
import { hoy, may } from './fecha.js'
import { METAS, HABITOS, EMPUJA, ambito } from './ambitos.js'
import { descodifica, expande } from './plan.js'
import { cifra } from './calculo.js'
import { Icono, Ico, Capas, Vacio, col, icoM, useDatos, useAhora, abreHoja, cierraHoja, aviso, aNum, deNum, ve, copiaTexto } from './ui.jsx'
import { Hoy } from './hoy.jsx'
import { Semana, Revision, editaBloque } from './semana.jsx'
import { Metas, Meta, Vision } from './metas.jsx'
import { Progreso, Diario, Ajustes } from './progreso.jsx'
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
  const crea = () => { const m = Object.entries(sel).map(([k, v]) => { const x = aNum(v); return [k, x ? { fin: x } : {}] }), h = [...new Set(m.flatMap(([k]) => EMPUJA[k] ?? [])), 'cierre'].filter((x, i, a) => a.indexOf(x) === i).map(k => [k]); datos.junta(expande({ n: n.trim(), m, h }, hoy())); ve('#/hoy') }
  if (paso === 'plan') { const p = llega.plan, tot = p?.m.length ?? 0
    return <main class="bienvenida ancha"><Marca t={84} /><h1>{p?.n ? `${p.n}, este es tu 2027` : 'Tu 2027'}</h1><p>{llega.sync ? 'Este código trae todo lo que tienes en tu otro aparato.' : `${tot} metas con sus pasos por trimestre, ${p.h?.length ?? 0} hábitos y tu semana tipo.`}</p>
      {p && <ul class="muestra">{p.m.map(([k, o = {}]) => { const m = { ...METAS[k], ...o, pl: k }; return METAS[k] && <li style={col(m.a)}><Ico n={icoM(m)} /><span>{m.t}</span>{m.tipo !== 'hitos' && m.fin > 0 && <strong>{cifra(m, m.fin)}</strong>}</li> })}</ul>}
      {IOS && !INSTALADA && <div class="tarjeta pasos"><h2>Primero, ponla como app</h2><ol><li>Copia tu código por si acaso. <button class="enlace" onClick={() => copiaTexto(llega.t ?? llega.sync, 'Código copiado')}>Copiar</button></li><li>Toca Compartir y elige «Añadir a pantalla de inicio».</li><li>Ábrela desde su icono. Si te lo pide, pega el código.</li></ol></div>}
      <button class="boton lleno ancho" onClick={async () => { if (await aplica(llega)) { olvida(); ve('#/hoy') } }}>{IOS && !INSTALADA ? 'Usarla aquí, en Safari' : 'Entrar con mi plan'}</button><button class="enlace" onClick={() => { olvida(); pp('inicio') }}>No usar este plan</button></main> }
  if (paso === 'metas') return <main class="bienvenida ancha"><h1>¿Qué quieres conseguir en 2027?</h1><p>Elige entre tres y seis. Puedes cambiar las cifras ahora o más tarde.</p><ul class="elige-m">{Object.entries(METAS).map(([k, m]) => { const on = k in sel; return <li class={on ? 'on' : ''} style={col(m.a)}><button role="checkbox" aria-checked={on} onClick={() => pon(k, on ? undefined : deNum(m.fin || ''))}><Ico n={on ? 'si' : icoM({ pl: k, a: m.a })} t={24} /><span><strong>{m.t}</strong><em>{m.d}</em></span></button>{on && m.tipo !== 'hitos' && k !== 'curso' && <label><input inputMode="decimal" value={sel[k]} aria-label={`Cifra para ${m.t}`} onInput={e => pon(k, e.target.value)} /><span>{m.uni}{m.tipo === 'mes' ? ' al mes' : ''}</span></label>}</li> })}</ul><button class="boton lleno ancho" disabled={!listo} onClick={crea}>{listo ? `Crear mi plan con ${listo} ${listo === 1 ? 'meta' : 'metas'}` : 'Elige al menos una'}</button></main>
  return <main class="bienvenida"><Marca t={112} /><h1>Rumbo 2027</h1><p>Tus metas del año, convertidas en lo que toca hacer hoy.</p><label class="campo"><span>¿Cómo te llamas?</span><input value={n} onInput={e => pn(e.target.value)} autocomplete="given-name" /></label><button class="boton lleno ancho" onClick={() => pp('metas')}>Crear un plan nuevo</button><button class="boton ancho" onClick={entra}>Ya tengo mi plan</button><p class="sub">Lo que escribas se queda en tu aparato.</p></main>
}

const NAV = [['hoy', 'Hoy'], ['semana', 'Semana'], ['metas', 'Metas'], ['progreso', 'Progreso'], ['diario', 'Diario']], DE = { meta: 'metas', vision: 'metas', revision: 'semana', registro: 'progreso' }
const rapido = f => abreHoja({ t: 'Apuntar', c: <div class="rapido">{deRapido.map(k => <button onClick={() => { cierraHoja(); apunta(k) }}><Ico n={k} a={REG[k].a} t={24} />{may(REG[k].uno.split(' o ')[0].replace('movimiento de ', ''))}</button>)}<button onClick={() => { const C = () => { const [t, pt] = useState(''); return <form class="formulario" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; datos.pon({ k: 'nota', t: t.trim(), f }); cierraHoja(); aviso('Nota guardada') }}><textarea rows={4} autofocus value={t} onInput={e => pt(e.target.value)} aria-label="Nota" /><div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Guardar nota</button></div></form> }; abreHoja({ t: 'Nota o idea', c: C }) }}><Ico n="nota" a={null} t={24} />Nota</button><button onClick={() => editaBloque({ f })}><Ico n="semana" a={null} t={24} />Plan</button></div> })

function App() {
  const D = useDatos(), { t, f, h } = useAhora(), [r, pr] = useState(location.hash), [llega, pl] = useState(null), [listo, pli] = useState(false), a = D.uno('ajustes')
  useEffect(() => {
    const mira = async () => { const x = location.hash; if (/^#(plan|sync)=/.test(x)) { const c = await lee(decodeURIComponent(x)); if (!c) { aviso('Ese enlace no trae un plan válido'); ve('#/hoy') } else if (c.plan && !datos.vacio()) { if (INSTALADA) ve('#/hoy'); else { pl(c); if (!IOS) history.replaceState(null, '', './') } } else { pl(c); if (!IOS || INSTALADA) history.replaceState(null, '', './') } } else { pr(x); scrollTo(0, 0) } pli(true) }
    mira(); addEventListener('hashchange', mira); return () => removeEventListener('hashchange', mira)
  }, [])
  const tema = a?.tema ?? 'auto', oscuro = tema === 'oscuro' || tema === 'auto' && (h >= 21 || h < 7 || matchMedia('(prefers-color-scheme:dark)').matches)
  useEffect(() => { document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', oscuro ? '#0b0b0d' : '#ffffff') }, [oscuro])
  if (!listo) return null; if (llega || datos.vacio()) return <><Bienvenida key={llega ? 'p' : 'i'} llega={llega} olvida={() => { pl(null); history.replaceState(null, '', './') }} /><Capas /></>
  const [z = 'hoy', id] = r.replace(/^#\/?/, '').split('/').map(decodeURIComponent), en = DE[z] ?? (z || 'hoy')
  const V = { '': () => <Hoy D={D} f={f} t={t} h={h} />, hoy: () => <Hoy D={D} f={f} t={t} h={h} />, semana: () => <Semana D={D} f={f} />, revision: () => <Revision key={id} D={D} l={id} f={f} />, metas: () => <Metas D={D} f={f} />, meta: () => <Meta key={id} D={D} id={id} f={f} />, vision: () => <Vision D={D} />, progreso: () => <Progreso D={D} f={f} />, registro: () => <Registro key={id} k={id} D={D} f={f} />, diario: () => <Diario D={D} f={f} />, ajustes: () => <Ajustes D={D} f={f} entra={entra} /> }[z] ?? (() => <Vacio t="Esa página no existe" x="Vuelve al inicio." accion={<a class="boton lleno" href="#/hoy">Ir a Hoy</a>} />)
  return <><nav class="nav" aria-label="Principal"><a class="marca" href="#/hoy" tabIndex={-1} aria-hidden="true"><Marca t={34} />Rumbo</a><div>{NAV.map(([k, n]) => <a href={'#/' + k} aria-current={en === k ? 'page' : undefined}><Icono n={k} /><span>{n}</span></a>)}</div></nav><a class={`redondo engr ${en === 'hoy' ? '' : 'solo-g'}`} href="#/ajustes" aria-label="Ajustes"><Icono n="ajustes" /></a>
    <main key={z + (id ?? '')}>{V()}</main>{(!z || NAV.some(n => n[0] === z)) && <button class="mas" onClick={() => rapido(f)} aria-label="Apuntar algo"><Icono n="mas" t={26} /></button>}<Capas /></>
}

try { await datos.abre() } catch (e) { console.error(e); setTimeout(() => aviso('Este navegador no deja guardar datos. Sal del modo privado.'), 500) }
sync.arranca(); render(<App />, document.getElementById('app'))
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const habia = navigator.serviceWorker.controller; navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sin conexión no disponible', e)); let ya = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !ya) { ya = true; aviso('Hay una versión nueva', ['Actualizar', () => location.reload()]) } })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { }) })
}
