// La semana tipo, los bloques sueltos y la revisión del domingo.
import { useState } from 'preact/hooks'
import * as datos from './datos.js'
import { hoy, suma, dow, lunes, semana, diaCorto, diaLargo, nombreDia, minutos, may, L } from './fecha.js'
import { puntos, cumple, activo, estado, lee, ESTADOS, media, num } from './calculo.js'
import { Icono, Ico, Punto, Bloque, col, dura, Titulo, Texto, Elige, EligeAmbito, abreHoja, cierraHoja, aviso, borra, useAncho, ve } from './ui.jsx'
import { editaTarea } from './hoy.jsx'

export const bloquesDe = (D, f) => D.de('bloque').filter(b => b.f ? b.f === f : b.d?.includes(dow(f))).sort((a, b) => a.a < b.a ? -1 : 1)
export function editaBloque(b) {
  const nuevo = !b.id
  const C = () => {
    const [v, pv] = useState({ t: b.t ?? '', a: b.a ?? '16:00', b: b.b ?? '17:00', z: b.z || 'negocios', n: b.n ?? '', rep: !nuevo && !b.f, d: b.d ?? [dow(b.f ?? hoy())], f: b.f ?? hoy() }), [mal, pm] = useState(''), c = (k, x) => { pv(p => ({ ...p, [k]: x })); pm('') }
    const guarda = e => {
      e.preventDefault(); if (!v.t.trim()) return pm('Ponle un nombre'); if (minutos(v.b) <= minutos(v.a) && v.b !== '00:00') return pm('La hora de acabar tiene que ser posterior'); if (v.rep && !v.d.length) return pm('Elige al menos un día'); if (!v.rep && !v.f) return pm('Elige la fecha')
      datos.pon({ ...(nuevo ? {} : { id: b.id }), k: 'bloque', t: v.t.trim(), a: v.a, b: v.b, z: v.z, ...(v.n.trim() ? { n: v.n.trim() } : {}), ...(v.rep ? { d: [...v.d].sort() } : { f: v.f }) }); cierraHoja(); aviso(nuevo ? 'Añadido al horario' : 'Horario guardado')
    }
    return <form class="formulario" onSubmit={guarda}><div class="campo"><label for="b-t">¿Qué haces?</label><input id="b-t" value={v.t} onInput={e => c('t', e.target.value)} autofocus={nuevo} /></div>
      <div class="par"><div class="campo"><label for="b-a">Desde</label><input id="b-a" type="time" value={v.a} onInput={e => c('a', e.target.value)} /></div><div class="campo"><label for="b-b">Hasta</label><input id="b-b" type="time" value={v.b} onInput={e => c('b', e.target.value)} /></div></div>
      <Elige v={v.rep} pon={x => c('rep', x)} et="Repetición" op={[[false, 'Solo un día'], [true, 'Cada semana']]} />
      {v.rep ? <div class="dias" role="group" aria-label="Días">{[1, 2, 3, 4, 5, 6, 7].map(d => <button type="button" aria-pressed={v.d.includes(d)} aria-label={'Día ' + L[d]} class={v.d.includes(d) ? 'on' : ''} onClick={() => c('d', v.d.includes(d) ? v.d.filter(x => x !== d) : [...v.d, d])}>{L[d]}</button>)}</div> : <div class="campo"><label for="b-f">Fecha</label><input id="b-f" type="date" value={v.f} onInput={e => c('f', e.target.value)} /></div>}
      <div class="campo"><label>Ámbito</label><EligeAmbito v={v.z} pon={x => c('z', x)} /></div><div class="campo"><label for="b-n">Nota (opcional)</label><input id="b-n" value={v.n} onInput={e => c('n', e.target.value)} /></div>
      {mal && <p class="error" role="alert">{mal}</p>}<div class="acciones">{!nuevo && <button type="button" class="boton peligro" onClick={() => borra(b.id, 'Bloque borrado')}>Borrar</button>}<button class="boton lleno">{nuevo ? 'Añadir' : 'Guardar cambios'}</button></div></form>
  }
  abreHoja({ t: nuevo ? 'Añadir al horario' : 'Editar bloque', c: C })
}

export function Semana({ D, f }) {
  const [l, pl] = useState(lunes(f)), [d, pd] = useState(f), ancho = useAncho('(min-width:900px)'), S = semana(l), dia = S.includes(d) ? d : S[0], va = n => { const x = suma(l, 7 * n); pl(x); pd(semana(x).includes(f) ? f : x) }
  const foco = D.uno('revision|' + suma(l, -7))?.foco?.filter(Boolean) ?? [], H = D.de('habito').filter(h => activo(h, S[6])).sort((a, b) => a.o - b.o)
  return <div class="pagina"><Titulo t="Semana" s={`${diaCorto(S[0])} al ${diaCorto(S[6])}`} accion={<div class="flechas"><button class="redondo" onClick={() => va(-1)} aria-label="Semana anterior"><Icono n="izq" /></button>{!S.includes(f) && <button class="boton" onClick={() => { pl(lunes(f)); pd(f) }}>Hoy</button>}<button class="redondo" onClick={() => va(1)} aria-label="Semana siguiente"><Icono n="der" /></button></div>} />
    {ancho ? <Rejilla D={D} S={S} f={f} /> : <><div class="dias7">{S.map(x => <button class={(x === dia ? 'on ' : '') + (x === f ? 'hoy' : '')} aria-label={nombreDia(x)} onClick={() => pd(x)}><small>{L[dow(x)]}</small>{+x.slice(8)}</button>)}</div><Dia D={D} f={dia} /></>}
    <div class="rejilla2"><Bloque t="Las tres de la semana">{foco.length ? <ol class="focos">{foco.map(x => <li>{x}</li>)}</ol> : <p class="sub">Se eligen en la revisión del domingo y te aparecen cada mañana.</p>}<a class="boton" href={'#/revision/' + (dow(f) === 1 ? suma(lunes(f), -7) : lunes(f))}>Hacer la revisión</a></Bloque>
      <Bloque t="Cómo va la semana"><ul class="lineas">{H.map(h => { const c = cumple(D, h, S[0], S[6] < f ? S[6] : f, f), t = h.dias ? S.filter(x => h.dias.includes(dow(x)) && x >= h.desde).length : h.veces; const ok = l > f ? 0 : c.ok; return <li><span>{h.t}</span><div class="puntitos" style={col(h.a)} role="img" aria-label={`${ok} de ${t}`}>{Array.from({ length: t }, (_, i) => <i class={i < ok ? 'on' : ''} />)}</div></li> })}</ul></Bloque></div>
  </div>
}
function Dia({ D, f }) {
  const B = bloquesDe(D, f), T = D.del('tarea', f), E = D.del('examen', f)
  return <Bloque t={may(diaLargo(f))} accion={<button class="enlace" onClick={() => editaBloque({ f })}>Añadir</button>}>
    {E.map(e => <a class="consejo" style={col('estudios')} href="#/registro/examen"><Ico n="examen" /><div><strong>{e.t}</strong></div></a>)}
    {B.length ? <ol class="horario">{B.map(b => <li key={b.id}><button style={col(b.z)} onClick={() => editaBloque(b)}><time>{b.a}</time><span><strong>{b.t}</strong>{b.n && <em>{b.n}</em>}</span><small>{dura((minutos(b.b) || 1440) - minutos(b.a))}</small></button></li>)}</ol> : <p class="sub">Día libre. Descansar también cuenta.</p>}
    {T.length > 0 && <><h3>Tareas</h3><ul class="lineas">{T.map(t => <li><button class="enlace" onClick={() => editaTarea(t)}>{t.t}</button>{t.ok && <Icono n="si" t={16} />}</li>)}</ul></>}</Bloque>
}
function Rejilla({ D, S, f }) {
  const H0 = 7, H1 = 24, px = 44, y = m => (m / 60 - H0) * px
  return <div class="semanal tarjeta"><div class="horas" style={{ height: (H1 - H0) * px + 'px' }}>{Array.from({ length: H1 - H0 }, (_, i) => <span style={{ top: i * px + 'px' }}>{H0 + i}:00</span>)}</div>
    {S.map(x => <div class={'col' + (x === f ? ' hoy' : '')}><header><span>{L[dow(x)]}</span><strong>{+x.slice(8)}</strong></header><div style={{ height: (H1 - H0) * px + 'px' }}>{bloquesDe(D, x).map(b => { const a = Math.max(H0 * 60, minutos(b.a)), z = minutos(b.b) || 1440, h = y(z) - y(a) - 2; return <button style={{ top: y(a) + 'px', height: Math.max(18, h) + 'px', ...(b.z ? col(b.z) : { '--c': 'var(--raya)', '--ct': 'var(--tinta)' }) }} class={h < 30 ? 'baja' : ''} title={`${b.t}, de ${b.a} a ${b.b}`} onClick={() => editaBloque(b)}><strong>{b.t}</strong>{h >= 58 && <small>{b.a} a {b.b}</small>}</button> })}</div></div>)}</div>
}

export function Revision({ D, l, f }) {
  l ||= lunes(f)
  const id = 'revision|' + l, S = semana(l), r = D.uno(id) ?? {}, pon = (k, v) => datos.pon({ ...(datos.uno(id) ?? {}), id, k: 'revision', f: l, [k]: v }), fin = S[6] < f ? S[6] : f
  const dias = S.filter(x => x <= fin), p = dias.map(x => puntos(D, x).total), H = D.de('habito').filter(h => activo(h, fin)).map(h => ({ h, c: cumple(D, h, S[0], fin, f) })).filter(x => x.c.de), flojos = H.filter(x => x.c.ok / x.c.de < .6), fuertes = H.filter(x => x.c.ok / x.c.de >= .85)
  const atras = D.de('meta').map(m => ({ m, s: estado(D, m, fin) })).filter(x => ['atras', 'justo'].includes(x.s.est)), sueno = media(dias.flatMap(x => D.del('chequeo', x)).map(c => c.sueno).filter(x => x != null)), foco = r.foco ?? ['', '', '']
  return <div class="pagina estrecha"><Titulo t="Revisión de la semana" s={`${diaCorto(S[0])} al ${diaCorto(S[6])}`} atras />
    <div class="tarjeta"><div class="cifras"><div class="cifra"><strong>{Math.round(media(p) ?? 0)}</strong><span>puntos de media</span></div><div class="cifra"><strong>{D.de('entreno').filter(e => S.includes(e.f)).length}</strong><span>entrenos</span></div><div class="cifra"><strong>{D.de('video').filter(e => S.includes(e.f)).length}</strong><span>vídeos</span></div><div class="cifra"><strong>{sueno == null ? '—' : num(sueno, 1) + ' h'}</strong><span>sueño medio</span></div></div></div>
    {(fuertes.length > 0 || flojos.length > 0) && <Bloque t="Lo que dicen los números">{fuertes.length > 0 && <><h3>Lo que aguanta</h3><ul class="lineas">{fuertes.map(x => <li><span><Punto a={x.h.a} />{x.h.t}</span><strong>{x.c.ok} de {x.c.de}</strong></li>)}</ul></>}{flojos.length > 0 && <><h3>Lo que se cae</h3><ul class="lineas">{flojos.map(x => <li><span><Punto a={x.h.a} />{x.h.t}</span><strong>{x.c.ok} de {x.c.de}</strong></li>)}</ul></>}</Bloque>}
    {atras.length > 0 && <Bloque t="Metas que piden atención"><ul class="registros">{atras.map(({ m, s }) => <li><button onClick={() => ve('#/meta/' + m.id)}><span><strong>{m.t}</strong><em>{lee(D, m, fin, s).t}</em></span><Estado s={s.est} /></button></li>)}</ul></Bloque>}
    <Bloque t="Tus respuestas"><div class="tarjeta cierre"><label><span>¿Qué ha funcionado y quiero repetir?</span><Texto filas={2} v={r.bien ?? ''} pon={v => pon('bien', v)} /></label><label><span>¿Qué ha fallado? El motivo real, no la excusa</span><Texto filas={2} v={r.mal ?? ''} pon={v => pon('mal', v)} /></label><label><span>Una sola cosa que cambio la semana que viene</span><Texto filas={2} v={r.cambio ?? ''} pon={v => pon('cambio', v)} /></label></div></Bloque>
    <Bloque t="Las tres de la semana que viene" d="Te aparecerán cada mañana al elegir lo importante del día."><div class="tarjeta cierre">{[0, 1, 2].map(i => <label><span>{['Primera', 'Segunda', 'Tercera'][i]}</span><Texto v={foco[i] ?? ''} pon={v => { const x = [...(datos.uno(id)?.foco ?? ['', '', ''])]; x[i] = v.trim(); pon('foco', x) }} /></label>)}</div></Bloque>
    <button class="boton lleno ancho" onClick={() => { if (!datos.uno(id)) pon('hecha', 1); aviso('Revisión guardada'); ve('#/semana') }}>Terminar revisión</button></div>
}
export const Estado = ({ s }) => <span class={'estado-m ' + s}>{s === 'bien' || s === 'hecha' ? <Icono n="si" t={14} /> : s === 'atras' ? <Icono n="x" t={13} /> : s === 'justo' ? <Icono n="menos" t={14} /> : null}{ESTADOS[s]}</span>
