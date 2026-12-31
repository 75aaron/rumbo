// La pantalla de cada día: dónde estás, las tres importantes, los hábitos, cómo estás y el cierre.
import { useState, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { suma, dif, dow, diaLargo, nombreDia, minutos, trim, may, lunes, L } from './fecha.js'
import { INI, puntos, consejos, toca, hecho, valorHabito, obliga, constancia, veces, num } from './calculo.js'
import { AMBITOS } from './ambitos.js'
import { Icono, Bloque, Texto, Cinco, Paso, deNum, toque, ve, aviso, abreHoja, borra, icoH, dura, useDatos, Lados, DIA_SEMANA } from './ui.jsx'
import { Anillo } from './graficos.jsx'
import { apunta } from './registros.jsx'
import { Img, corto } from './tablero.jsx'
import { imagenDe, fraseDe } from './vision.js'
import { editaBloque, bloquesDe } from './semana.jsx'
import { editaHabito } from './metas.jsx'

const marca = (h, f, v) => { toque(); v ? datos.pon({ id: `marca|${f}|${h.id}`, k: 'marca', f, h: h.id, v }) : datos.quita(`marca|${f}|${h.id}`) }
const baja = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' })
const orden = a => AMBITOS.findIndex(x => x.id === a)

export function Hoy({ D, f, t, h }) {
  const [d, pd] = useState(f), dia = d > f ? f : d, es = dia === f, hora = es ? h : 24, P = puntos(D, dia), con = es ? consejos(D, f, h).filter(c => c.a || c.ir !== '#/hoy')[0] : null, min = es ? h * 60 + t.getMinutes() : 1440, B = bloquesDe(D, dia), [a, b] = diaLargo(dia).split(', '), aj = D.uno('ajustes') ?? {}
  const M = D.de('meta').filter(m => m.foco), m = M.length ? M[Math.abs(dif(INI, dia)) % M.length] : null, k = Math.floor(dif(dia, f) / 7), S = Array.from({ length: 7 }, (_, j) => suma(f, -7 * k - 6 + j))
  return <div class="pagina hoy"><Lados v="hoy" op={DIA_SEMANA} />
    <header class="fecha"><div><h1>{may(a)}</h1><p>{b}</p></div><Anillo p={P.total / 100} t={64} g={7} c="acento" et={`${P.total} puntos de 100`}><b>{P.total}</b></Anillo></header>
    <div class="tira"><button aria-label="Siete días antes" onClick={() => pd(suma(dia, -7))}><Icono n="izq" t={18} /></button>{S.map(x => <button key={x} class={'d' + (x === dia ? ' on' : '')} aria-label={`${nombreDia(x)}, ${puntos(D, x).total} puntos`} aria-pressed={x === dia} onClick={() => pd(x)}><small>{L[dow(x)]}</small><b>{+x.slice(8)}</b><i style={{ '--p': puntos(D, x).total / 100 }} /></button>)}<button aria-label="Siete días después" disabled={!k} onClick={() => pd(suma(dia, 7) > f ? f : suma(dia, 7))}><Icono n="der" t={18} /></button></div>
    <div class="dos"><div>
      {es ? <a class="motiva" href={m ? '#/meta/' + m.id : '#/vision'}><Img n={m ? imagenDe(m) : 'cima'} pronto /><strong>{fraseDe(f, aj.frases)}</strong>{m && <span>{m.t}{corto(m) ? ': ' + corto(m) : ''}</span>}</a> : <button class="boton ancho" onClick={() => pd(f)}>Volver a hoy</button>}
      {es && <Ahora B={B} min={min} />}
      <Tres D={D} f={dia} />
      <Momentos D={D} f={dia} hora={hora} />
    </div><div><Habitos D={D} f={dia} />
      {con && <a class="aviso-c" href={con.ir} onClick={e => { if (con.ir === '#/hoy') { e.preventDefault(); baja('habitos') } }}><Icono n="rayo" /><span><strong>{con.t}</strong><em>{con.x}</em></span></a>}
      <Horario D={D} B={B} min={min} f={dia} es={es} /></div></div>
  </div>
}
/** Qué bloque del día está en marcha y cuál viene después. */
function Ahora({ B, min }) {
  const ya = B.find(x => minutos(x.a) <= min && (minutos(x.b) || 1440) > min), sig = B.find(x => minutos(x.a) > min); if (!ya && !sig) return null; const z = ya && (minutos(ya.b) || 1440)
  return <button class="ahora" onClick={() => baja('horario')}>{ya && <span><small>Ahora</small><strong>{ya.t}</strong><em>Quedan {dura(z - min)}</em></span>}{sig && <span><small>{ya ? 'Después' : 'Lo próximo'}</small><strong>{sig.t}</strong><em>A las {sig.a}</em></span>}{ya && <i><b style={{ width: (min - minutos(ya.a)) / (z - minutos(ya.a)) * 100 + '%' }} /></i>}</button>
}
/** Mañana y noche: dos ratos cortos que se abren solo cuando tocan. */
function Momentos({ D, f, hora }) {
  const c = D.del('chequeo', f)[0], z = D.del('cierre', f)[0], ok = c && c.energia != null, abre = (t, C) => abreHoja({ t, c: () => { const D = useDatos(); return <C D={D} f={f} noche={hora >= 18} /> } })
  return <div class="momentos"><button class={ok ? 'ok' : hora < 14 ? 'toca' : ''} onClick={() => abre('Cómo estoy', Estado)}><Icono n={ok ? 'si' : 'hoy'} /><strong>Cómo estoy</strong><em>{ok ? [c.sueno != null && `${deNum(c.sueno)} h de sueño`, `energía ${c.energia} de 5`].filter(Boolean).join(', ') : 'Sueño, energía y ánimo'}</em></button><button class={z ? 'ok' : hora >= 20 ? 'toca' : ''} onClick={() => abre('Cierre del día', Cierre)}><Icono n={z ? 'si' : 'luna'} /><strong>Cierre del día</strong><em>{z ? 'Hecho' : 'Dos minutos por la noche'}</em></button></div>
}

/** Algo de esa meta que se pueda hacer hoy: su próximo paso si es una acción, y si no, una de sus acciones sueltas, que van rotando. */
const accionDe = (m, f) => (m.h ?? []).find(x => !x.ok && !x.r && x.q - 1 <= (f < INI ? 0 : trim(f)))?.t ?? (m.ac?.length ? m.ac[Math.abs(dif(INI, f)) % m.ac.length] : null)
function Tres({ D, f }) {
  const [t, pt] = useState(''), ref = useRef(), top = D.del('tarea', f).filter(x => x.top).sort((a, b) => (a.c ?? 0) - (b.c ?? 0)), otras = D.del('tarea', f).filter(x => !x.top), pend = D.de('tarea').filter(x => !x.ok && x.f < f && x.f >= suma(f, -7)).slice(0, 4)
  const pon = (x, m) => { x = x.trim(); if (!x) return; datos.pon({ k: 'tarea', t: x, f, top: top.length < 3 ? 1 : 0, c: Date.now(), ...(m ? { m } : {}) }); pt('') }, marcaT = x => { toque(); datos.cambia(x.id, { ok: x.ok ? null : f }) }
  const ya = new Set(D.de('tarea').filter(x => !x.ok || x.f === f).map(x => x.t)), rev = D.uno('revision|' + suma(lunes(f), -7))?.foco ?? []
  const ideas = [...rev.filter(Boolean).map(x => ({ t: x })), ...D.de('meta').filter(m => m.foco).concat(D.de('meta').filter(m => !m.foco)).map(m => ({ t: accionDe(m, f), m: m.id }))].filter(x => x.t && !ya.has(x.t)).slice(0, 4)
  const fila = (x, i) => <li key={x.id} class={x.ok ? 'ok' : ''}><button class="check" role="checkbox" aria-checked={!!x.ok} aria-label={x.t} onClick={() => marcaT(x)}>{x.ok ? <Icono n="si" t={20} /> : x.top && <b>{i + 1}</b>}</button><button class="texto" onClick={() => editaTarea(x)}>{x.t}{x.m && D.uno(x.m) && <em>{D.uno(x.m).t}</em>}</button></li>
  return <Bloque t="Tres importantes" id="tres" >
    {top.length > 0 && <ul class="tareas">{top.map(fila)}</ul>}{otras.length > 0 && <><h3>También hoy</h3><ul class="tareas">{otras.map(fila)}</ul></>}
    <form class="anade" onSubmit={e => { e.preventDefault(); pon(t) }}><input ref={ref} value={t} onInput={e => pt(e.target.value)} placeholder={top.length < 3 ? ['Lo más importante de hoy', 'La segunda', 'La tercera'][top.length] : 'Otra tarea para hoy'} aria-label="Nueva tarea" enterkeyhint="done" /><button class="redondo" aria-label="Añadir tarea" disabled={!t.trim()}><Icono n="mas" /></button></form>
    {top.length < 3 && (pend.length > 0 || ideas.length > 0) && <div class="carril ideas">{pend.map(x => <button onClick={() => datos.cambia(x.id, { f, top: 1, c: Date.now() })}><small>Quedó pendiente</small>{x.t}</button>)}{ideas.slice(0, 4 - pend.length).map(x => <button onClick={() => pon(x.t, x.m)}><small>{x.m ? D.uno(x.m)?.t : 'Foco de la semana'}</small>{x.t}</button>)}</div>}
  </Bloque>
}
export function editaTarea(x) {
  const C = () => { const [t, pt] = useState(x.t), [f, pf] = useState(x.f); return <form class="formulario" onSubmit={e => { e.preventDefault(); datos.cambia(x.id, { t: t.trim() || x.t, f }); abreHoja(null) }}><div class="campo"><label for="t-t">Tarea</label><input id="t-t" value={t} onInput={e => pt(e.target.value)} /></div><div class="campo"><label for="t-f">Día</label><input id="t-f" type="date" value={f} onInput={e => e.target.value && pf(e.target.value)} /></div><button type="button" class="boton" onClick={() => { datos.cambia(x.id, { f: suma(x.f, 1) }); abreHoja(null); aviso('Pasada a mañana') }}>Pasar al día siguiente</button><div class="acciones"><button type="button" class="boton peligro" onClick={() => borra(x.id)}>Borrar</button><button class="boton lleno">Guardar cambios</button></div></form> }
  abreHoja({ t: 'Editar tarea', c: C })
}

function Habitos({ D, f }) {
  const H = [...D.de('habito')].sort((a, b) => orden(a.a) - orden(b.a) || a.o - b.o), l = H.filter(h => toca(D, h, f)), prox = H.filter(h => h.desde > f && !h.pausa), n = l.filter(h => hecho(D, h, f)).length
  return <Bloque t="Hábitos" id="habitos" accion={l.length > 0 && <span class="cuenta">{n} de {l.length}</span>}>
    {l.length ? <ul class="habitos">{l.map(h => <Habito key={h.id} h={h} D={D} f={f} />)}</ul> : <p class="sub">Hoy no toca ningún hábito.</p>}
    <div class="acciones izq"><button class="boton" onClick={() => editaHabito()}><Icono n="mas" t={18} />Hábito</button>{H.length > 0 && <button class="boton" onClick={() => abreHoja({ t: 'Mis hábitos', c: <ul class="lineas">{H.map(h => <li><button class="enlace" onClick={() => verHabito(h, f)}>{h.t}</button><Icono n="der" t={18} /></li>)}</ul> })}>Editar</button>}{prox.length > 0 && <button class="boton" onClick={() => abreHoja({ t: 'Próximos hábitos', c: <div class="formulario"><p class="sub">Empiezan más tarde a propósito: cuesta menos fijar pocos a la vez.</p><ul class="lineas">{prox.map(h => <li><span>{h.t}</span><button class="enlace" onClick={() => { datos.cambia(h.id, { desde: f }); abreHoja(null); aviso('Empieza hoy') }}>Empezar ya</button></li>)}</ul></div> })}>{prox.length} por empezar</button>}</div>
  </Bloque>
}
function Habito({ h, D, f }) {
  const v = valorHabito(D, h, f), ok = hecho(D, h, f), man = D.uno(`marca|${f}|${h.id}`), libre = !obliga(D, h, f) && !ok
  const pulsa = () => { if (man) return marca(h, f, null); if (h.auto === 'video' && !ok) return apunta('video', { fijo: { f } }); if (h.auto === 'contacto' && !ok) return apunta('contacto', { fijo: { f } }); if (h.auto === 'cierre') return abreHoja({ t: 'Cierre del día', c: () => <Cierre D={useDatos()} f={f} /> }); if (ok) return ve(`#/registro/${h.auto}`); marca(h, f, 1) }
  const num_ = h.tipo === 'num' && !h.auto, dato = h.auto === 'sueno' || h.auto === 'movil', p = num_ || h.auto === 'sueno' ? Math.min(1, (v ?? 0) / h.obj) : 0, suma_ = () => marca(h, f, (v ?? 0) + h.paso)
  const sub = num_ ? `${num(v ?? 0, 1)}/${num(h.obj)} ${h.uni}` : dato ? v == null ? 'Apuntar' : `${deNum(v)} h` : libre ? `${h.veces} por semana` : ''
  const da = () => num_ ? suma_() : dato ? abreHoja({ t: 'Cómo estoy', c: () => <Estado D={useDatos()} f={f} noche /> }) : h.auto === 'entreno' && !ok ? ve('#/registro/entreno') : pulsa()
  return <li class={'hab' + (ok ? ' ok' : '')}><button {...(num_ || dato ? {} : { role: 'checkbox', 'aria-checked': ok })} aria-label={num_ ? `Sumar ${h.paso} ${h.uni} a ${h.t}, llevas ${sub}` : dato ? `${h.t}: ${sub}` : h.t} onClick={da}><Anillo p={ok ? 1 : p} t={66} g={5} c="acento"><Icono n={ok && !num_ ? 'si' : icoH(h)} t={26} /></Anillo><strong>{h.t}</strong>{sub && <em>{sub}</em>}</button>{num_ && v > 0 && <button class="resta" aria-label={`Restar ${h.paso} ${h.uni} de ${h.t}`} onClick={() => marca(h, f, Math.max(0, v - h.paso))}><Icono n="menos" t={14} /></button>}</li>
}
export function verHabito(h, f) {
  const C = () => { const D = datos.D, c = constancia(D, h, f), n = veces(D, h, f); return <div class="formulario"><div class="cifras"><div class="cifra"><strong>{c == null ? '—' : Math.round(c * 100) + ' %'}</strong><span>constancia en 28 días</span></div><div class="cifra"><strong>{n}</strong><span>{n === 1 ? 'vez hecho' : 'veces hecho'}</span></div></div>
    <div class="barra"><i style={{ width: Math.min(100, n / 60 * 100) + '%', background: 'var(--acento)' }} /></div><p class="sub">{n < 60 ? `Alrededor de las 60 repeticiones suele empezar a salir solo. Te quedan ${60 - n}.` : 'Más de 60 repeticiones: ya forma parte de ti.'}</p>{h.anc && <p>{h.anc}.</p>}<div class="acciones"><button class="boton" onClick={() => editaHabito(h)}>Editar hábito</button></div></div> }
  abreHoja({ t: h.t, c: C })
}

function Estado({ D, f, noche }) {
  const c = D.del('chequeo', f)[0] ?? {}, pon = (k, v) => datos.pon({ ...c, id: 'chequeo|' + f, k: 'chequeo', f, [k]: v })
  return <div class="estado"><div class="lado"><span>Sueño de anoche</span><Paso v={c.sueno} ini={7.5} paso={.5} uni=" h" et="sueño" pon={v => pon('sueno', v)} /></div><Cinco t="Energía" bajo="sin fuerza" alto="a tope" v={c.energia} pon={v => pon('energia', v)} /><Cinco t="Foco" bajo="disperso" alto="muy centrado" v={c.foco} pon={v => pon('foco', v)} /><Cinco t="Ánimo" bajo="bajo" alto="muy bueno" v={c.animo} pon={v => pon('animo', v)} />{(noche || c.movil != null) && <div class="lado"><span>Pantalla hoy<em>Ajustes del móvil, tiempo de uso</em></span><Paso v={c.movil} ini={2.5} paso={.5} uni=" h" et="tiempo de pantalla" pon={v => pon('movil', v)} /></div>}</div>
}

function Cierre({ D, f }) {
  const c = D.del('cierre', f)[0] ?? {}, pon = (k, v) => { const n = { ...(D.del('cierre', f)[0] ?? {}), id: 'cierre|' + f, k: 'cierre', f, [k]: v.trim() }; n.bien || n.mal || n.man || n.gra ? datos.pon(n) : D.uno(n.id) && datos.quita(n.id); if (k === 'man') { const id = 'tarea|man|' + f, m = suma(f, 1); v.trim() ? datos.pon({ ...(D.uno(id) ?? {}), id, k: 'tarea', f: m, t: v.trim(), top: 1, c: 0 }) : datos.quita(id) } }
  const q = [['bien', '¿Qué ha salido bien?'], ['mal', '¿Qué ha fallado y por qué?'], ['gra', 'Algo que agradezco'], ['man', 'Lo primero de mañana']]
  return <div class="cierre">{q.map(([k, t]) => <label key={k + f}><span>{t}</span><Texto filas={k === 'man' ? undefined : 2} v={c[k] ?? ''} pon={v => pon(k, v)} /></label>)}<p class="sub">Lo primero de mañana pasa solo a tus tres importantes.</p></div>
}

export function Horario({ D, B, min, f, es }) {
  return <Bloque t="Horario" id="horario" accion={<button class="enlace" onClick={() => editaBloque({ f })}>Añadir</button>}>{B.length ? <ol class="horario">{B.map(b => { const a = minutos(b.a), z = minutos(b.b) || 1440, ya = es && a <= min && z > min; return <li key={b.id} class={ya ? 'ya' : es && z <= min ? 'pasado' : ''}><button onClick={() => editaBloque(b)}><time>{b.a}</time><span><strong>{b.t}</strong>{b.n && <em>{b.n}</em>}</span><small>{ya ? 'Ahora' : dura(z - a)}</small></button></li> })}</ol> : <p class="sub">Sin bloques este día. Añade el primero o prepara tu semana tipo.</p>}</Bloque>
}
