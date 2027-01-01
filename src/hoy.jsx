// Las piezas del día: el bloque en marcha, las tres importantes, los hábitos, cómo estás, el cierre y el horario.
import { useState, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { suma, dif, minutos, trim, lunes } from './fecha.js'
import { INI, toca, hecho, valorHabito, obliga, constancia, veces, num } from './calculo.js'
import { AMBITOS } from './ambitos.js'
import { Icono, Texto, Cinco, Paso, deNum, toque, ve, aviso, abreHoja, borra, icoH, dura, useDatos } from './ui.jsx'
import { apunta } from './registros.jsx'
import { editaBloque } from './semana.jsx'
import { editaHabito } from './metas.jsx'

export const marca = (h, f, v) => { toque(); v ? datos.pon({ id: `marca|${f}|${h.id}`, k: 'marca', f, h: h.id, v }) : datos.quita(`marca|${f}|${h.id}`) }
const orden = a => AMBITOS.findIndex(x => x.id === a)

/** Qué bloque del día está en marcha y cuál viene después. */
export function Ahora({ B, min }) {
  const ya = B.find(x => minutos(x.a) <= min && (minutos(x.b) || 1440) > min), sig = B.find(x => minutos(x.a) > min); if (!ya && !sig) return null; const z = ya && (minutos(ya.b) || 1440)
  return <div class="ahora">{ya && <span><small>Ahora</small><strong>{ya.t}</strong><em>Quedan {dura(z - min)}</em></span>}{sig && <span><small>{ya ? 'Después' : 'Lo próximo'}</small><strong>{sig.t}</strong><em>A las {sig.a}</em></span>}{ya && <i><b style={{ width: (min - minutos(ya.a)) / (z - minutos(ya.a)) * 100 + '%' }} /></i>}</div>
}
export const abreEstado = f => abreHoja({ t: 'Cómo estoy', c: () => <Estado D={useDatos()} f={f} noche /> }), abreCierre = f => abreHoja({ t: 'Cierre del día', c: () => <Cierre D={useDatos()} f={f} /> })

/** Algo de esa meta que se pueda hacer hoy: su próximo paso si es una acción, y si no, una de sus acciones sueltas, que van rotando. */
const accionDe = (m, f) => (m.h ?? []).find(x => !x.ok && !x.r && x.q - 1 <= (f < INI ? 0 : trim(f)))?.t ?? (m.ac?.length ? m.ac[Math.abs(dif(INI, f)) % m.ac.length] : null)
export function Tres({ D, f }) {
  const [t, pt] = useState(''), ref = useRef(), top = D.del('tarea', f).filter(x => x.top).sort((a, b) => (a.c ?? 0) - (b.c ?? 0)), otras = D.del('tarea', f).filter(x => !x.top), pend = D.de('tarea').filter(x => !x.ok && x.f < f && x.f >= suma(f, -7)).slice(0, 4)
  const pon = (x, m) => { x = x.trim(); if (!x) return; datos.pon({ k: 'tarea', t: x, f, top: top.length < 3 ? 1 : 0, c: Date.now(), ...(m ? { m } : {}) }); pt('') }, marcaT = x => { toque(); datos.cambia(x.id, { ok: x.ok ? null : f }) }
  const ya = new Set(D.de('tarea').filter(x => !x.ok || x.f === f).map(x => x.t)), rev = D.uno('revision|' + suma(lunes(f), -7))?.foco ?? []
  const ideas = [...rev.filter(Boolean).map(x => ({ t: x })), ...D.de('meta').filter(m => m.foco).concat(D.de('meta').filter(m => !m.foco)).map(m => ({ t: accionDe(m, f), m: m.id }))].filter(x => x.t && !ya.has(x.t)).slice(0, 4)
  const fila = (x, i) => <li key={x.id} class={x.ok ? 'ok' : ''}><button class="check" role="checkbox" aria-checked={!!x.ok} aria-label={x.t} onClick={() => marcaT(x)}>{x.ok ? <Icono n="si" t={20} /> : x.top && <b>{i + 1}</b>}</button><button class="texto" onClick={() => editaTarea(x)}>{x.t}{x.m && D.uno(x.m) && <em>{D.uno(x.m).t}</em>}</button></li>
  return <>
    {top.length > 0 && <ul class="tareas">{top.map(fila)}</ul>}{otras.length > 0 && <><h3>También hoy</h3><ul class="tareas">{otras.map(fila)}</ul></>}
    <form class="anade" onSubmit={e => { e.preventDefault(); pon(t) }}><input ref={ref} value={t} onInput={e => pt(e.target.value)} placeholder={top.length < 3 ? ['Lo más importante de hoy', 'La segunda', 'La tercera'][top.length] : 'Otra tarea para hoy'} aria-label="Nueva tarea" enterkeyhint="done" /><button class="redondo" aria-label="Añadir tarea" disabled={!t.trim()}><Icono n="mas" /></button></form>
    {top.length < 3 && (pend.length > 0 || ideas.length > 0) && <div class="carril ideas">{pend.map(x => <button onClick={() => datos.cambia(x.id, { f, top: 1, c: Date.now() })}><small>Quedó pendiente</small>{x.t}</button>)}{ideas.slice(0, 4 - pend.length).map(x => <button onClick={() => pon(x.t, x.m)}><small>{x.m ? D.uno(x.m)?.t : 'Foco de la semana'}</small>{x.t}</button>)}</div>}
  </>
}
export function editaTarea(x) {
  const C = () => { const [t, pt] = useState(x.t), [f, pf] = useState(x.f); return <form class="formulario" onSubmit={e => { e.preventDefault(); datos.cambia(x.id, { t: t.trim() || x.t, f }); abreHoja(null) }}><div class="campo"><label for="t-t">Tarea</label><input id="t-t" value={t} onInput={e => pt(e.target.value)} /></div><div class="campo"><label for="t-f">Día</label><input id="t-f" type="date" value={f} onInput={e => e.target.value && pf(e.target.value)} /></div><button type="button" class="boton" onClick={() => { datos.cambia(x.id, { f: suma(x.f, 1) }); abreHoja(null); aviso('Pasada a mañana') }}>Pasar al día siguiente</button><div class="acciones"><button type="button" class="boton peligro" onClick={() => borra(x.id)}>Borrar</button><button class="boton lleno">Guardar cambios</button></div></form> }
  abreHoja({ t: 'Editar tarea', c: C })
}

const TARJETA = ['hab-agua', 'hab-proteina', 'hab-dormir']
export const deHoy = (D, f) => [...D.de('habito')].sort((a, b) => orden(a.a) - orden(b.a) || a.o - b.o).filter(h => toca(D, h, f))
/** Los hábitos del día como lista. Los que tienen su propia tarjeta (agua, proteína y sueño) no se repiten. */
export function Rutina({ D, f }) {
  const H = [...D.de('habito')].sort((a, b) => orden(a.a) - orden(b.a) || a.o - b.o), l = deHoy(D, f).filter(h => !TARJETA.includes(h.id)), prox = H.filter(h => h.desde > f && !h.pausa)
  return <>{l.length ? <ul class="rutina">{l.map(h => <Habito key={h.id} h={h} D={D} f={f} />)}</ul> : <p class="sub">Hoy no toca ningún hábito.</p>}
    <div class="acciones izq"><button class="boton" onClick={() => abreHoja({ t: 'Mis hábitos', c: () => { const D = useDatos(); return <div class="formulario"><ul class="lineas">{[...D.de('habito')].sort((a, b) => a.o - b.o).map(h => <li><button class="enlace" onClick={() => verHabito(h, f)}>{h.t}</button>{h.desde > f ? <button class="boton" onClick={() => { datos.cambia(h.id, { desde: f }); aviso('Empieza hoy') }}>Empezar ya</button> : <Icono n="der" t={18} />}</li>)}</ul><button class="boton lleno" onClick={() => editaHabito()}>Añadir un hábito</button></div> } })}>Editar{prox.length ? ` · ${prox.length} por empezar` : ''}</button></div></>
}
function Habito({ h, D, f }) {
  const v = valorHabito(D, h, f), ok = hecho(D, h, f), man = D.uno(`marca|${f}|${h.id}`), libre = !obliga(D, h, f) && !ok
  const pulsa = () => { if (man) return marca(h, f, null); if (h.auto === 'video' && !ok) return apunta('video', { fijo: { f } }); if (h.auto === 'contacto' && !ok) return apunta('contacto', { fijo: { f } }); if (h.auto === 'cierre') return abreCierre(f); if (ok) return ve(`#/registro/${h.auto}`); marca(h, f, 1) }
  const num_ = h.tipo === 'num' && !h.auto, dato = h.auto === 'sueno' || h.auto === 'movil', p = num_ || h.auto === 'sueno' ? Math.min(1, (v ?? 0) / h.obj) : 0
  const sub = num_ ? `${num(v ?? 0, 1)} de ${num(h.obj)} ${h.uni}` : dato ? v == null ? 'Apuntar por la noche' : `${deNum(v)} h` : libre ? `${h.veces} por semana` : ''
  const da = () => num_ ? marca(h, f, (v ?? 0) + h.paso) : dato ? abreEstado(f) : h.auto === 'entreno' && !ok ? ve('#/registro/entreno') : pulsa()
  return <li class={ok ? 'ok' : ''}><button class="hab" {...(num_ || dato ? {} : { role: 'checkbox', 'aria-checked': ok })} aria-label={num_ ? `Sumar ${h.paso} ${h.uni} a ${h.t}, llevas ${sub}` : dato ? `${h.t}: ${sub}` : h.t} onClick={da}><span class="bola" style={{ '--p': ok ? 1 : p }}><Icono n={ok ? 'si' : num_ ? 'mas' : icoH(h)} t={20} /></span><span class="hab-t"><strong>{h.t}</strong>{sub && <em>{sub}</em>}</span></button>{num_ && v > 0 && <button class="redondo suave" aria-label={`Restar ${h.paso} ${h.uni} de ${h.t}`} onClick={() => marca(h, f, Math.max(0, v - h.paso))}><Icono n="menos" t={18} /></button>}</li>
}
export function verHabito(h, f) {
  const C = () => { const D = datos.D, c = constancia(D, h, f), n = veces(D, h, f); return <div class="formulario"><div class="cifras"><div class="cifra"><strong>{c == null ? '—' : Math.round(c * 100) + ' %'}</strong><span>constancia en 28 días</span></div><div class="cifra"><strong>{n}</strong><span>{n === 1 ? 'vez hecho' : 'veces hecho'}</span></div></div>
    <div class="barra"><i style={{ width: Math.min(100, n / 60 * 100) + '%', background: 'var(--acento)' }} /></div><p class="sub">{n < 60 ? `Alrededor de las 60 repeticiones suele empezar a salir solo. Te quedan ${60 - n}.` : 'Más de 60 repeticiones: ya forma parte de ti.'}</p>{h.anc && <p>{h.anc}.</p>}<div class="acciones"><button class="boton" onClick={() => editaHabito(h)}>Editar hábito</button></div></div> }
  abreHoja({ t: h.t, c: C })
}

export function Estado({ D, f, noche }) {
  const c = D.del('chequeo', f)[0] ?? {}, pon = (k, v) => datos.pon({ ...c, id: 'chequeo|' + f, k: 'chequeo', f, [k]: v })
  return <div class="estado"><div class="lado"><span>Sueño de anoche</span><Paso v={c.sueno} ini={7.5} paso={.5} uni=" h" et="sueño" pon={v => pon('sueno', v)} /></div><Cinco t="Energía" bajo="sin fuerza" alto="a tope" v={c.energia} pon={v => pon('energia', v)} /><Cinco t="Foco" bajo="disperso" alto="muy centrado" v={c.foco} pon={v => pon('foco', v)} /><Cinco t="Ánimo" bajo="bajo" alto="muy bueno" v={c.animo} pon={v => pon('animo', v)} />{(noche || c.movil != null) && <div class="lado"><span>Pantalla hoy<em>Ajustes del móvil, tiempo de uso</em></span><Paso v={c.movil} ini={2.5} paso={.5} uni=" h" et="tiempo de pantalla" pon={v => pon('movil', v)} /></div>}</div>
}

export function Cierre({ D, f }) {
  const c = D.del('cierre', f)[0] ?? {}, pon = (k, v) => { const n = { ...(D.del('cierre', f)[0] ?? {}), id: 'cierre|' + f, k: 'cierre', f, [k]: v.trim() }; n.bien || n.mal || n.man || n.gra ? datos.pon(n) : D.uno(n.id) && datos.quita(n.id); if (k === 'man') { const id = 'tarea|man|' + f, m = suma(f, 1); v.trim() ? datos.pon({ ...(D.uno(id) ?? {}), id, k: 'tarea', f: m, t: v.trim(), top: 1, c: 0 }) : datos.quita(id) } }
  const q = [['bien', '¿Qué ha salido bien?'], ['mal', '¿Qué ha fallado y por qué?'], ['gra', 'Algo que agradezco'], ['man', 'Lo primero de mañana']]
  return <div class="cierre">{q.map(([k, t]) => <label key={k + f}><span>{t}</span><Texto filas={k === 'man' ? undefined : 2} v={c[k] ?? ''} pon={v => pon(k, v)} /></label>)}<p class="sub">Lo primero de mañana pasa solo a tus tres importantes.</p></div>
}

export function Horario({ D, B, min, f, es }) {
  return <div class="formulario">{B.length ? <ol class="horario">{B.map(b => { const a = minutos(b.a), z = minutos(b.b) || 1440, ya = es && a <= min && z > min; return <li key={b.id} class={ya ? 'ya' : es && z <= min ? 'pasado' : ''}><button onClick={() => editaBloque(b)}><time>{b.a}</time><span><strong>{b.t}</strong>{b.n && <em>{b.n}</em>}</span><small>{ya ? 'Ahora' : dura(z - a)}</small></button></li> })}</ol> : <p class="sub">Sin bloques este día. Añade el primero o prepara tu semana tipo.</p>}<button class="boton" onClick={() => editaBloque({ f })}><Icono n="mas" t={18} />Añadir al horario</button></div>
}
