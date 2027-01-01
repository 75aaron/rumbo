// Metas del año en carteles, el plan por trimestres y el detalle de cada una.
import { useState } from 'preact/hooks'
import * as datos from './datos.js'
import { hoy, suma, mes, mesCorto, mesLargo, may, trim, dif, diaCorto, L } from './fecha.js'
import { INI, FIN, AÑO, estado, lee, parteEsperada, cifra, num, valor } from './calculo.js'
import { AMBITOS, METAS, ambito } from './ambitos.js'
import { Icono, Bloque, Titulo, Texto, Elige, EligeAmbito, abreHoja, cierraHoja, aviso, borra, aNum, deNum, ve, toque, Vacio, Lados } from './ui.jsx'
import { Img, eligeImagen, corto, Volver } from './tablero.jsx'
import { imagenDe, porque } from './vision.js'
import { Linea, Barras } from './graficos.jsx'
import { Estado } from './semana.jsx'
import { apunta, REG } from './registros.jsx'

const NT = ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre', 'Cuarto trimestre'], REGDE = { movil: null, cierre: null }
export const apuntaMeta = m => m.src ? REG[m.src] ? m.src === 'asignatura' ? ve('#/registro/asignatura') : apunta(m.src) : ve('#/inicio') : apunta('valor', { fijo: { m: m.id }, t: m.t })

const LADOS = [['metas', 'Mis metas', '#/metas'], ['plan', 'Plan del año', '#/plan']]
export function Metas({ D, f }) {
  const [z, pz] = useState(null), M = [...D.de('meta')].sort((a, b) => (b.foco ?? 0) - (a.foco ?? 0) || a.o - b.o), Z = AMBITOS.filter(a => M.some(m => m.a === a.id)), l = M.filter(m => !z || m.a === z), foco = z ? [] : l.filter(m => m.foco), resto = l.filter(m => !foco.includes(m))
  return <div class="pagina"><Lados v="metas" op={LADOS} /><Titulo t="Metas" s={foco.length || z ? null : `Mi ${AÑO}`} accion={<button class="redondo" onClick={nuevaMeta} aria-label="Añadir meta"><Icono n="mas" /></button>} />
    {Z.length > 1 && <div class="carril filtros" role="group" aria-label="Ámbito"><button class={z ? '' : 'on'} aria-pressed={!z} onClick={() => pz(null)}>Todas</button>{Z.map(a => <button key={a.id} class={z === a.id ? 'on' : ''} aria-pressed={z === a.id} onClick={() => pz(a.id)}>{a.t}</button>)}</div>}
    {foco.length > 0 && <Bloque t="Foco de este trimestre"><div class="posters foco">{foco.map(m => <Poster key={m.id} D={D} m={m} f={f} />)}</div></Bloque>}
    {resto.length > 0 && <Bloque t={z ? ambito(z).t : foco.length ? 'El resto del año' : 'Todas'}><div class="posters">{resto.map(m => <Poster key={m.id} D={D} m={m} f={f} />)}</div></Bloque>}
    {!M.length && <Vacio t="Aún no hay metas" x="Empieza por una o dos. Siempre puedes añadir más." accion={<button class="boton lleno" onClick={nuevaMeta}>Añadir la primera</button>} />}
  </div>
}
const Via = ({ p, e }) => <div class="via"><i style={{ width: Math.max(p > 0 ? 5 : 0, Math.min(1, p) * 100) + '%' }} />{e > .02 && e < .98 && <b style={{ left: e * 100 + '%' }} title="Lo que tocaría hoy" />}</div>
const meta_ = m => m.tipo === 'hitos' ? null : m.src === 'asignatura' && !m.fin ? 'Todas' : m.tipo === 'suelo' ? num(m.fin) : cifra(m, m.fin)
/** Una meta como cartel: su imagen, dónde estás y a dónde vas. */
function Poster({ D, m, f }) { const s = estado(D, m, f), l = lee(D, m, f, s), sin = s.est === 'pre' || s.est === 'sin'; return <a class="t poster" href={'#/meta/' + m.id}><Img n={imagenDe(m)} />{!sin && <Estado s={s.est} />}<span class="t-x"><em>{m.t}</em><strong>{sin ? corto(m) || `${s.hitos} pasos` : l.g}</strong>{!sin && <em class="de">{l.t}</em>}<Via p={s.p} /></span></a> }

/** El año por trimestres: todos los pasos de todas las metas, listos para tachar. */
export function Plan({ D, f }) {
  const ahora = f < INI ? 0 : trim(f), [q, pq] = useState(ahora), M = [...D.de('meta')].sort((a, b) => (b.foco ?? 0) - (a.foco ?? 0) || a.o - b.o), G = [0, 1, 2, 3].map(t => { const x = M.flatMap(m => (m.h ?? []).filter(y => y.q === t + 1)); return { n: x.length, ok: x.filter(y => y.ok).length } }), l = M.map(m => ({ m, x: (m.h ?? []).map((y, i) => [y, i]).filter(([y]) => y.q === q + 1) })).filter(x => x.x.length)
  const marca = (m, i) => { toque(); datos.cambia(m.id, { h: m.h.map((x, j) => j === i ? { ...x, ok: x.ok ? undefined : f } : x) }) }
  return <div class="pagina"><Lados v="plan" op={LADOS} /><Titulo t="Plan del año" />
    <div class="trimestres" role="tablist" aria-label="Trimestre">{G.map((g, t) => <button role="tab" aria-selected={q === t} class={q === t ? 'on' : ''} onClick={() => pq(t)}><strong>{['Ene', 'Abr', 'Jul', 'Oct'][t]}</strong><small>{['a mar', 'a jun', 'a sep', 'a dic'][t]}</small><i><b style={{ width: (g.n ? g.ok / g.n : 0) * 100 + '%' }} /></i></button>)}</div>
    <p class="sub plan-r">{G[q].n ? `${G[q].ok} de ${G[q].n} pasos hechos${q === ahora ? ' en este trimestre' : ''}` : 'Sin pasos en este trimestre'}</p>
    <div class="plan">{l.map(({ m, x }) => <section key={m.id}><a href={'#/meta/' + m.id}><Img n={imagenDe(m)} /><span><strong>{m.t}</strong><em>{corto(m) || `${m.h.length} pasos`}</em></span><Icono n="der" t={18} /></a><ul class="tareas">{x.map(([y, i]) => <li class={y.ok ? 'ok' : ''} key={y.t}><button class="check" role="checkbox" aria-checked={!!y.ok} aria-label={y.t} onClick={() => marca(m, i)}>{y.ok && <Icono n="si" t={20} />}</button><button class="texto" onClick={() => editaPaso(m, i)}>{y.t}</button></li>)}</ul></section>)}</div>
  </div>
}

export function Meta({ D, id, f }) {
  const m = D.uno(id), [nuevo, pn] = useState(''); if (!m) return <Vacio t="Esa meta ya no existe" x="Puede que la hayas borrado." accion={<a class="boton lleno" href="#/metas">Ver mis metas</a>} />
  const s = estado(D, m, f), l = lee(D, m, f, s), h = m.h ?? [], ponH = x => datos.cambia(m.id, { h: x }), nf = D.de('meta').filter(x => x.foco).length, marcaH = i => { toque(); ponH(h.map((x, j) => j === i ? { ...x, ok: x.ok ? undefined : f } : x)) }
  const plan = x => (m.ini ?? 0) + (s.fin - (m.ini ?? 0)) * parteEsperada(m, x), regs = D.de('valor').filter(x => x.m === m.id).sort((a, b) => a.f < b.f ? 1 : -1), D0 = serie(D, m, f)
  return <div class="pagina estrecha meta-p"><section class="portada baja"><Img n={imagenDe(m)} pronto /><Volver a="#/metas" /><div class="sobre-d"><button class="redondo sobre" onClick={() => eligeImagen('Imagen de la meta', n => datos.cambia(m.id, { img: n }))} aria-label="Cambiar imagen"><Icono n="foto" /></button><button class="redondo sobre" onClick={() => editaMeta(m)} aria-label="Editar meta"><Icono n="edita" /></button></div><div class="portada-x"><p>{ambito(m.a).t}</p><h1>{m.t}</h1></div></section>
    <div class="meta-h"><span class="fila-b"><strong>{s.v == null && m.tipo !== 'hitos' ? corto(m) || meta_(m) : l.g}</strong><Estado s={s.est} /></span><Via p={s.p} e={s.pe} /><span class="fila-b"><small>{l.t}</small><small>{Math.round(s.p * 100)} %</small></span></div>
    <label class="frase-v"><span>Por qué lo quiero</span><Texto filas={2} v={porque(m)} pon={v => datos.cambia(m.id, { pq: v.trim() })} placeholder="Escribe tu razón de verdad" /></label>
    {(m.tipo !== 'hitos') && <div class="tarjeta">
      {m.tipo === 'mes' ? <Barras  uni={m.uni} et={m.uni === '€' ? 'Euros' : may(m.uni)} d={Array.from({ length: 12 }, (_, i) => { const x = `${AÑO}-${String(i + 1).padStart(2, '0')}`, r = m.src ? D.de(m.src) : D.de('valor').filter(y => y.m === m.id); return { t: mesCorto(x + '-01').charAt(0).toUpperCase(), l: may(mesLargo(x + '-01')), v: r.filter(y => mes(y.f) === x).reduce((a, y) => a + y.v, 0), r: m.fin * m.q[Math.floor(i / 3)], ahora: x === mes(f) } })} />
        : m.tipo !== 'hitos' && m.tipo !== 'suelo' && s.fin > 0 && <Linea d={D0}  uni={m.uni} dec={m.dec ?? 0} et={m.d || m.t} meta={plan} desde={D0[0]?.f < INI ? D0[0].f : INI} hasta={FIN} />}
      {m.tipo !== 'hitos' && <div class="acciones"><button class="boton lleno" onClick={() => apuntaMeta(m)}><Icono n="mas" t={18} />{m.src === 'movil' || m.src === 'cierre' ? 'Se apunta en Inicio' : m.src === 'asignatura' ? 'Mis asignaturas' : 'Apuntar'}</button>{m.src && REG[m.src] && m.src !== 'asignatura' && <a class="boton" href={'#/registro/' + m.src}>Ver registros</a>}</div>}</div>}
    <Bloque t="Pasos" accion={<span class="cuenta">{s.hechos} de {h.length}</span>}>{[1, 2, 3, 4].map(q => { const x = h.map((y, i) => [y, i]).filter(([y]) => y.q === q); return x.length > 0 && <div class="trimestre" key={q}><h3>{NT[q - 1]}</h3><ul class="tareas">{x.map(([y, i]) => <li class={y.ok ? 'ok' : ''} key={y.t}><button class="check" role="checkbox" aria-checked={!!y.ok} aria-label={y.t} onClick={() => marcaH(i)}>{y.ok && <Icono n="si" t={20} />}</button><button class="texto" onClick={() => editaPaso(m, i)}>{y.t}</button></li>)}</ul></div> })}
      <form class="anade" onSubmit={e => { e.preventDefault(); if (nuevo.trim()) { ponH([...h, { q: (f < INI ? 0 : trim(f)) + 1, t: nuevo.trim() }]); pn('') } }}><input value={nuevo} onInput={e => pn(e.target.value)} placeholder="Añadir un paso" aria-label="Nuevo paso" /><button class="redondo" aria-label="Añadir paso" disabled={!nuevo.trim()}><Icono n="mas" /></button></form></Bloque>
    {(m.ob || m.si) && <Bloque t="Cuando se complique"><div class="tarjeta plan-si"><p><span>Lo que suele frenarme</span>{m.ob}</p><p><span>Mi respuesta</span>{m.si}</p></div></Bloque>}
    {m.n && <p class="sub nota-m">{m.n}</p>}
    <label class="interruptor suelto"><span>Foco de este trimestre<em>Como mucho tres a la vez</em></span><input type="checkbox" checked={!!m.foco} onChange={e => { if (!m.foco && nf >= 3) { e.target.checked = false; return aviso('Ya tienes tres. Quita una antes.') } datos.cambia(m.id, { foco: m.foco ? 0 : 1 }) }} /><i /></label>
    {regs.length > 0 && <Bloque t="Lo apuntado"><ul class="registros">{regs.slice(0, 50).map(r => <li key={r.id}><button onClick={() => apunta('valor', { r, fijo: { m: m.id } })}><span><strong>{cifra(m, r.v)}</strong></span><time>{diaCorto(r.f)}</time></button></li>)}</ul></Bloque>}
  </div>
}
/** La cifra de la meta en cada día en que cambió. */
export function serie(D, m, f) {
  if (m.tipo === 'hitos' || m.tipo === 'mes' || m.tipo === 'suelo') return []
  const r = m.src === 'movil' ? D.de('chequeo').filter(x => x.movil != null) : m.src === 'asignatura' ? [] : m.src ? D.de(m.src) : D.de('valor').filter(x => x.m === m.id), F = [...new Set(r.map(x => x.f).filter(x => x && x <= f && (m.src === 'ahorro' || m.src === 'peso' || x >= INI || !m.src)))].sort()
  return F.map(x => ({ f: x, v: valor(D, m, x) })).filter(x => x.v != null)
}
function editaPaso(m, i) {
  const C = () => { const p = m.h[i], [t, pt] = useState(p.t), [q, pq] = useState(p.q); return <form class="formulario" onSubmit={e => { e.preventDefault(); datos.cambia(m.id, { h: m.h.map((x, j) => j === i ? { ...x, t: t.trim() || x.t, q } : x) }); cierraHoja() }}><div class="campo"><label for="p-t">Paso</label><textarea id="p-t" rows={2} value={t} onInput={e => pt(e.target.value)} /></div><Elige v={q} pon={pq} et="Trimestre" op={[1, 2, 3, 4].map(x => [x, NT[x - 1].split(' ')[0]])} /><button type="button" class="boton" onClick={() => { datos.pon({ k: 'tarea', t: p.t, f: hoy(), top: datos.del('tarea', hoy()).filter(x => x.top).length < 3 ? 1 : 0, c: Date.now(), m: m.id }); cierraHoja(); aviso('Añadido a hoy') }}>Hacerlo hoy</button><div class="acciones"><button type="button" class="boton peligro" onClick={() => { datos.cambia(m.id, { h: m.h.filter((_, j) => j !== i) }); cierraHoja() }}>Borrar</button><button class="boton lleno">Guardar</button></div></form> }
  abreHoja({ t: 'Editar paso', c: C })
}
function nuevaMeta() {
  const C = () => <div class="formulario"><p class="sub">Elige un punto de partida. Luego cambias el nombre, la cifra y los pasos.</p><ul class="registros">{Object.entries(METAS).map(([k, m]) => <li><button onClick={() => { const { q, h, ...r } = m; editaMeta({ ...r, q, h: h.map(x => ({ ...x })), k: 'meta', pl: k, o: datos.de('meta').length }) }}><span><strong>{m.t}</strong><em>{m.d}</em></span><Icono n="der" t={18} /></button></li>)}<li><button onClick={() => editaMeta({ k: 'meta', a: 'negocios', t: '', tipo: 'cuenta', uni: '', fin: 10, q: [.25, .5, .75, 1], h: [], o: datos.de('meta').length })}><span><strong>Otra meta</strong><em>Desde cero</em></span><Icono n="der" t={18} /></button></li></ul></div>
  abreHoja({ t: 'Añadir meta', c: C })
}
function editaMeta(m) {
  const C = () => { const [v, pv] = useState({ t: m.t, a: m.a, tipo: m.tipo, uni: m.uni ?? '', ini: deNum(m.ini ?? 0), fin: deNum(m.fin), ob: m.ob ?? '', si: m.si ?? '' }), [mal, pm] = useState(''), c = (k, x) => { pv(p => ({ ...p, [k]: x })); pm('') }, num_ = v.tipo !== 'hitos'
    const guarda = e => { e.preventDefault(); if (!v.t.trim()) return pm('Ponle un nombre'); const fin = aNum(v.fin), ini = aNum(v.ini) ?? 0; if (num_ && (fin == null || m.src !== 'asignatura' && fin === (v.tipo === 'nivel' ? ini : 0))) return pm('Escribe la cifra que quieres alcanzar'); const n = datos.pon({ ...m, k: 'meta', t: v.t.trim(), a: v.a, tipo: v.tipo, uni: v.uni.trim(), fin: num_ ? fin : 1, ...(v.tipo === 'nivel' ? { ini } : {}), ob: v.ob.trim(), si: v.si.trim() }); cierraHoja(); aviso(m.id ? 'Meta guardada' : 'Meta añadida'); if (!m.id) ve('#/meta/' + n.id) }
    return <form class="formulario" onSubmit={guarda}><div class="campo"><label for="m-t">Meta</label><input id="m-t" value={v.t} onInput={e => c('t', e.target.value)} /></div>{!m.src && <div class="campo"><label>Ámbito</label><EligeAmbito v={v.a} pon={x => c('a', x)} /></div>}
      {!m.src && <div class="campo"><label>¿Cómo se mide?</label><Elige v={v.tipo} pon={x => c('tipo', x)} et="Medida" op={[['cuenta', 'Voy sumando'], ['nivel', 'Una cifra que cambia'], ['mes', 'Cada mes'], ['hitos', 'Por pasos']]} /></div>}
      {num_ && m.src !== 'asignatura' && <div class="par">{v.tipo === 'nivel' && <div class="campo"><label for="m-i">Empiezo en</label><input id="m-i" inputMode="decimal" value={v.ini} onInput={e => c('ini', e.target.value)} /></div>}<div class="campo"><label for="m-f">Quiero llegar a</label><input id="m-f" inputMode="decimal" value={v.fin} onInput={e => c('fin', e.target.value)} /></div>{!m.src && <div class="campo"><label for="m-u">Unidad</label><input id="m-u" value={v.uni} placeholder="€, ventas…" onInput={e => c('uni', e.target.value)} /></div>}</div>}
      <div class="campo"><label for="m-o">¿Qué suele frenarte?</label><textarea id="m-o" rows={2} value={v.ob} onInput={e => c('ob', e.target.value)} /></div><div class="campo"><label for="m-s">Si pasa eso, entonces…</label><textarea id="m-s" rows={2} value={v.si} onInput={e => c('si', e.target.value)} /></div>
      {mal && <p class="error" role="alert">{mal}</p>}<div class="acciones">{m.id && <button type="button" class="boton peligro" onClick={() => { borra(m.id, 'Meta borrada'); ve('#/metas') }}>Borrar</button>}<button class="boton lleno">{m.id ? 'Guardar cambios' : 'Añadir meta'}</button></div></form> }
  abreHoja({ t: m.id ? 'Editar meta' : 'Nueva meta', c: C })
}
export function editaHabito(h) {
  const n = h ?? { k: 'habito', t: '', a: 'mente', tipo: 'si', dias: [1, 2, 3, 4, 5, 6, 7], anc: '', desde: hoy(), o: 99 }
  const C = () => { const [v, pv] = useState({ t: n.t, a: n.a, tipo: n.tipo, dias: n.dias ?? null, veces: n.veces ?? 3, obj: deNum(n.obj ?? 30), uni: n.uni ?? 'min', paso: deNum(n.paso ?? 10), anc: n.anc ?? '' }), [mal, pm] = useState(''), c = (k, x) => { pv(p => ({ ...p, [k]: x })); pm('') }
    const guarda = e => { e.preventDefault(); if (!v.t.trim()) return pm('Ponle un nombre'); if (v.dias && !v.dias.length) return pm('Elige al menos un día'); const o = { ...n, t: v.t.trim(), a: v.a, tipo: v.tipo, anc: v.anc.trim() }; if (v.dias) { o.dias = [...v.dias].sort(); delete o.veces } else { o.veces = v.veces; delete o.dias } if (v.tipo !== 'si') { const x = aNum(v.obj); if (!x) return pm('Escribe la cantidad'); o.obj = x; o.uni = v.uni.trim(); o.paso = aNum(v.paso) || 1 } datos.pon(o); cierraHoja(); aviso(h ? 'Hábito guardado' : 'Hábito añadido') }
    return <form class="formulario" onSubmit={guarda}><div class="campo"><label for="h-t">Hábito</label><input id="h-t" value={v.t} onInput={e => c('t', e.target.value)} autofocus={!h} /></div><div class="campo"><label for="h-a">¿Después de qué lo haces?</label><input id="h-a" value={v.anc} placeholder="Después de desayunar" onInput={e => c('anc', e.target.value)} /></div>
      <div class="campo"><label>Ámbito</label><EligeAmbito v={v.a} pon={x => c('a', x)} /></div>{!n.auto && <Elige v={v.tipo} pon={x => c('tipo', x)} et="Tipo" op={[['si', 'Hecho o no'], ['num', 'Una cantidad']]} />}
      {v.tipo !== 'si' && <div class="par"><div class="campo"><label for="h-o">{v.tipo === 'max' ? 'Como mucho' : 'Al menos'}</label><input id="h-o" inputMode="decimal" value={v.obj} onInput={e => c('obj', e.target.value)} /></div>{!n.auto && <><div class="campo"><label for="h-u">Unidad</label><input id="h-u" value={v.uni} onInput={e => c('uni', e.target.value)} /></div><div class="campo"><label for="h-p">De cuánto en cuánto</label><input id="h-p" inputMode="decimal" value={v.paso} onInput={e => c('paso', e.target.value)} /></div></>}</div>}
      <Elige v={!!v.dias} pon={x => c('dias', x ? n.dias ?? [1, 2, 3, 4, 5] : null)} et="Frecuencia" op={[[true, 'Días fijos'], [false, 'Veces por semana']]} />
      {v.dias ? <div class="dias" role="group" aria-label="Días">{[1, 2, 3, 4, 5, 6, 7].map(d => <button type="button" aria-pressed={v.dias.includes(d)} aria-label={'Día ' + L[d]} class={v.dias.includes(d) ? 'on' : ''} onClick={() => c('dias', v.dias.includes(d) ? v.dias.filter(x => x !== d) : [...v.dias, d])}>{L[d]}</button>)}</div> : <Elige v={v.veces} pon={x => c('veces', x)} et="Veces por semana" op={[1, 2, 3, 4, 5, 6].map(x => [x, String(x)])} />}
      {mal && <p class="error" role="alert">{mal}</p>}<div class="acciones">{h && <button type="button" class="boton peligro" onClick={() => borra(h.id, 'Hábito borrado')}>Borrar</button>}<button class="boton lleno">{h ? 'Guardar cambios' : 'Añadir hábito'}</button></div></form> }
  abreHoja({ t: h ? 'Editar hábito' : 'Nuevo hábito', c: C })
}

