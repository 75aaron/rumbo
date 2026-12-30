// Todo lo que se apunta: cada tipo de registro describe sus campos, cómo se ve en la lista y qué resumen lleva arriba.
import { useState, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { D } from './datos.js'
import { hoy, suma, dif, dow, mes, mesLargo, mesCorto, diaCorto, diaLargo, may, L, DIAS } from './fecha.js'
import { num, cifra, estado, parteEsperada, ritmoPeso, trading, ultima, sugiere, marcas, media, INI } from './calculo.js'
import { Icono, abreHoja, cierraHoja, aviso, borra, aNum, deNum, Elige, Paso, Titulo, Bloque, Vacio, ve, toque, useAncho } from './ui.jsx'
import { Linea, Barras, Anillo } from './graficos.jsx'

const eur = v => num(v, v % 1 ? 2 : 0) + ' €', R = v => (v > 0 ? '+' : '') + num(v, 2) + ' R'
/* campo: [clave, nombre, tipo, extra] · tipos: num, texto, largo, si, elige, fecha · ob: obligatorio */
export const REG = {
  peso: { t: 'Peso', uno: 'peso', a: 'cuerpo', c: [['v', 'Peso', 'num', { uni: 'kg', ob: 1 }], ['cin', 'Cintura (opcional)', 'num', { uni: 'cm' }]], fila: r => [num(r.v, 1) + ' kg', r.cin ? `cintura ${num(r.cin, 1)} cm` : ''], dia: 1, nota: 'En ayunas y siempre igual. Lo que importa es la media de la semana, no el número de un día.' },
  entreno: { t: 'Entrenos', uno: 'entreno', a: 'cuerpo' },
  ingreso: { t: 'Ingresos', uno: 'ingreso', a: 'dinero', c: [['v', 'Cantidad cobrada', 'num', { uni: '€', ob: 1 }], ['t', '¿De dónde viene?', 'texto', { lista: 'ingreso', ob: 1 }]], fila: r => [eur(r.v), r.t] },
  ahorro: { t: 'Ahorro', uno: 'movimiento de ahorro', a: 'dinero', c: [['s', '', 'elige', { op: [[1, 'He guardado'], [-1, 'He sacado']], ini: 1 }], ['v', 'Cantidad', 'num', { uni: '€', ob: 1, abs: 1 }], ['t', 'Nota', 'texto', {}]], fila: r => [(r.v > 0 ? '+' : '') + eur(r.v), r.t || (r.v > 0 ? 'Guardado' : 'Sacado')], nota: 'La primera vez, apunta lo que ya tienes ahorrado.' },
  inversion: { t: 'Inversiones', uno: 'inversión', a: 'dinero', c: [['t', '¿En qué?', 'texto', { ob: 1, ej: 'Nombre del fondo, ETF o empresa' }], ['v', 'Cantidad', 'num', { uni: '€', ob: 1 }], ['tesis', '¿Por qué? En dos frases', 'largo', { ob: 1 }], ['fallo', '¿Qué tendría que pasar para reconocer que me equivoco?', 'largo', { ob: 1 }], ['ahora', 'Valor actual (para repasar)', 'num', { uni: '€' }], ['ind', 'Lo que habría hecho un índice mundial', 'num', { uni: '%' }]], fila: r => [eur(r.v), r.t + (r.ahora != null ? ` · ${r.ahora >= r.v ? '+' : ''}${num((r.ahora / r.v - 1) * 100, 1)} %${r.ind != null ? ` (índice ${num(r.ind, 1)} %)` : ''}` : '')], nota: 'Sin tesis escrita no cuenta para tu meta. La app solo registra: no recomienda en qué invertir.' },
  operacion: { t: 'Trading', uno: 'operación', a: 'dinero', c: [['t', 'Activo', 'texto', { lista: 'operacion', ob: 1 }], ['dir', '', 'elige', { op: [['c', 'Compra'], ['v', 'Venta']], ini: 'c' }], ['v', 'Resultado en R (1 R es lo que arriesgabas)', 'num', { uni: 'R', ob: 1, signo: 1 }], ['riesgo', 'Riesgo de la cuenta', 'num', { uni: '%' }], ['plan', '¿Estaba en mi plan?', 'si', { ini: true }], ['nota', '¿Qué aprendo?', 'largo', {}]], fila: r => [R(r.v), `${r.t} · ${r.dir === 'v' ? 'venta' : 'compra'}${r.plan ? '' : ' · fuera de plan'}`] },
  video: { t: 'Vídeos', uno: 'vídeo', a: 'negocios', c: [['t', '¿De qué va?', 'texto', { ob: 1 }], ['red', '', 'elige', { op: [['ig', 'Instagram'], ['tt', 'TikTok'], ['yt', 'YouTube'], ['li', 'LinkedIn']], ini: 'ig' }], ['gancho', 'Gancho de los 2 primeros segundos', 'texto', {}], ['vis', 'Visitas a las 48 horas', 'num', { d: 0 }]], fila: r => [r.vis != null ? num(r.vis) : 'Sin visitas', r.t, r.vis == null], nota: 'Publica ahora y vuelve a los dos días para apuntar las visitas.' },
  libro: { t: 'Libros', uno: 'libro', a: 'estudios', c: [['t', 'Título', 'texto', { ob: 1 }], ['idea', 'La idea que me llevo', 'largo', {}]], fila: r => [r.t, r.idea ?? ''], fecha: 'Terminado el' },
  asignatura: { t: 'Asignaturas', uno: 'asignatura', a: 'estudios', sinFecha: 1, c: [['t', 'Asignatura', 'texto', { ob: 1 }], ['nota', 'Nota', 'num', {}], ['ok', 'Aprobada', 'si', {}]], fila: r => [r.t, r.ok ? 'Aprobada' + (r.nota != null ? ` · ${num(r.nota, 1)}` : '') : r.nota != null ? `Va por ${num(r.nota, 1)}` : 'En curso'] },
  examen: { t: 'Exámenes y entregas', uno: 'examen o entrega', a: 'estudios', c: [['t', '¿Qué es?', 'texto', { ob: 1, ej: 'Examen de Finanzas' }], ['hecho', 'Hecho', 'si', {}], ['nota', 'Nota', 'num', {}]], fila: r => [r.t, r.hecho ? 'Hecho' + (r.nota != null ? ` · ${num(r.nota, 1)}` : '') : (n => n < 0 ? 'Fecha pasada' : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `Faltan ${n} días`)(dif(hoy(), r.f))], futuro: 1, fecha: 'Fecha' },
  contacto: { t: 'Los míos', uno: 'momento', a: 'relaciones', c: [['t', '¿Con quién?', 'texto', { ob: 1, lista: 'contacto' }], ['nota', '¿Qué hicisteis o de qué hablasteis?', 'texto', {}]], fila: r => [r.t, r.nota ?? ''] },
  valor: { t: 'Cifra', uno: 'cifra', a: 'negocios', c: [['v', 'Cifra', 'num', { ob: 1 }]], fila: r => [num(r.v, 2), ''] },
}
export const deRapido = ['peso', 'entreno', 'video', 'operacion', 'ingreso', 'ahorro', 'inversion', 'contacto', 'libro', 'examen']

function Formulario({ k, r, fijo = {}, alGuardar }) {
  const T = REG[k], ini = Object.fromEntries((T.c ?? []).map(([c, , tipo, x]) => [c, r ? tipo === 'num' ? deNum(x.abs ? Math.abs(r[c]) : r[c]) : c === 's' ? r.v < 0 ? -1 : 1 : r[c] ?? (tipo === 'si' ? false : '') : x.ini ?? (tipo === 'si' ? false : '')]))
  const [v, pv] = useState({ ...ini, f: r?.f ?? fijo.f ?? hoy() }), [mal, pm] = useState(null), pon = (c, x) => { pv(p => ({ ...p, [c]: x })); pm(null) }
  const guarda = e => {
    e.preventDefault(); const o = { ...(r ?? {}), ...fijo, k }; if (!T.sinFecha) o.f = v.f || hoy()
    for (const [c, n, tipo, x] of T.c) { if (c === 's') continue; let y = v[c]; if (tipo === 'num') { const t = String(y ?? '').trim(); y = t ? aNum(t) : null; if (t && y == null) return pm([c, 'Escribe solo el número']) } else if (typeof y === 'string') y = y.trim(); if (x.ob && (y === '' || y == null)) return pm([c, 'Falta esto']); if (y === '' || y == null) delete o[c]; else o[c] = c === 'v' && x.abs ? Math.abs(y) * v.s : y }
    if (T.dia && !r) { const ya = D.del(k, o.f)[0]; if (ya) o.id = ya.id }
    const g = datos.pon(o); toque(); cierraHoja(); aviso(r ? 'Cambios guardados' : 'Apuntado', r ? undefined : ['Deshacer', () => datos.quita(g.id)]); alGuardar?.(g)
  }
  const lista = q => [...new Set(D.de(q).map(x => x.t))].filter(Boolean).slice(-12)
  return <form class="formulario" onSubmit={guarda} noValidate>
    {T.c.map(([c, n, tipo, x], i) => { const e = mal?.[0] === c, id = `f-${c}`; return <div class={'campo' + (e ? ' mal' : '')} key={c}>
      {n && tipo !== 'si' && <label for={id}>{n}</label>}
      {tipo === 'elige' ? <Elige v={v[c]} pon={y => pon(c, y)} op={x.op} et={n || 'Tipo'} /> : tipo === 'si' ? <label class="interruptor"><span>{n}</span><input type="checkbox" checked={!!v[c]} onChange={y => pon(c, y.target.checked)} /><i /></label>
        : tipo === 'largo' ? <textarea id={id} rows={2} value={v[c]} onInput={y => pon(c, y.target.value)} /> : <div class="con-uni"><input id={id} value={v[c]} inputMode={tipo === 'num' && !x.signo ? 'decimal' : undefined} autocomplete="off" placeholder={x.ej} list={x.lista ? 'l-' + c : undefined} autofocus={i === 0 && !r} onInput={y => pon(c, y.target.value)} />{x.uni && <span>{x.uni}</span>}{x.lista && <datalist id={'l-' + c}>{lista(x.lista).map(o => <option value={o} />)}</datalist>}</div>}
      {e && <p class="error" role="alert">{mal[1]}</p>}</div> })}
    {!T.sinFecha && <div class="campo"><label for="f-f">{T.fecha ?? 'Día'}</label><input id="f-f" type="date" value={v.f} max={T.futuro ? undefined : hoy()} onInput={e => pon('f', e.target.value)} /></div>}
    {T.nota && <p class="sub">{T.nota}</p>}
    <div class="acciones">{r && <button type="button" class="boton peligro" onClick={() => borra(r.id)}>Borrar</button>}<button class="boton lleno">{r ? 'Guardar cambios' : 'Apuntar'}</button></div>
  </form>
}
export function apunta(k, o = {}) { if (k === 'entreno') return ve('#/registro/entreno'); abreHoja({ t: o.r ? `Editar ${REG[k].uno}` : o.t ?? `Apuntar ${REG[k].uno}`, c: () => <Formulario k={k} {...o} /> }) }

const Cifra = ({ g, t, c }) => <div class={'cifra ' + (c ?? '')}><strong>{g}</strong><span>{t}</span></div>
export const orden = (k, D) => [...D.de(k)].sort((a, b) => (a.f ?? '') < (b.f ?? '') ? 1 : (a.f ?? '') > (b.f ?? '') ? -1 : b.u - a.u)
const meses = (D, k, f, n = 6) => { const r = []; let m = mes(f); for (let i = 0; i < n; i++) { r.unshift(m); m = mes(suma(m + '-01', -1)) } return r.map(x => ({ t: mesCorto(x + '-01'), l: may(mesLargo(x + '-01')), v: D.de(k).filter(y => mes(y.f) === x).reduce((s, y) => s + y.v, 0), ahora: x === mes(f) })) }

function Resumen({ k, D, f }) {
  const m = D.de('meta').find(x => x.src === k), r = [...D.de(k)].sort((a, b) => a.f < b.f ? -1 : 1), e = m && estado(D, m, f)
  if (k === 'peso') { if (!r.length) return null; const v = ritmoPeso(D, f), pl = m && (x => (m.ini + (m.fin - m.ini) * parteEsperada(m, x)))
    return <><div class="cifras"><Cifra g={num(m ? e.v : r.at(-1).v, 1) + ' kg'} t="media de 7 días" /><Cifra g={v == null ? '—' : (v > 0 ? '+' : '') + num(v, 2) + ' kg'} t="por semana" />{m && <Cifra g={num(m.fin, 1) + ' kg'} t="objetivo" />}</div>{r.length > 0 && <Linea d={r.map(x => ({ f: x.f, v: x.v }))} c="cuerpo" uni="kg" et="Peso" meta={pl} hasta={f > suma(r[0].f, 27) ? f : suma(r[0].f, 27)} />}</> }
  if (k === 'ingreso') { const d = meses(D, k, f), por = {}; r.filter(x => mes(x.f) === mes(f)).forEach(x => por[x.t] = (por[x.t] ?? 0) + x.v); return <><div class="cifras"><Cifra g={eur(d.at(-1).v)} t={'en ' + mesLargo(f)} />{m && <Cifra g={eur(Math.round(e.T))} t="objetivo del trimestre" />}</div><Barras d={d} c="dinero" uni="€" et="Ingresos" />{Object.keys(por).length > 1 && <ul class="lineas">{Object.entries(por).sort((a, b) => b[1] - a[1]).map(([t, v]) => <li><span>{t}</span><strong>{eur(v)}</strong></li>)}</ul>}</> }
  if (k === 'ahorro') { let s = 0; const d = r.map(x => ({ f: x.f, v: s += x.v })), fin = m ? Math.max(0, m.fin - s) : 0, mm = Math.max(1, 12 - +f.slice(5, 7) + (f < INI ? 12 : 1)); return <><div class="cifras"><Cifra g={eur(s)} t="guardado" />{m && fin > 0 && <Cifra g={eur(Math.ceil(fin / Math.min(12, mm)))} t="al mes para llegar" />}</div>{d.length > 1 && <Linea d={d} c="dinero" uni="€" dec={0} et="Ahorro" cero meta={m && (x => m.fin * parteEsperada(m, x))} />}</> }
  if (k === 'inversion') { const c = r.reduce((s, x) => s + x.v, 0), a = r.filter(x => x.ahora != null), p = a.reduce((s, x) => s + x.v, 0); return <div class="cifras"><Cifra g={eur(c)} t="aportado" />{p > 0 && <Cifra g={(a.reduce((s, x) => s + x.ahora, 0) >= p ? '+' : '') + num((a.reduce((s, x) => s + x.ahora, 0) / p - 1) * 100, 1) + ' %'} t="desde que compré" />}{m && <Cifra g={`${e.v} de ${m.fin}`} t="meses con tesis" />}</div> }
  if (k === 'operacion') { const t = trading(r); if (!t.n) return null; const listo = t.n >= 100 && t.media > 0 && t.plan >= .9
    return <><div class="cifras"><Cifra g={R(t.total)} t={`en ${t.n} operaciones`} /><Cifra g={R(t.media)} t="media por operación" /><Cifra g={num(t.gana * 100) + ' %'} t="ganadoras" /><Cifra g={num(t.plan * 100) + ' %'} t="según mi plan" /><Cifra g={'−' + num(t.cae, 1) + ' R'} t="peor caída" /></div>
      {t.n > 1 && <Curva c={t.curva} l={t.lista} />}
      <div class={'llave' + (listo ? ' lista' : '')}><strong>{listo ? 'Tus datos aguantan una prueba de fondeo' : 'Antes de pagar una prueba de fondeo'}</strong><ul>{[[t.n >= 100, `100 operaciones apuntadas (llevas ${t.n})`], [t.media > 0 && t.n >= 20, 'Media por operación positiva'], [t.plan >= .9, '90 % según mi plan']].map(([o, x]) => <li class={o ? 'ok' : ''}><Icono n={o ? 'si' : 'menos'} t={16} />{x}</li>)}</ul></div></> }
  if (k === 'video') { const c = r.filter(x => x.vis != null), z = c.slice(-10); if (!r.length) return null; const min = m?.fin ?? 5000, me = [...z.map(x => x.vis)].sort((a, b) => a - b), top = [...c].sort((a, b) => b.vis - a.vis).filter(x => x.gancho).slice(0, 3)
    return <><div class="cifras"><Cifra g={num(r.filter(x => x.f > suma(f, -7)).length)} t="en 7 días" />{z.length > 0 && <><Cifra g={num(me[Math.floor(me.length / 2)])} t="visitas, vídeo típico" /><Cifra g={`${z.filter(x => x.vis >= min).length} de ${z.length}`} t={`pasan de ${num(min)}`} /></>}</div>{z.length > 1 && <Barras d={z.map(x => ({ t: diaCorto(x.f).split(' ')[0], l: x.t, v: x.vis, r: min }))} c="negocios" et="Visitas" />}{top.length > 0 && <><h3>Mis mejores ganchos</h3><ul class="lineas">{top.map(x => <li><span>«{x.gancho}»</span><strong>{num(x.vis)}</strong></li>)}</ul></>}</> }
  if (k === 'libro' || k === 'contacto') return m ? <div class="cifras"><Cifra g={`${e.v} de ${m.fin}`} t={m.d.toLowerCase()} /></div> : null
  if (k === 'asignatura') { const n = r.filter(x => x.nota != null).map(x => x.nota); return r.length ? <div class="cifras"><Cifra g={`${r.filter(x => x.ok).length} de ${r.length}`} t="aprobadas" />{n.length > 0 && <Cifra g={num(media(n), 2)} t="nota media" />}</div> : null }
  return null
}
function Curva({ c, l }) { const d = c.map((v, i) => ({ t: String(i + 1), v })); const W = 320, H = 110, lo = Math.min(0, ...c), hi = Math.max(0, ...c), X = i => 4 + (W - 8) * (i + 1) / c.length, Y = v => H - 8 - (H - 16) * (v - lo) / (hi - lo || 1); return <figure class="grafico"><svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Resultado acumulado: ${R(c.at(-1))}`}><line x1="0" x2={W} y1={Y(0)} y2={Y(0)} class="reja" /><path d={`M4 ${Y(0)}` + d.map((x, i) => `L${X(i).toFixed(1)} ${Y(x.v).toFixed(1)}`).join('')} fill="none" stroke="var(--dinero)" stroke-width="2" stroke-linejoin="round" /><circle cx={X(c.length - 1)} cy={Y(c.at(-1))} r="4.5" fill="var(--dinero)" stroke="var(--tarjeta)" stroke-width="2" /></svg><figcaption>Resultado acumulado en R, operación a operación</figcaption></figure> }

export function Registro({ k, D, f }) {
  if (k === 'entreno') return <Entreno D={D} f={f} />
  const T = REG[k]; if (!T || k === 'valor') return <Vacio t="Ese registro no existe" x="Vuelve a Progreso y elige otro." />
  const l = k === 'examen' ? [...D.de(k)].sort((a, b) => !!a.hecho - !!b.hecho || (a.f < b.f ? -1 : 1)) : orden(k, D), boton = <button class="boton lleno" onClick={() => apunta(k)}><Icono n="mas" t={18} />Apuntar</button>
  return <div class="pagina estrecha"><Titulo t={T.t} atras accion={l.length > 0 && boton} />
    {l.length === 0 ? <Vacio t={`Todavía no hay ${T.sinFecha ? 'asignaturas' : 'nada apuntado'}`} x={T.nota ?? 'En cuanto apuntes lo primero, aquí verás cómo evoluciona.'} accion={boton} /> : <><div class="tarjeta"><Resumen k={k} D={D} f={f} /></div>
      <ul class="registros">{l.slice(0, 120).map(r => { const [g, t, flojo] = T.fila(r); return <li key={r.id}><button onClick={() => apunta(k, { r })}><span class={flojo ? 'flojo' : ''}><strong>{g}</strong>{t && <em>{t}</em>}</span>{!T.sinFecha && <time>{diaCorto(r.f)}</time>}</button></li> })}</ul></>}
  </div>
}

// ——— Gimnasio ———
const RD = r => r ? `${r[0]}–${r[1]}` : ''
function Entreno({ D, f }) {
  const ruts = [...D.de('rutina')].sort((a, b) => a.o - b.o), hoyE = D.uno('entreno|' + f), ult = orden('entreno', D).find(e => e.f < f), toca = ruts.find(r => r.dia === dow(f)) ?? ruts[(ruts.findIndex(r => r.id === ult?.rut) + 1) % (ruts.length || 1)]
  const [sel, ps] = useState(null), rut = ruts.find(r => r.id === (sel ?? hoyE?.rut)) ?? toca, l = orden('entreno', D).filter(e => e.f !== f)
  const crea = () => { const r = datos.pon({ k: 'rutina', id: datos.nuevoId('rut'), t: 'Rutina nueva', dia: 0, ej: [], o: ruts.length }); ps(r.id); edita(r) }
  if (!rut) return <div class="pagina estrecha"><Titulo t="Entrenos" atras /><Vacio t="Sin rutinas" x="Crea la primera y añade sus ejercicios." accion={<button class="boton lleno" onClick={crea}>Crear rutina</button>} /></div>
  const s = hoyE?.rut === rut.id ? hoyE.s ?? {} : {}, hechas = rut.ej.reduce((n, e) => n + (s[e.n]?.length ?? 0), 0), total = rut.ej.reduce((n, e) => n + e.s, 0)
  const pon = (n, series) => { const base = hoyE?.rut === rut.id ? hoyE : { id: 'entreno|' + f, k: 'entreno', f, rut: rut.id, t: rut.t }; const x = { ...(base.s ?? {}), [n]: series }; if (!series.length) delete x[n]; Object.keys(x).length ? datos.pon({ ...base, s: x }) : hoyE && datos.quita(hoyE.id) }
  return <div class="pagina estrecha"><Titulo t={rut.t} s={hoyE ? `${hechas} de ${total} series` : rut.dia === dow(f) ? 'Toca hoy' : rut.dia ? 'Prevista para el ' + DIAS[rut.dia] : ''} atras accion={<button class="redondo" onClick={() => edita(rut)} aria-label="Editar rutina"><Icono n="edita" /></button>} />
    <div class="pestanas">{ruts.map(r => <button class={r.id === rut.id ? 'on' : ''} onClick={() => ps(r.id)}>{r.t}</button>)}<button onClick={crea} aria-label="Crear rutina"><Icono n="mas" t={16} /></button></div>
    {rut.ej.length === 0 && <Vacio t="Esta rutina está vacía" x="Añade los ejercicios que haces." accion={<button class="boton lleno" onClick={() => edita(rut)}>Añadir ejercicios</button>} />}
    {rut.ej.map(e => <Ejercicio key={rut.id + e.n} e={e} D={D} f={f} series={s[e.n] ?? []} pon={x => pon(e.n, x)} />)}
    {rut.ej.length > 0 && <button class="boton lleno ancho" disabled={!hechas} onClick={() => { aviso('Entreno guardado'); ve('#/hoy') }}>{hechas ? 'Terminar entreno' : 'Marca tu primera serie'}</button>}
    {l.length > 0 && <Bloque t="Anteriores"><ul class="registros">{l.slice(0, 40).map(e => <li key={e.id}><button onClick={() => abreHoja({ t: `${e.t} · ${diaCorto(e.f)}`, c: <div class="formulario"><ul class="lineas">{Object.entries(e.s ?? {}).map(([n, x]) => <li><span>{n}</span><strong>{x.map(([k, r]) => k ? `${deNum(k)}×${r}` : r).join(' · ')}</strong></li>)}</ul><div class="acciones"><button class="boton peligro" onClick={() => borra(e.id)}>Borrar entreno</button></div></div> })}><span><strong>{e.t}</strong><em>{Object.values(e.s ?? {}).flat().length} series</em></span><time>{diaCorto(e.f)}</time></button></li>)}</ul></Bloque>}
  </div>
}
function Ejercicio({ e, D, f, series, pon }) {
  const sg = sugiere(D, e, f), u = ultima(D, e.n, f), h = marcas(D, e.n), [kg, pk] = useState(deNum(series.at(-1)?.[0] ?? sg?.kg ?? '')), [rep, pr] = useState(String(sg?.rep ?? e.r[0])), lleno = series.length >= e.s
  const mete = () => { const r = Math.round(aNum(rep) ?? 0), k = aNum(kg) ?? 0; if (r < 1) return aviso('Pon las repeticiones'); toque(); pon([...series, [k, r]]) }
  return <section class={'ejercicio' + (lleno ? ' lleno' : '')}><header><h3>{e.n}</h3><span>{e.s} × {RD(e.r)}</span></header>
    <p class="sub">{u ? <>Última vez: {u.s[e.n].map(([k, r]) => k ? `${deNum(k)}×${r}` : r).join(' · ')}. <strong>{sg.sube ? 'Hoy sube a ' : 'Hoy busca '}{sg.kg ? `${deNum(sg.kg)} kg × ${sg.rep}` : `${sg.rep} repeticiones`}</strong></> : 'Primera vez: elige un peso con el que te sobren 2 repeticiones.'}</p>
    {series.length > 0 && <div class="series">{series.map(([k, r], i) => <button onClick={() => { pon(series.filter((_, j) => j !== i)); pk(deNum(k)); pr(String(r)) }} aria-label={`Quitar serie ${i + 1}: ${k} kg por ${r}`}>{k ? `${deNum(k)} × ${r}` : r}</button>)}</div>}
    <div class="serie"><label><input inputMode="decimal" value={kg} onInput={x => pk(x.target.value)} onFocus={x => x.target.select()} aria-label={`Kilos en ${e.n}`} placeholder="0" /><span>kg</span></label><label><input inputMode="numeric" value={rep} onInput={x => pr(x.target.value)} onFocus={x => x.target.select()} aria-label={`Repeticiones en ${e.n}`} /><span>rep.</span></label><button class="boton lleno" onClick={mete}><Icono n="si" t={18} />Serie {series.length + 1}</button></div>
    {h.length > 2 && <details class="tabla"><summary>Ver evolución</summary><Linea d={h} c="cuerpo" uni="kg" et="Fuerza máxima estimada" tabla={false} alto={150} /></details>}
  </section>
}
function edita(r) {
  const C = () => { const [t, pt] = useState(r.t), [dia, pd] = useState(r.dia), [ej, pe] = useState(r.ej.map(e => ({ n: e.n, s: String(e.s), a: String(e.r[0]), b: String(e.r[1]) }))), c = (i, k, v) => pe(ej.map((e, j) => j === i ? { ...e, [k]: v } : e))
    const guarda = e => { e.preventDefault(); const n = x => Math.max(1, Math.round(aNum(x) ?? 1)); datos.pon({ ...r, t: t.trim() || r.t, dia, ej: ej.filter(x => x.n.trim()).map(x => ({ n: x.n.trim(), s: n(x.s), r: [n(x.a), Math.max(n(x.a), n(x.b))] })) }); cierraHoja(); aviso('Rutina guardada') }
    return <form class="formulario" onSubmit={guarda}><div class="campo"><label for="r-t">Nombre</label><input id="r-t" value={t} onInput={e => pt(e.target.value)} /></div><div class="campo"><label>Día</label><Elige v={dia} pon={pd} et="Día" op={[1, 2, 3, 4, 5, 6, 7].map(d => [d, L[d]])} /></div>
      <div class="ejs"><div class="cab"><span>Ejercicio</span><span>Series</span><span>Repeticiones</span></div>{ej.map((e, i) => <div class="ej"><input aria-label="Ejercicio" value={e.n} onInput={x => c(i, 'n', x.target.value)} /><input aria-label="Series" inputMode="numeric" value={e.s} onInput={x => c(i, 's', x.target.value)} /><input aria-label="Repeticiones, mínimo" inputMode="numeric" value={e.a} onInput={x => c(i, 'a', x.target.value)} /><input aria-label="Repeticiones, máximo" inputMode="numeric" value={e.b} onInput={x => c(i, 'b', x.target.value)} /><button type="button" class="redondo" aria-label={'Quitar ' + e.n} onClick={() => pe(ej.filter((_, j) => j !== i))}><Icono n="x" t={16} /></button></div>)}</div>
      <button type="button" class="boton" onClick={() => pe([...ej, { n: '', s: '3', a: '8', b: '12' }])}><Icono n="mas" t={18} />Añadir ejercicio</button>
      <div class="acciones"><button type="button" class="boton peligro" onClick={() => borra(r.id, 'Rutina borrada')}>Borrar</button><button class="boton lleno">Guardar rutina</button></div></form> }
  abreHoja({ t: 'Editar rutina', c: C })
}
