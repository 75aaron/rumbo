// Los cinco paneles: Inicio, Negocios, Gimnasio, Estudios y Dinero. Cada tarjeta enseña una sola cifra y deja hacer algo con ella.
import { useEffect, useReducer, useState } from 'preact/hooks'
import * as datos from './datos.js'
import { suma, dif, dow, diaCorto, diaLargo, mes, mesCorto, minutos, lunes, semana, may, trim, hoy, L } from './fecha.js'
import { INI, FIN, AÑO, puntos, consejos, hecho, valorHabito, estado, lee, cifra, num, parteEsperada, cima, racha, kilos, marcas, sugiere, ritmoPeso, trading, toca, activo, media, cumple } from './calculo.js'
import { Icono, abreHoja, cierraHoja, aviso, ve, toque, icoM, useDatos, dura, deNum } from './ui.jsx'
import { Carta, Gran, Cuenta, Llena, Objeto, Orbita, Aro, Cuerpo, Monte, musculos, NOMBRES_M } from './objetos.jsx'
import { Barras, Linea, Chispa } from './graficos.jsx'
import { marca, Ahora, Tres, Rutina, deHoy, abreEstado, abreCierre, Horario } from './hoy.jsx'
import { apunta, meses, Curva } from './registros.jsx'
import { apuntaMeta, serie } from './metas.jsx'
import { bloquesDe, editaBloque, Estado as Ritmo } from './semana.jsx'
import { fraseDe } from './vision.js'

const Cab = ({ t, s, children }) => <header class="cab"><div><h1>{t}</h1>{s && <p>{s}</p>}</div>{children}</header>
const plural = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`
const metasDe = (D, a) => D.de('meta').filter(m => m.a === a).sort((x, y) => (y.foco ?? 0) - (x.foco ?? 0) || x.o - y.o)

// ——— Inicio ———
export function Inicio({ D, f, t, h }) {
  const [atras, pa] = useState(0), dia = suma(f, -atras), alta = deHoy(D, dia).length > 10, pd = d => pa(Math.max(0, dif(d, f))), es = dia === f, aj = D.uno('ajustes') ?? {}, P = puntos(D, dia), min = es ? h * 60 + t.getMinutes() : 1440, B = bloquesDe(D, dia), H = deHoy(D, dia), n = H.filter(x => hecho(D, x, dia)).length, con = es ? consejos(D, f, h).filter(c => c.a || c.ir !== '#/hoy')[0] : null
  const hab = id => { const x = D.uno(id); return x && activo(x, dia) ? x : null }, agua = hab('hab-agua'), prot = hab('hab-proteina'), c = D.del('chequeo', dia)[0], z = D.del('cierre', dia)[0], S = semana(dia), falta = 100 - P.total, desde = aj.desde ?? INI
  const ps = S.map(x => x <= f && x >= desde ? puntos(D, x).total : null), con_ = ps.filter(x => x != null), obj = D.uno('hab-dormir')?.obj ?? 7.5, noches = Array.from({ length: 7 }, (_, i) => D.del('chequeo', suma(dia, i - 6))[0]?.sueno).filter(x => x != null)
  return <div class="panel"><Cab t="Tu mejor año" s={`${n} de ${plural(H.length, 'hábito completado', 'hábitos completados')}`}>
      <div class="fechas" role="group" aria-label="Día"><button aria-label="Día anterior" onClick={() => pd(suma(dia, -1))}><Icono n="izq" t={18} /></button><button class="f" onClick={() => es ? ve('#/semana') : pd(f)} aria-label={es ? 'Ver la semana' : 'Volver a hoy'}>{es ? 'Hoy, ' + diaCorto(dia) : may(diaLargo(dia).slice(0, 3)) + ', ' + diaCorto(dia)}</button><button aria-label="Día siguiente" disabled={es} onClick={() => pd(suma(dia, 1))}><Icono n="der" t={18} /></button></div></Cab>
    <Carta c="c4 centro" t="Progreso diario"><p class="nota">{falta <= 0 ? 'Día redondo' : P.total ? `Te faltan ${plural(falta, 'punto', 'puntos')}` : 'El día está por estrenar'}</p><Aro p={P.total / 100} et={`${P.total} puntos de 100`}><strong><Cuenta v={P.total} /></strong><span>de 100</span></Aro><button class="boton" onClick={() => desglose(dia)}>Ver desglose</button></Carta>
    {agua && <Vaso h={agua} D={D} f={dia} n="agua" t="Agua" gran={v => Math.round(v / agua.paso * 10) / 10} de={`de ${Math.round(agua.obj / agua.paso)} vasos`} mas={agua.paso} />}
    {prot && <Vaso h={prot} D={D} f={dia} n="batido" t="Proteína" gran={v => v} de={`de ${num(prot.obj)} ${prot.uni}`} mas={prot.uni === 'g' ? 30 : prot.paso} menos={prot.uni === 'g' ? 10 : prot.paso} />}
    <Carta c={alta ? 'c4 dos-f' : 'c4'} t="Rutina diaria" der={<span class="cuenta">{n} / {H.length}</span>}><Rutina D={D} f={dia} /></Carta>
    <Carta c="c4" t="Tres importantes"><Tres D={D} f={dia} /></Carta>
    <Carta c="c4 sueno" t="Sueño"><Gran v={c?.sueno ?? '—'} dec={1} de={`de ${num(obj, 1)} h`} /><Orbita p={(c?.sueno ?? 0) / obj} />{noches.length > 1 && <Chispa v={noches} et={`Sueño de las últimas noches: ${noches.map(x => num(x, 1)).join(', ')} horas`} alto={48} />}<footer><button class="boton lleno" onClick={() => abreEstado(dia)}>{c?.sueno != null ? 'Cómo estoy' : 'Apuntar mi noche'}</button></footer></Carta>
    <Carta c={alta ? 'c4' : 'c6'} t={es ? 'Tu día' : may(diaLargo(dia))}>{es && <Ahora B={B} min={min} />}<ul class="luego">{B.filter(b => minutos(b.a) > min || !es).slice(es ? 1 : 0, es ? 4 : 5).map(b => <li key={b.id}><button onClick={() => editaBloque(b)}><time>{b.a}</time><span>{b.t}</span><em>{dura((minutos(b.b) || 1440) - minutos(b.a))}</em></button></li>)}</ul>{!B.length && <p class="sub">Sin nada en el horario.</p>}<footer><button class="boton" onClick={() => abreHoja({ t: may(diaLargo(dia)), c: () => { const D = useDatos(); return <Horario D={D} B={bloquesDe(D, dia)} min={min} f={dia} es={es} /> } })}>Día entero</button><a class="boton" href="#/semana">Mi semana</a></footer></Carta>
    <Carta c={alta ? 'c4' : 'c6'} t="Constancia" der={<a class="enlace" href="#/progreso">Ver más</a>}><Gran v={con_.length ? Math.round(media(con_)) : 0} de="puntos de media" /><Barras d={ps.map((v, i) => ({ t: L[i + 1], l: may(diaLargo(S[i])), v, ahora: S[i] === dia }))} et="Puntos" alto={150} tabla={false} linea valores={false} /></Carta>
    <Cima D={D} f={f} />
    {con && <a class="carta c12 consejo visto" href={con.ir}><Icono n="rayo" t={26} /><span><strong>{con.t}</strong><em>{con.x}</em></span><Icono n="der" t={20} /></a>}
    <div class="c12 areas">{[['negocios', 'Negocios', '#/negocios'], ['cuerpo', 'Gimnasio', '#/gimnasio'], ['estudios', 'Estudios', '#/estudios'], ['dinero', 'Dinero', '#/dinero']].map(([a, n, ir]) => <a key={a} class="area" data-tono={a} href={ir}><img src={`./paisaje/${a}-m.webp`} alt="" loading="lazy" decoding="async" /><span><strong>{n}</strong><em>{resumenDe(D, f, a)}</em></span></a>)}</div>
    <div class="c12 cierre-d"><p>{fraseDe(dia, aj.frases)}</p><button class={'boton' + (!z && (h >= 20 || !es) ? ' lleno' : '')} onClick={() => abreCierre(dia)}><Icono n={z ? 'si' : 'luna'} t={20} />{z ? 'Día cerrado' : 'Cerrar el día'}</button></div>
  </div>
}
/** Un hábito con cantidad: el objeto se llena al sumar. */
function Vaso({ h, D, f, n, t, gran, de, mas, menos = mas }) {
  const v = valorHabito(D, h, f) ?? 0, ok = v >= h.obj, S = semana(f), pon = x => marca(h, f, Math.max(0, x))
  return <Carta c={'c4 m1 vaso' + (ok ? ' logrado' : '')} t={t} der={v > 0 && <button class="redondo suave" aria-label={`Quitar ${menos} ${h.uni}`} onClick={() => pon(v - menos)}><Icono n="menos" t={18} /></button>}>
    <div class="vaso-c"><div><Gran v={gran(v)} dec={1} de={de} /><div class="semanita" role="img" aria-label="Esta semana">{S.map(x => <i key={x} class={x === f ? 'hoy' : ''} style={{ '--p': Math.min(1, (valorHabito(D, h, x) ?? 0) / h.obj) }}><b /><small>{L[dow(x)]}</small></i>)}</div></div><Llena n={n} p={v / h.obj} et={`${num(v)} de ${num(h.obj)} ${h.uni}`} /></div>
    <footer><button class="boton lleno" onClick={() => pon(v + mas)} aria-label={`Sumar ${mas} ${h.uni} de ${t.toLowerCase()}`}>{ok && <Icono n="si" t={18} />}+ {mas} {h.uni}</button></footer></Carta>
}
const desglose = f => abreHoja({ t: 'De dónde salen', c: () => { const D = useDatos(), P = puntos(D, f), l = [['Hábitos', P.hab, 55, 'Cada uno suma según lo importante que es su área.'], ['Tres importantes', P.imp, 30, 'Diez puntos por cada una que termines.'], ['Cómo estoy y cierre', P.reg, 15, 'Medio minuto por la mañana y dos por la noche.']]; return <div class="formulario"><div class="centro"><Aro p={P.total / 100}><strong>{P.total}</strong><span>de 100</span></Aro></div><ul class="desglose">{l.map(([t, v, m, x]) => <li><span class="fila-b"><strong>{t}</strong><b>{v} de {m}</b></span><div class="barra"><i style={{ width: v / m * 100 + '%' }} /></div><em>{x}</em></li>)}</ul></div> } })

function resumenDe(D, f, a) {
  if (a === 'cuerpo') { const r = rutinaDe(D, f); return r ? r.dia === dow(f) ? 'Hoy toca ' + r.t : 'Hoy descansas' : 'Crea tu rutina' }
  if (a === 'estudios') { const e = proximo(D, f); return e ? (n => n === 0 ? `Hoy, ${e.t}` : n === 1 ? `Mañana, ${e.t}` : `${n} días para ${e.t}`)(dif(f, e.f)) : 'Sin exámenes apuntados' }
  if (a === 'dinero') { const v = D.de('ingreso').filter(x => mes(x.f) === mes(f)).reduce((s, x) => s + x.v, 0); return `${num(v)} € este mes` }
  const c = cima(D, f, a); return c.de ? `${c.ok} de ${c.de} pasos dados` : 'Añade tu primer proyecto'
}
/** La montaña del año. */
export function Cima({ D, f, a, grande }) {
  const c = cima(D, f, a), p = c.p * 100, e = c.e * 100; if (!c.n) return null
  return <Carta c={'c12 cima' + (grande ? ' grande' : '')}><Monte p={c.p} e={c.e} /><div class="cima-x"><h2>Tu cima de {AÑO}</h2><p class="gran"><Cuenta v={+p.toFixed(1)} dec={1} /> %</p><p class="nota">{plural(c.ok, 'paso dado', 'pasos dados')} de {num(c.de)}{e >= .5 && e < 99.5 ? `. Tocaría ir por el ${num(e, 0)} %` : ''}</p>{!grande && <a class="boton lleno" href="#/metas">Ver mis metas</a>}</div></Carta>
}

const daPaso = (m, i, f) => { toque(); const h = m.h; datos.cambia(m.id, { h: h.map((x, j) => j === i ? { ...x, ok: f } : x) }); aviso('Un paso más cerca', ['Deshacer', () => datos.cambia(m.id, { h })]) }
/** El siguiente paso de cada meta del área, para tacharlo desde aquí. */
function Siguientes({ D, f, a, c = 'c6' }) {
  const M = metasDe(D, a).filter(m => a !== 'negocios' || m.tipo !== 'hitos').filter(m => m.h?.some(x => !x.ok)), l = M.flatMap(m => m.h.map((x, i) => ({ m, i })).filter(({ i }) => !m.h[i].ok).slice(0, M.length === 1 ? 4 : 1)).slice(0, 5); if (!l.length) return null
  return <Carta c={c} t="Lo siguiente"><ul class="tareas">{l.map(({ m, i }) => <li key={m.id + i}><button class="check" role="checkbox" aria-checked="false" aria-label={m.h[i].t} onClick={() => daPaso(m, i, f)} /><a class="texto" href={'#/meta/' + m.id}>{m.h[i].t}<em>{m.t}</em></a></li>)}</ul></Carta>
}
const Enlaces = ({ l }) => <nav class="c12 enlaces" aria-label="Registros">{l.map(([t, ir]) => <a class="boton" href={ir}>{t}</a>)}</nav>
/** Puntos de un camino por pasos: los dados, llenos. */
const Pasos = ({ h, et }) => <div class="pasitos" role="img" aria-label={et}>{h.map((x, i) => <i class={x.ok ? 'on' : ''} style={{ '--j': i }} />)}</div>

// ——— Negocios ———
const OBJETO = { app: 'cohete', tienda: 'bolsa', venta: 'villa', audiencia: 'camara' }
/** La curva que tocaría seguir este año y, encima, la real. */
const Curso = ({ D, m, f, alto = 150 }) => { const d = serie(D, m, f).filter(x => x.f >= suma(INI, -30)); return <Linea d={d} uni={m.uni} dec={m.dec ?? 0} et={m.d || m.t} meta={x => (m.ini ?? 0) + (m.fin - (m.ini ?? 0)) * parteEsperada(m, x)} desde={d[0]?.f < INI ? d[0].f : INI} hasta={FIN} alto={alto} tabla={false} /> }
const Doce = ({ D, m, f, alto = 150 }) => { const r = m.src ? D.de(m.src) : D.de('valor').filter(y => y.m === m.id); return <Barras uni={m.uni} et={m.uni === '€' ? 'Euros' : may(m.uni)} alto={alto} tabla={false} d={Array.from({ length: 12 }, (_, i) => { const x = `${AÑO}-${String(i + 1).padStart(2, '0')}`; return { t: mesCorto(x + '-01').charAt(0).toUpperCase(), l: may(mesCorto(x + '-01')), v: r.filter(y => mes(y.f) === x).reduce((a, y) => a + y.v, 0), r: m.fin * (m.q ?? [1, 1, 1, 1])[Math.floor(i / 3)], ahora: x === mes(f) } })} /> }
function Proyecto({ D, m, f, c = 'c6' }) {
  const s = estado(D, m, f), l = lee(D, m, f, s), sin = m.tipo !== 'hitos' && s.v == null, o = OBJETO[m.pl]
  return <Carta c={c + ' proyecto'} t={m.t} der={!['pre', 'sin'].includes(s.est) && <Ritmo s={s.est} />}>
    <div class="proy-c"><div>{m.tipo === 'hitos' ? <Gran v={s.hechos} de={`de ${s.hitos} pasos`} /> : m.tipo === 'suelo' ? <Gran v={sin ? '—' : Math.round(s.v * 10)} de="de tus últimos 10 vídeos" /> : sin ? <Gran v={m.fin} dec={m.dec ?? 0} de={`${m.uni === '€' ? '€' : m.uni} es la meta`} /> : <Gran v={s.v} dec={m.dec ?? 0} de={`de ${cifra(m, s.fin)}${m.tipo === 'mes' ? ' este mes' : ''}`} />}<p class="nota">{sin ? m.tipo === 'suelo' ? `Cuántos pasan de ${num(m.fin)} visitas` : 'Apunta por dónde vas hoy' : m.tipo === 'hitos' ? s.sig ? 'Esto es lo que toca ahora' : 'Todo hecho' : m.tipo === 'suelo' ? `pasan de ${num(m.fin)} visitas` : m.tipo === 'mes' ? `Toca llegar a ${cifra(m, Math.round(s.T))}` : s.est === 'hecha' ? 'Meta conseguida' : may(l.t)}</p></div>{o ? <Objeto n={o} /> : <span class="signo"><Icono n={icoM(m)} t={34} /></span>}</div>
    {m.tipo === 'hitos' ? <><Pasos h={m.h ?? []} et={`${s.hechos} de ${s.hitos} pasos`} /><ul class="tareas">{(m.h ?? []).map((x, i) => [x, i]).filter(([x]) => !x.ok).slice(0, 3).map(([x, i]) => <li key={x.t}><button class="check" role="checkbox" aria-checked="false" aria-label={x.t} onClick={() => daPaso(m, i, f)} /><span class="texto">{x.t}</span></li>)}</ul></> : m.tipo === 'mes' ? <Doce D={D} m={m} f={f} /> : m.tipo === 'suelo' ? <Videos D={D} min={m.fin} /> : s.fin > 0 && <Curso D={D} m={m} f={f} />}
    <footer>{m.tipo !== 'hitos' && <button class="boton lleno" onClick={() => apuntaMeta(m)}>Apuntar</button>}<a class={'boton' + (m.tipo === 'hitos' ? ' lleno' : '')} href={'#/meta/' + m.id}>Ver el plan</a></footer></Carta>
}
function Videos({ D, min }) { const z = D.de('video').filter(x => x.vis != null).sort((a, b) => a.f < b.f ? -1 : 1).slice(-10); return z.length ? <Barras alto={130} tabla={false} valores={false} d={z.map(x => ({ t: diaCorto(x.f).split(' ')[0], l: x.t, v: x.vis, r: min, ahora: x.vis >= min }))} et="Visitas" /> : <div class="vacios" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div> }
/** Siete días de un hábito, en redondo. */
function Semanita7({ D, h, f, t, x, boton }) {
  const S = semana(f), c = cumple(D, h, S[0], f, f), de = h.dias ? h.dias.length : h.veces, n = S.filter(y => y <= f && hecho(D, h, y)).length
  return <Carta c="c6" t={t}><Gran v={n} de={`de ${de} esta semana`} /><div class="siete">{S.map(y => { const ok = y <= f && hecho(D, h, y), t7 = !h.dias || h.dias.includes(dow(y)); return <span key={y} class={(ok ? 'ok' : '') + (t7 ? '' : ' no') + (y === f ? ' hoy' : '')}><i>{ok && <Icono n="si" t={18} />}</i><small>{L[dow(y)]}</small></span> })}</div>{x && <p class="nota">{x}</p>}{boton && <footer>{boton}</footer>}</Carta>
}
export function Negocios({ D, f }) {
  const M = metasDe(D, 'negocios'), foco = D.uno('hab-negocio'), pub = D.uno('hab-publicar'), c = cima(D, f, 'negocios')
  return <div class="panel"><Cab t="Tus negocios" s={M.length ? `${plural(M.length, 'proyecto', 'proyectos')}, ${c.ok} de ${plural(c.de, 'paso dado', 'pasos dados')}` : 'Añade tu primer proyecto en Metas'} />
    {M.map(m => <Proyecto key={m.id} D={D} m={m} f={f} />)}
    <Siguientes D={D} f={f} a="negocios" />
    {foco && activo(foco, f) && <Semanita7 D={D} h={foco} f={f} t="Horas de foco" x={`Racha de ${plural(racha(D, foco, f), 'día', 'días')}`} boton={hecho(D, foco, f) ? <button class="boton" onClick={() => marca(foco, f, null)}>Quitar la de hoy</button> : toca(D, foco, f) && <button class="boton lleno" onClick={() => marca(foco, f, 1)}>Hecha la de hoy</button>} />}
    {pub && activo(pub, f) && <Semanita7 D={D} h={pub} f={f} t="Vídeos publicados" x={`${plural(D.de('video').filter(x => x.f >= INI).length, 'vídeo', 'vídeos')} este año`} boton={<button class="boton lleno" onClick={() => apunta('video')}>He publicado</button>} />}
    <Enlaces l={[['Mis vídeos', '#/registro/video'], ['Todas mis metas', '#/metas']]} /></div>
}

// ——— Gimnasio ———
const rutinas = D => [...D.de('rutina')].sort((a, b) => a.o - b.o)
/** La rutina de hoy o, si hoy se descansa, la siguiente. */
function rutinaDe(D, f) { const R = rutinas(D); for (let i = 0; i < 7; i++) { const r = R.find(x => x.dia === dow(suma(f, i))); if (r) return r } return R[0] }
export function Gimnasio({ D, f }) {
  const [q, pq] = useState('hoy'), r = rutinaDe(D, f), es = r?.dia === dow(f), E = [...D.de('entreno')].sort((a, b) => a.f < b.f ? -1 : 1), hoyE = D.uno('entreno|' + f), S = semana(f), ent = D.uno('hab-entrenar'), de = ent?.dias?.length ?? ent?.veces ?? rutinas(D).length, n = S.filter(x => D.uno('entreno|' + x)).length, m = D.de('meta').find(x => x.src === 'peso'), s = m && estado(D, m, f), v = ritmoPeso(D, f)
  const deHoyM = musculos((r?.ej ?? []).map(e => [e.n, e.s])), deSem = musculos(E.filter(e => e.f > suma(f, -7)).flatMap(e => Object.entries(e.s ?? {}).map(([k, x]) => [k, x.length]))), M = q === 'hoy' ? deHoyM : deSem, top = Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => NOMBRES_M[x[0]])
  const sem = Array.from({ length: 8 }, (_, i) => { const l = suma(lunes(f), -7 * (7 - i)); return { t: i === 7 ? 'Esta' : diaCorto(l).split(' ')[0], l: 'Semana del ' + diaCorto(l), v: Math.round(E.filter(e => e.f >= l && e.f <= suma(l, 6)).reduce((a, e) => a + kilos(e), 0)), ahora: i === 7 } })
  const nombres = [...new Set(E.flatMap(e => Object.keys(e.s ?? {})))], rec = ['Press de banca', ...nombres].map(x => [x, marcas(D, x).filter(y => y.v > 0)]).find(x => x[1].length), mejor = rec && Math.max(...rec[1].map(x => x.v))
  return <div class="panel"><Cab t="Tu fuerza" s={r ? es ? `Hoy toca: ${r.t}` : `Hoy descansas. Lo próximo: ${r.t}` : 'Crea tu primera rutina'} />
    {r && <Carta c="c5" t={r.t} der={<span class="cuenta">{plural(r.ej.length, 'ejercicio', 'ejercicios')}</span>}><ul class="ejs-l">{r.ej.map(e => { const g = sugiere(D, e, f), x = hoyE?.s?.[e.n]?.length ?? 0; return <li key={e.n} class={x >= e.s ? 'ok' : ''}><span>{e.n}</span><em>{g?.kg ? `${deNum(g.kg)} kg · ` : ''}{e.s} × {e.r[0]}–{e.r[1]}</em></li> })}</ul><footer><a class="boton lleno" href="#/registro/entreno">{hoyE ? 'Seguir el entreno' : 'Empezar el entreno'}</a></footer></Carta>}
    <Carta c="c7 musculos" t="Músculos" der={<div class="elige chico" role="radiogroup" aria-label="Qué músculos">{[['hoy', es ? 'Hoy' : 'Próximo'], ['sem', '7 días']].map(([k, t]) => <button role="radio" aria-checked={q === k} class={q === k ? 'on' : ''} onClick={() => pq(k)}>{t}</button>)}</div>}><Cuerpo m={M} /><p class="nota">{top.length ? may(top.join(', ').replace(/, ([^,]*)$/, ' y $1')) : 'Aún no has entrenado estos días'}</p></Carta>
    <Carta c="c4 centro" t="Sesiones"><p class="nota">{n >= de ? 'Semana completa' : de - n === 1 ? 'Te falta una' : `Te faltan ${de - n}`}</p><Aro p={de ? n / de : 0} et={`${n} de ${de} sesiones`}><strong><Cuenta v={n} /></strong><span>de {de}</span></Aro></Carta>
    <Carta c="c4" t={rec ? rec[0] : 'Tu marca'}>{rec ? <><Gran v={mejor} dec={1} de="kg, fuerza máxima estimada" /><Chispa v={rec[1].map(x => x.v)} et={`${rec[0]}: de ${num(rec[1][0].v, 1)} a ${num(rec[1].at(-1).v, 1)} kg`} alto={90} />{rec[1].length < 2 && <p class="nota">Con el segundo entreno verás la línea.</p>}</> : <><Gran v="—" /><p class="nota">Aparece al apuntar tu primer entreno con peso.</p></>}</Carta>
    <Carta c="c4" t="Kilos movidos"><Gran v={sem.at(-1).v} de="kg esta semana" /><Barras d={sem} uni="kg" et="Kilos por semana" alto={140} tabla={false} valores={false} /></Carta>
    {m && <Carta c="c8" t="Peso"><Gran v={s.v ?? m.ini} dec={1} de={`kg, camino de ${num(m.fin, 1)}`} /><p class="nota">{v == null ? 'Dos o tres veces por semana, en ayunas' : `${v > 0 ? '+' : ''}${num(v, 2)} kg por semana`}</p><Curso D={D} m={m} f={f} alto={160} /><footer><button class="boton lleno" onClick={() => apunta('peso')}>Apuntar mi peso</button><a class="boton" href={'#/meta/' + m.id}>Ver el plan</a></footer></Carta>}
    <Siguientes D={D} f={f} a="cuerpo" c="c4" />
    <Enlaces l={[['Mis entrenos', '#/registro/entreno'], ['Mi peso', '#/registro/peso']]} /></div>
}

// ——— Estudios ———
const proximo = (D, f) => D.de('examen').filter(x => !x.hecho && x.f >= f).sort((a, b) => a.f < b.f ? -1 : 1)[0]
// El temporizador vive fuera de la pantalla: sigue contando aunque cambies de página o cierres la app.
const RELOJ = 'rumbo-foco', leeR = () => { try { return JSON.parse(localStorage.getItem(RELOJ)) ?? {} } catch { return {} } }, ponR = r => localStorage.setItem(RELOJ, JSON.stringify(r)), queda = r => r.fin ? Math.max(0, r.fin - Date.now()) : r.resta ?? (r.min ?? 25) * 6e4
/** Si un bloque ha terminado, suma sus minutos al día en que empezó. */
export function cobraFoco() { const r = leeR(); if (!r.fin || r.fin > Date.now()) return false; const h = datos.uno('hab-estudiar'), f = hoy(new Date(r.fin - 6e4)); if (h) marca(h, f, (valorHabito(datos.D, h, f) ?? 0) + r.min); ponR({ min: r.min }); aviso(`${r.min} minutos de foco. Bien hecho.`); navigator.vibrate?.([120, 80, 120]); return true }
function Foco() {
  const [, pinta] = useReducer(x => x + 1, 0), r = leeR(), min = r.min ?? 25, ms = queda(r), va = !!r.fin
  useEffect(() => { if (!va) return; const i = setInterval(() => { cobraFoco(); pinta() }, 500); return () => clearInterval(i) }, [va])
  const s = Math.ceil(ms / 1000), pon = x => { toque(); ponR(x); pinta() }, a = va || r.resta != null
  return <Carta c="c5 centro foco" t="Foco"><Aro p={1 - ms / (min * 6e4)} et={`Quedan ${Math.ceil(s / 60)} minutos`}><strong class="hora">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</strong><span>{va ? 'concentrado' : a ? 'en pausa' : 'un solo tema'}</span></Aro>
    {!a && <div class="elige chico" role="radiogroup" aria-label="Minutos">{[15, 25, 50].map(x => <button role="radio" aria-checked={min === x} class={min === x ? 'on' : ''} onClick={() => pon({ min: x })}>{x} min</button>)}</div>}
    <footer>{va ? <button class="boton lleno" onClick={() => pon({ min, resta: ms })}>Pausa</button> : <button class="boton lleno" onClick={() => pon({ min, fin: Date.now() + ms })}>{a ? 'Seguir' : 'Empezar'}</button>}{a && <button class="boton" onClick={() => pon({ min })}>Parar</button>}</footer></Carta>
}
const tinte = t => [...t].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7)
export function Estudios({ D, f }) {
  const e = proximo(D, f), n = e && dif(f, e.f), A = D.de('asignatura'), est = D.uno('hab-estudiar'), leer = D.uno('hab-leer'), S = semana(f), ms = S.map(x => est ? valorHabito(D, est, x) ?? 0 : 0), tot = ms.reduce((a, b) => a + b, 0), Lb = D.de('libro').filter(x => x.f >= INI).sort((a, b) => a.f < b.f ? -1 : 1), ml = D.de('meta').find(m => m.src === 'libro'), fin = ml?.fin ?? 6, ya = leer && hecho(D, leer, f), noches = Array.from({ length: 28 }, (_, i) => suma(f, i - 27)), rl = leer ? racha(D, leer, f) : 0
  return <div class="panel"><Cab t="Tus estudios" s={e ? n === 0 ? `Hoy: ${e.t}` : `${plural(n, 'día', 'días')} para ${e.t}` : 'Un bloque al día y los exámenes llegan hechos'} />
    <Foco />
    <Carta c="c7" t="Horas esta semana"><Gran v={Math.round(tot / 6) / 10} dec={1} de="h de estudio" /><Barras d={S.map((x, i) => ({ t: L[i + 1], l: may(diaLargo(x)), v: ms[i], ahora: x === f }))} uni="min" et="Minutos" alto={210} tabla={false} valores={false} linea /></Carta>
    <Carta c="c6" t="Próximo examen">{e ? <><Gran v={n} de={n === 1 ? 'día' : 'días'} /><p class="nota">{e.t}, {diaLargo(e.f)}</p>{n > 0 && n <= 41 && <div class="cuenta-dias" aria-hidden="true">{Array.from({ length: n + 1 }, (_, i) => <i key={i} class={i === n ? 'fin' : i ? '' : 'hoy'}>{i === n ? <Icono n="examen" t={16} /> : +suma(f, i).slice(8)}</i>)}</div>}<ul class="luego">{D.de('examen').filter(x => !x.hecho && x.f >= f && x !== e).sort((a, b) => a.f < b.f ? -1 : 1).slice(0, 3).map(x => <li><button onClick={() => apunta('examen', { r: x })}><time>{diaCorto(x.f)}</time><span>{x.t}</span><em>{dif(f, x.f)} días</em></button></li>)}</ul></> : <><Gran v="—" /><p class="nota">Apunta las fechas y te aviso dos semanas antes.</p></>}<footer><button class="boton lleno" onClick={() => apunta('examen')}>Añadir fecha</button><a class="boton" href="#/registro/examen">Ver todas</a></footer></Carta>
    <Carta c="c6" t="Asignaturas" der={A.length > 0 && <span class="cuenta">{A.filter(x => x.ok).length} / {A.length}</span>}>{A.length ? <ul class="asig">{A.map(x => <li key={x.id}><button onClick={() => apunta('asignatura', { r: x })}><span class="fila-b"><strong>{x.t}</strong><b>{x.ok ? 'Aprobada' : x.nota != null ? num(x.nota, 1) : 'En curso'}</b></span><div class="barra"><i style={{ width: (x.ok ? 1 : (x.nota ?? 0) / 10) * 100 + '%' }} /></div></button></li>)}</ul> : <p class="nota">Añádelas y verás de un vistazo cuál te necesita.</p>}<footer><button class="boton" onClick={() => apunta('asignatura')}>Añadir asignatura</button></footer></Carta>
    <Carta c="c6 lectura" t="Lectura"><div class="proy-c"><div><Gran v={rl} de={rl === 1 ? 'día seguido' : 'días seguidos'} /><p class="nota">{ya ? 'Hoy ya has leído' : 'Diez minutos en el transporte bastan'}</p></div><Objeto n="libro" c="ancho-o" /></div>{leer && <div class="noches" role="img" aria-label={`${noches.filter(x => hecho(D, leer, x)).length} días leyendo de los últimos 28`}>{noches.map(x => <i key={x} class={hecho(D, leer, x) ? 'on' : ''} />)}</div>}<footer>{leer && <button class={'boton' + (ya ? '' : ' lleno')} onClick={() => marca(leer, f, ya ? null : 1)}>{ya ? 'Quitar lo de hoy' : 'He leído hoy'}</button>}</footer></Carta>
    <Carta c="c6" t="Estantería"><Gran v={Lb.length} de={`de ${plural(fin, 'libro', 'libros')}`} /><div class="balda">{Lb.slice(-12).map(x => { const k = tinte(x.t); return <button key={x.id} class="lomo" style={{ '--h': 62 + k % 30 + '%', '--a': 30 + k % 14 + 'px', '--g': k % 5 }} onClick={() => apunta('libro', { r: x })}><span>{x.t}</span></button> })}{Array.from({ length: Math.max(0, Math.min(12, fin) - Lb.length) }, (_, i) => <i key={i} class="lomo hueco-l" style={{ '--h': 66 + i * 37 % 24 + '%', '--a': 30 + i * 5 % 12 + 'px' }} />)}</div><footer><button class="boton lleno" onClick={() => apunta('libro')}>He terminado uno</button></footer></Carta>
    <Siguientes D={D} f={f} a="estudios" c="c12" /></div>
}

// ——— Dinero ———
export function Dinero({ D, f }) {
  const de = src => D.de('meta').find(m => m.src === src), ma = de('ahorro'), mi = de('ingreso'), mv = de('inversion'), mt = D.de('meta').find(m => m.pl === 'fondeo') ?? D.de('meta').find(m => m.a === 'dinero' && m.tipo === 'hitos'), ah = D.de('ahorro').reduce((s, x) => s + x.v, 0), M = meses(D, 'ingreso', f), ing = M.at(-1).v, t = trading(D.de('operacion')), plan = D.uno('hab-plan')
  const por = {}; D.de('ingreso').filter(x => x.f >= INI).forEach(x => por[x.t] = (por[x.t] ?? 0) + x.v); const F = Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 4), mov = ['ingreso', 'ahorro', 'inversion'].flatMap(k => D.de(k)).sort((a, b) => a.f < b.f ? 1 : a.f > b.f ? -1 : b.u - a.u).slice(0, 5), falta = ma ? Math.max(0, ma.fin - ah) : 0, quedan = Math.max(1, 12 - +f.slice(5, 7) + 1), si = mi && estado(D, mi, f), con = new Set(D.de('inversion').filter(x => x.f >= INI && x.tesis?.trim()).map(x => mes(x.f))), hit = mt?.h ?? []
  return <div class="panel"><Cab t="Tu dinero" s={`${num(ing)} € han entrado este mes`} />
    <Carta c="c7" t="Ahorro"><div class="proy-c"><div><Gran v={ah} uni="€" de={ma && `de ${num(ma.fin)} €`} /><p class="nota">{falta > 0 ? `${num(Math.ceil(falta / quedan))} € al mes y llegas` : ma ? 'Meta conseguida' : 'Guardado'}</p></div><Llena n="monedas" p={ma ? ah / ma.fin : 0} et={`${num(ah)} euros ahorrados`} /></div>{ma && <Curso D={D} m={ma} f={f} alto={140} />}<footer><button class="boton lleno" onClick={() => apunta('ahorro')}>He guardado</button>{ma && <a class="boton" href={'#/meta/' + ma.id}>Ver el plan</a>}</footer></Carta>
    <Carta c="c5" t="Ingresos"><Gran v={ing} uni="€" de={mi ? `de ${num(mi.fin)} €` : 'este mes'} /><p class="nota">{si ? ing >= si.T ? `Cumplido: este mes tocaba llegar a ${num(Math.round(si.T))} €` : `Este trimestre toca llegar a ${num(Math.round(si.T))} €` : ''}</p><Barras d={M.map(x => ({ ...x, r: mi && x.l && !x.v ? 0 : mi?.fin }))} uni="€" et="Ingresos" alto={170} tabla={false} /><footer><button class="boton lleno" onClick={() => apunta('ingreso')}>He cobrado</button></footer></Carta>
    {F.length > 1 && <Carta c="c5" t="De dónde viene"><ul class="asig">{F.map(([n, v]) => <li key={n}><span class="fila-b"><strong>{n}</strong><b>{num(v)} €</b></span><div class="barra"><i style={{ width: v / F[0][1] * 100 + '%' }} /></div></li>)}</ul></Carta>}
    <Carta c={F.length > 1 ? 'c7' : 'c12'} t="Últimos movimientos">{mov.length ? <ul class="luego">{mov.map(x => <li key={x.id}><button onClick={() => apunta(x.k, { r: x })}><time>{diaCorto(x.f)}</time><span>{x.t || (x.v > 0 ? 'Guardado' : 'Sacado')}</span><em>{x.k === 'ingreso' ? '+' : ''}{num(x.v)} €</em></button></li>)}</ul> : <p class="nota">Aquí verás lo que entra, lo que guardas y lo que inviertes.</p>}</Carta>
    {mv && <Carta c="c5" t="Invertir con razones"><Gran v={con.size} de={`de ${mv.fin} meses`} /><div class="doce">{Array.from({ length: 12 }, (_, i) => { const x = `${AÑO}-${String(i + 1).padStart(2, '0')}`; return <span class={(con.has(x) ? 'ok' : '') + (x === mes(f) ? ' hoy' : '')}><i>{con.has(x) && <Icono n="si" t={16} />}</i><small>{mesCorto(x + '-01').charAt(0).toUpperCase()}</small></span> })}</div>{(l => l.length ? <ul class="luego">{l.map(x => <li key={x.id}><button onClick={() => apunta('inversion', { r: x })}><time>{diaCorto(x.f)}</time><span>{x.t}</span><em>{num(x.v)} €</em></button></li>)}</ul> : <p class="nota">Solo cuenta si escribes por qué.</p>)([...D.de('inversion')].sort((a, b) => a.f < b.f ? 1 : -1).slice(0, 4))}<footer><button class="boton lleno" onClick={() => apunta('inversion')}>Apuntar aportación</button></footer></Carta>}
    {mt && <Carta c="c7" t={mt.t}><Gran v={hit.filter(x => x.ok).length} de={`de ${hit.length} fases`} /><Pasos h={hit} et="Fases" /><p class="nota">{t.n ? `${plural(t.n, 'operación', 'operaciones')}, ${t.total > 0 ? '+' : ''}${num(t.total, 1)} R` : 'Empieza por 50 operaciones en demo'}{plan && racha(D, plan, f) > 1 ? `. ${racha(D, plan, f)} días dentro del plan` : ''}</p>{t.n > 1 && <Curva c={t.curva} l={t.lista} />}<footer><button class="boton lleno" onClick={() => apunta('operacion')}>Apuntar operación</button><a class="boton" href="#/registro/operacion">Mis números</a></footer></Carta>}
    <Siguientes D={D} f={f} a="dinero" c="c12" />
    <Enlaces l={[['Ingresos', '#/registro/ingreso'], ['Ahorro', '#/registro/ahorro'], ['Inversiones', '#/registro/inversion'], ['Trading', '#/registro/operacion']]} /></div>
}
