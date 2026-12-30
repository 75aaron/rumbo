// La pantalla de cada día: dónde estás, las tres importantes, los hábitos, cómo estás y el cierre.
import { useState, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { suma, dif, diaLargo, minutos, trim, may, lunes } from './fecha.js'
import { INI, FIN, puntos, consejos, toca, hecho, valorHabito, obliga, constancia, veces, num } from './calculo.js'
import { AMBITOS } from './ambitos.js'
import { Icono, Punto, Bloque, Texto, Cinco, Paso, deNum, toque, ve, aviso, abreHoja, useAncho, borra } from './ui.jsx'
import { ArcoDia, Anillo } from './graficos.jsx'
import { apunta } from './registros.jsx'
import { editaBloque, bloquesDe } from './semana.jsx'
import { editaHabito } from './metas.jsx'

const marca = (h, f, v) => { toque(); v ? datos.pon({ id: `marca|${f}|${h.id}`, k: 'marca', f, h: h.id, v }) : datos.quita(`marca|${f}|${h.id}`) }
const baja = id => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' })
const orden = a => AMBITOS.findIndex(x => x.id === a)

export function Hoy({ D, f, t, h }) {
  const [d, pd] = useState(f), dia = d > f ? f : d, es = dia === f, hora = es ? h : 24, P = puntos(D, dia), con = es ? consejos(D, f, h) : [], ancho = useAncho('(min-width:900px)'), min = es ? h * 60 + t.getMinutes() : 1440
  const s = dia < INI ? `${dif(dia, INI) === 1 ? 'Falta 1 día' : `Faltan ${dif(dia, INI)} días`} para 2027` : dia <= FIN ? `Día ${dif(INI, dia) + 1} de ${dif(INI, FIN) + 1}` : 'El año ha terminado', B = bloquesDe(D, dia)
  const A = <Arriba key="a" D={D} dia={dia} f={f} pd={pd} s={s} P={P} B={B} min={min} />, C = con.length > 0 && <Consejo key="c" l={con} />, T = <Tres key="t" D={D} f={dia} />, H = <Habitos key="h" D={D} f={dia} />, E = <Estado key="e" D={D} f={dia} noche={hora >= 18} />, Z = <Cierre key="z" D={D} f={dia} />, Y = <Horario key="y" D={D} B={B} min={min} f={dia} es={es} />, noche = hora >= 21
  return <div class="pagina hoy">{ancho ? <div class="dos"><div>{A}{C}{noche && Z}{T}{E}</div><div>{H}{Y}{!noche && Z}</div></div> : <>{A}{C}{noche && Z}{hora < 12 && !D.del('chequeo', dia)[0] ? <>{E}{T}{H}</> : <>{T}{H}{E}</>}{Y}{!noche && Z}</>}</div>
}

function Arriba({ dia, f, pd, s, P, B, min }) {
  const [a, b] = diaLargo(dia).split(', '), i = B.findIndex(x => minutos(x.a) <= min && (minutos(x.b) || 1440) > min), ya = B[i], sig = B.find(x => minutos(x.a) > min)
  return <><header class="fecha"><button class="redondo" aria-label="Día anterior" onClick={() => pd(suma(dia, -1))}><Icono n="izq" /></button><div><h1>{may(a)}</h1><p>{b}</p><p>{s}</p></div><button class="redondo" aria-label="Día siguiente" disabled={dia >= f} onClick={() => pd(suma(dia, 1))}><Icono n="der" /></button></header>
    <ArcoDia bloques={B} min={min} total={P.total} sub="puntos de 100" />
    {dia === f ? (ya || sig) && <p class="ahora">{ya && <><strong>{ya.t}</strong> hasta las {ya.b}{sig ? '. ' : ''}</>}{sig && <>{ya ? 'Después, ' : 'Lo próximo: '}{ya ? sig.t.charAt(0).toLowerCase() + sig.t.slice(1) : sig.t}{ya ? '' : ` a las ${sig.a}`}</>}</p> : <p class="ahora"><button class="enlace" onClick={() => pd(f)}>Volver a hoy</button></p>}</>
}
function Consejo({ l }) {
  const [mas, pm] = useState(false), una = c => <a class="consejo" href={c.ir} onClick={e => { if (c.ir === '#/hoy') { e.preventDefault(); baja(c.t.startsWith('Elige') ? 'tres' : 'habitos') } }}>{c.a && <Punto a={c.a} />}<div><strong>{c.t}</strong><p>{c.x}</p></div><Icono n="der" t={18} /></a>
  return <div class="consejos">{una(l[0])}{mas && l.slice(1, 5).map(una)}{l.length > 1 && <button class="enlace" onClick={() => pm(!mas)}>{mas ? 'Ver menos' : `Ver ${Math.min(4, l.length - 1)} más`}</button>}</div>
}

/** Algo de esa meta que se pueda hacer hoy: su próximo paso si es una acción, y si no, una de sus acciones sueltas, que van rotando. */
const accionDe = (m, f) => (m.h ?? []).find(x => !x.ok && !x.r && x.q - 1 <= (f < INI ? 0 : trim(f)))?.t ?? (m.ac?.length ? m.ac[Math.abs(dif(INI, f)) % m.ac.length] : null)
function Tres({ D, f }) {
  const [t, pt] = useState(''), ref = useRef(), top = D.del('tarea', f).filter(x => x.top).sort((a, b) => (a.c ?? 0) - (b.c ?? 0)), otras = D.del('tarea', f).filter(x => !x.top), pend = D.de('tarea').filter(x => !x.ok && x.f < f && x.f >= suma(f, -7)).slice(0, 4)
  const pon = (x, m) => { x = x.trim(); if (!x) return; datos.pon({ k: 'tarea', t: x, f, top: top.length < 3 ? 1 : 0, c: Date.now(), ...(m ? { m } : {}) }); pt('') }, marcaT = x => { toque(); datos.cambia(x.id, { ok: x.ok ? null : f }) }
  const ya = new Set(D.de('tarea').filter(x => !x.ok || x.f === f).map(x => x.t)), rev = D.uno('revision|' + suma(lunes(f), -7))?.foco ?? []
  const ideas = [...rev.filter(Boolean).map(x => ({ t: x })), ...D.de('meta').filter(m => m.foco).concat(D.de('meta').filter(m => !m.foco)).map(m => ({ t: accionDe(m, f), m: m.id }))].filter(x => x.t && !ya.has(x.t)).slice(0, 4)
  const fila = x => <li key={x.id} class={x.ok ? 'ok' : ''}><button class="check" role="checkbox" aria-checked={!!x.ok} aria-label={x.t} onClick={() => marcaT(x)}>{x.ok && <Icono n="si" t={18} />}</button><button class="texto" onClick={() => editaTarea(x)}>{x.t}{x.m && D.uno(x.m) && <em>{D.uno(x.m).t}</em>}</button></li>
  return <Bloque t="Tres importantes" id="tres" d={top.length ? null : 'Si solo salieran estas tres, el día ya habría valido la pena.'}>
    <ul class="tareas">{top.map(fila)}</ul>{otras.length > 0 && <><h3>También hoy</h3><ul class="tareas">{otras.map(fila)}</ul></>}
    <form class="anade" onSubmit={e => { e.preventDefault(); pon(t) }}><input ref={ref} value={t} onInput={e => pt(e.target.value)} placeholder={top.length < 3 ? ['Lo más importante de hoy', 'La segunda', 'La tercera'][top.length] : 'Otra tarea para hoy'} aria-label="Nueva tarea" enterkeyhint="done" /><button class="redondo" aria-label="Añadir tarea" disabled={!t.trim()}><Icono n="mas" /></button></form>
    {top.length < 3 && (pend.length > 0 || ideas.length > 0) && <div class="ideas">{pend.map(x => <button onClick={() => datos.cambia(x.id, { f, top: 1, c: Date.now() })}><small>Quedó pendiente</small>{x.t}</button>)}{ideas.slice(0, 4 - pend.length).map(x => <button onClick={() => pon(x.t, x.m)}><small>{x.m ? D.uno(x.m)?.t : 'Foco de la semana'}</small>{x.t}</button>)}</div>}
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
    <div class="fila-b"><button class="enlace" onClick={() => editaHabito()}>Añadir hábito</button>{prox.length > 0 && <button class="enlace" onClick={() => abreHoja({ t: 'Próximos hábitos', c: <div class="formulario"><p class="sub">Empiezan más tarde a propósito: cuesta menos fijar pocos a la vez.</p><ul class="lineas">{prox.map(h => <li><span>{h.t}</span><button class="enlace" onClick={() => { datos.cambia(h.id, { desde: f }); abreHoja(null); aviso('Empieza hoy') }}>Empezar ya</button></li>)}</ul></div> })}>{prox.length} por empezar</button>}</div>
  </Bloque>
}
function Habito({ h, D, f }) {
  const v = valorHabito(D, h, f), ok = hecho(D, h, f), man = D.uno(`marca|${f}|${h.id}`), libre = !obliga(D, h, f) && !ok
  const pulsa = () => { if (man) return marca(h, f, null); if (h.auto === 'video' && !ok) return apunta('video', { fijo: { f } }); if (h.auto === 'contacto' && !ok) return apunta('contacto', { fijo: { f } }); if (h.auto === 'cierre') return baja('cierre'); if (ok) return ve(`#/registro/${h.auto}`); marca(h, f, 1) }
  let der
  if (h.auto === 'sueno' || h.auto === 'movil') der = <button class={'dato' + (ok ? ' ok' : '')} onClick={() => baja('estado')}>{v == null ? 'Apuntar' : `${deNum(v)} h`}{ok && <Icono n="si" t={16} />}</button>
  else if (h.tipo === 'num') der = <div class="suma"><button aria-label={`Restar ${h.paso} ${h.uni} de ${h.t}`} disabled={!v} onClick={() => marca(h, f, Math.max(0, v - h.paso))}><Icono n="menos" t={16} /></button><Anillo p={(v ?? 0) / h.obj} t={46} g={4} c={h.a} et={`${v ?? 0} de ${h.obj} ${h.uni}`}><b>{num(v ?? 0, 1)}</b></Anillo><button aria-label={`Sumar ${h.paso} ${h.uni} a ${h.t}`} onClick={() => marca(h, f, (v ?? 0) + h.paso)}><Icono n="mas" t={16} /></button></div>
  else der = <button class="check" role="checkbox" aria-checked={ok} aria-label={h.t} style={ok ? { background: `var(--${h.a})`, borderColor: `var(--${h.a})` } : {}} onClick={pulsa}>{ok && <Icono n="si" t={18} />}</button>
  return <li class={ok ? 'ok' : ''}><Punto a={h.a} /><button class="texto" onClick={() => h.auto === 'entreno' && !ok ? ve('#/registro/entreno') : verHabito(h, f)}>{h.t}<em>{h.tipo === 'num' && !h.auto ? `Objetivo: ${num(h.obj)} ${h.uni}. ` : ''}{h.auto === 'entreno' && !ok ? 'Abrir la rutina de hoy' : libre ? `Hoy es opcional: ${h.veces} por semana` : h.anc}</em></button>{der}</li>
}
function verHabito(h, f) {
  const C = () => { const D = datos.D, c = constancia(D, h, f), n = veces(D, h, f); return <div class="formulario"><div class="cifras"><div class="cifra"><strong>{c == null ? '—' : Math.round(c * 100) + ' %'}</strong><span>constancia en 28 días</span></div><div class="cifra"><strong>{n}</strong><span>{n === 1 ? 'vez hecho' : 'veces hecho'}</span></div></div>
    <div class="barra"><i style={{ width: Math.min(100, n / 60 * 100) + '%', background: `var(--${h.a})` }} /></div><p class="sub">{n < 60 ? `Alrededor de las 60 repeticiones suele empezar a salir solo. Te quedan ${60 - n}.` : 'Más de 60 repeticiones: ya forma parte de ti.'}</p>{h.anc && <p>{h.anc}.</p>}<div class="acciones"><button class="boton" onClick={() => editaHabito(h)}>Editar hábito</button></div></div> }
  abreHoja({ t: h.t, c: C })
}

function Estado({ D, f, noche }) {
  const c = D.del('chequeo', f)[0] ?? {}, pon = (k, v) => datos.pon({ ...c, id: 'chequeo|' + f, k: 'chequeo', f, [k]: v })
  return <Bloque t="Cómo estoy" id="estado"><div class="tarjeta estado"><div class="lado"><span>Sueño de anoche</span><Paso v={c.sueno} ini={7.5} paso={.5} uni=" h" et="sueño" pon={v => pon('sueno', v)} /></div><Cinco t="Energía" bajo="sin fuerza" alto="a tope" v={c.energia} pon={v => pon('energia', v)} /><Cinco t="Foco" bajo="disperso" alto="muy centrado" v={c.foco} pon={v => pon('foco', v)} /><Cinco t="Ánimo" bajo="bajo" alto="muy bueno" v={c.animo} pon={v => pon('animo', v)} />{(noche || c.movil != null) && <div class="lado"><span>Pantalla hoy<em>Ajustes del móvil, tiempo de uso</em></span><Paso v={c.movil} ini={2.5} paso={.5} uni=" h" et="tiempo de pantalla" pon={v => pon('movil', v)} /></div>}</div></Bloque>
}

function Cierre({ D, f }) {
  const c = D.del('cierre', f)[0] ?? {}, pon = (k, v) => { const n = { ...(D.del('cierre', f)[0] ?? {}), id: 'cierre|' + f, k: 'cierre', f, [k]: v.trim() }; n.bien || n.mal || n.man || n.gra ? datos.pon(n) : D.uno(n.id) && datos.quita(n.id); if (k === 'man') { const id = 'tarea|man|' + f, m = suma(f, 1); v.trim() ? datos.pon({ ...(D.uno(id) ?? {}), id, k: 'tarea', f: m, t: v.trim(), top: 1, c: 0 }) : datos.quita(id) } }
  const q = [['bien', '¿Qué ha salido bien?'], ['mal', '¿Qué ha fallado y por qué?'], ['gra', 'Algo que agradezco'], ['man', 'Lo primero de mañana']]
  return <Bloque t="Cierre del día" id="cierre" d="Dos minutos. Lo primero de mañana pasa solo a tus tres importantes."><div class="tarjeta cierre">{q.map(([k, t]) => <label key={k + f}><span>{t}</span><Texto filas={k === 'man' ? undefined : 2} v={c[k] ?? ''} pon={v => pon(k, v)} /></label>)}</div></Bloque>
}

export function Horario({ D, B, min, f, es }) {
  return <Bloque t="Horario" accion={<button class="enlace" onClick={() => editaBloque({ f })}>Añadir</button>}>{B.length ? <ol class="horario">{B.map(b => { const a = minutos(b.a), z = minutos(b.b) || 1440, ya = es && a <= min && z > min; return <li key={b.id} class={ya ? 'ya' : es && z <= min ? 'pasado' : ''}><button onClick={() => editaBloque(b)}><time>{b.a}</time><i style={{ background: b.z ? `var(--${b.z})` : 'var(--raya)' }} /><span>{b.t}{b.n && <em>{b.n}</em>}</span>{ya && <small>Ahora</small>}</button></li> })}</ol> : <p class="sub">Sin bloques este día. Añade el primero o prepara tu semana tipo.</p>}</Bloque>
}
