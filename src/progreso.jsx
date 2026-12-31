// Progreso, diario, notas y ajustes.
import { useState, useReducer, useEffect } from 'preact/hooks'
import * as datos from './datos.js'
import * as sync from './sync.js'
import { suma, dif, semana, dow, diaCorto, diaLargo, may, L, lunes } from './fecha.js'
import { INI, AÑO, puntos, semanasAño, cumple, constancia, veces, activo, balance, resumen } from './calculo.js'
import { copia, leeCopia, descodifica } from './plan.js'
import { qr, trazo } from './qr.js'
import { Icono, Ico, Bloque, Titulo, Texto, Elige, Vacio, Lados, toque, abreHoja, cierraHoja, aviso, borra, copiaTexto, descarga, ve } from './ui.jsx'
import { Anillo, Barras, Linea, Año } from './graficos.jsx'
import { REG, orden } from './registros.jsx'
import { verHabito } from './hoy.jsx'

const LADOS = [['progreso', 'Resumen', '#/progreso'], ['diario', 'Diario', '#/diario'], ['registros', 'Registros', '#/registros']]
export function Progreso({ D, f }) {
  const S = semana(f), H = D.de('habito').filter(h => activo(h, f)).sort((a, b) => a.o - b.o), c = H.map(h => cumple(D, h, S[0], f, f)), ok = c.reduce((s, x) => s + x.ok, 0), de = c.reduce((s, x) => s + x.de, 0), a = D.uno('ajustes'), P = S.map(x => x <= f && x >= (a?.desde ?? INI) ? puntos(D, x).total : null), mejor = P.reduce((k, x, i) => (x ?? -1) > (P[k] ?? -1) ? i : k, 0), B = balance(D, f)
  const q = D.de('chequeo').filter(x => x.f > suma(f, -30) && x.f <= f).sort((x, y) => x.f < y.f ? -1 : 1), k = [['sueno', 'Sueño', 'h', 7.5], ['energia', 'Energía'], ['animo', 'Ánimo']].map(x => [x[0], x[1], x[2], x[3], q.filter(y => y[x[0]] != null).map(y => ({ f: y.f, v: y[x[0]] }))]).filter(x => x.at(-1).length > 1), [ver, pv] = useState(null), g = k.find(x => x[0] === ver) ?? k[0]
  return <div class="pagina"><Lados v="progreso" op={LADOS} /><Titulo t="Progreso" />
    <div class="rejilla2"><div class="tarjeta"><div class="meta-g"><Anillo p={de ? ok / de : 0} t={104} g={13} et="Hábitos de la semana"><b>{de ? Math.round(ok / de * 100) : 0}<small>%</small></b></Anillo><div><strong>{!de ? 'Semana por estrenar' : ok / de >= .85 ? 'Semana muy fuerte' : ok / de >= .65 ? 'Vas bien' : ok / de >= .4 ? 'A medio gas' : 'Toca apretar'}</strong><p>{ok} de {de} hábitos previstos{P[mejor] > 0 ? `. Mejor día, el ${diaLargo(S[mejor]).split(',')[0]}` : ''}</p></div></div><Barras d={P.map((v, i) => ({ t: L[i + 1], l: may(diaLargo(S[i])), v, ahora: S[i] === f }))} et="Puntos" /></div>
      <div class="tarjeta"><h2>Equilibrio</h2><p class="sub">Lo cumplido en 7 días y el ritmo de tus metas</p><ul class="equilibrio">{B.map(b => <li key={b.id}><a href={'#/mood/' + b.id}><span>{b.t}</span><div class="barra"><i style={{ width: (b.p ?? 0) * 100 + '%' }} /></div><strong>{b.p == null ? '—' : Math.round(b.p * 100) + ' %'}</strong></a></li>)}</ul></div></div>
    <Bloque t="2027 en semanas"><div class="tarjeta"><Año s={semanasAño(D, f, INI)} /></div></Bloque>
    <Bloque t="Constancia" d="Últimos 28 días. Con unas 60 repeticiones, un hábito suele empezar a salir solo."><ul class="lineas const">{H.map(h => { const x = constancia(D, h, f), n = veces(D, h, f); return <li key={h.id} onClick={() => verHabito(h, f)}><span>{h.t}<em>{n < 60 ? `${n} de unas 60 veces` : `${n} veces: ya es tuyo`}</em></span><div class="barra"><i style={{ width: (x ?? 0) * 100 + '%' }} /></div><strong>{x == null ? '—' : Math.round(x * 100) + ' %'}</strong></li> })}</ul></Bloque>
    {g && <Bloque t="Cómo estoy" accion={<Elige v={g[0]} pon={pv} et="Dato" op={k.map(x => [x[0], x[1]])} />}><div class="tarjeta"><Linea d={g.at(-1)} uni={g[2] ?? ''} et={g[1]} refe={g[3]} /></div></Bloque>}
    <Bloque t="Revisión del mes con Claude" d="Copia tus números y pégalos en un chat de Claude: te dirá qué está moviendo tu año y qué conviene cambiar."><div class="acciones izq"><button class="boton lleno" onClick={() => copiaTexto(resumen(D, f), 'Resumen copiado. Pégalo en Claude.')}><Icono n="copia" t={18} />Copiar mis números</button><a class="boton" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude</a></div></Bloque>
  </div>
}
export function Registros({ D }) {
  return <div class="pagina"><Lados v="registros" op={LADOS} /><Titulo t="Registros" /><ul class="regs">{Object.entries(REG).filter(([x]) => x !== 'valor').map(([x, T]) => { const n = D.de(x).length; return <li key={x}><a href={'#/registro/' + x}><Ico n={x} /><span><strong>{T.t}</strong><em>{n ? n === 1 ? '1 apunte' : `${n} apuntes` : 'Vacío'}</em></span></a></li> })}</ul></div>
}

export function Diario({ D, f }) {
  const [v, pv] = useState('dias'), [t, pt] = useState(''), C = [...D.de('cierre')].sort((a, b) => a.f < b.f ? 1 : -1), N = orden('nota', D)
  return <div class="pagina"><Lados v="diario" op={LADOS} /><Titulo t="Diario" accion={<Elige v={v} pon={pv} et="Qué ver" op={[['dias', 'Días'], ['notas', 'Notas']]} />} />
    {v === 'dias' ? C.length ? C.slice(0, 120).map(c => <article class="entrada" key={c.id}><header><h2>{may(diaLargo(c.f))}</h2><span>{puntos(D, c.f).total} puntos</span></header>{[['bien', 'Bien'], ['mal', 'A mejorar'], ['gra', 'Agradezco']].map(([k, n]) => c[k] && <p><span>{n}</span>{c[k]}</p>)}</article>) : <Vacio t="Tu primera página" x="Cierra el día desde Hoy: qué salió bien, qué falló y lo primero de mañana." accion={<a class="boton lleno" href="#/hoy">Ir a Hoy</a>} />
      : <><form class="anade" onSubmit={e => { e.preventDefault(); if (t.trim()) { datos.pon({ k: 'nota', t: t.trim(), f }); pt('') } }}><textarea rows={2} value={t} onInput={e => pt(e.target.value)} placeholder="Una idea, un gancho, algo que no quieres perder" aria-label="Nueva nota" /><button class="redondo" aria-label="Guardar nota" disabled={!t.trim()}><Icono n="mas" /></button></form>{N.map(n => <article class="entrada nota" key={n.id}><Texto filas={Math.min(8, Math.max(1, Math.ceil(n.t.length / 42) + (n.t.match(/\n/g)?.length ?? 0)))} v={n.t} aria-label="Nota" pon={x => x.trim() ? datos.cambia(n.id, { t: x.trim() }) : borra(n.id)} /><footer><time>{diaCorto(n.f)}</time><button class="enlace" onClick={() => borra(n.id, 'Nota borrada')}>Borrar</button></footer></article>)}</>}
  </div>
}

// ——— Ajustes ———
export const PALETAS = [['negro', 'Negro'], ['azul', 'Azul noche'], ['vino', 'Vino'], ['verde', 'Verde']]
/** Oscuro de serie; solo cuenta otro fondo si lo has elegido tú. */
export const temaDe = a => a?.temaOk ? a.tema : 'oscuro'
const QR = ({ t }) => { const M = qr(t); if (!M) return null; const z = trazo(M); return <svg class="qr" viewBox={`0 0 ${z.l} ${z.l}`} role="img" aria-label="Código QR" shape-rendering="crispEdges"><rect width={z.l} height={z.l} fill="#fff" /><path d={z.d} fill="#000" /></svg> }
const base = () => location.href.split('#')[0]
function calendario(D) {
  const n = f => f.replace(/-/g, ''), d0 = D.uno('ajustes')?.desde ?? INI, ahora = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), BY = ['', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], fin = `${AÑO}1231T235959`, limpia = t => t.replace(/([,;\\])/g, '\\$1')
  const ev = (id, t, d, a, b, x) => { let f = d0; while (!d.includes(dow(f))) f = suma(f, 1); return ['BEGIN:VEVENT', `UID:${id}@rumbo`, `DTSTAMP:${ahora}`, `DTSTART:${n(f)}T${a.replace(':', '')}00`, `DTEND:${n(f)}T${b.replace(':', '')}00`, `RRULE:FREQ=WEEKLY;BYDAY=${d.map(y => BY[y]).join(',')};UNTIL=${fin}`, `SUMMARY:${limpia(t)}`, `DESCRIPTION:${limpia(x)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${limpia(t)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'] }
  const T = [1, 2, 3, 4, 5, 6, 7], e = [...ev('manana', 'Rumbo: sueño y tres importantes', T, '07:40', '07:45', base()), ...ev('cierre', 'Rumbo: cierre del día', T, '22:50', '22:55', base()), ...ev('revision', 'Rumbo: revisión de la semana', [7], '19:00', '19:20', base())]
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rumbo//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Rumbo 2027', ...e, 'END:VCALENDAR'].join('\r\n')
}
export function Ajustes({ D, f, entra }) {
  const a = D.uno('ajustes') ?? { id: 'ajustes', k: 'ajustes' }, [, r] = useReducer(x => x + 1, 0); useEffect(() => sync.escucha(r), [])
  const guardaCopia = async () => { const F = {}; for (const i of D.de('imagen')) F[i.id] = await datos.foto(i.id); if (await descarga(`rumbo-copia-${f}.json`, copia(datos.todo(), F), 'application/json')) aviso('Copia guardada') }
  const trae = async e => { const x = e.target.files[0]; e.target.value = ''; const c = x && leeCopia(await x.text()); if (!c) return aviso('Ese archivo no es una copia de Rumbo'); for (const [k, v] of Object.entries(c.fotos ?? {})) await datos.ponFoto(k, v); aviso(`${datos.junta(c.regs)} apuntes recuperados`) }
  const e = sync.estado(), cod = sync.codigo(), nota = { va: 'Sincronizando…', bien: 'Todo al día', sinred: 'Sin conexión. Se enviará al volver.', mal: 'No se ha podido sincronizar. Se volverá a intentar.', nada: '' }[e.e]
  return <div class="pagina estrecha"><Titulo t="Ajustes" atras />
    <Bloque t="Paleta" d="Un solo color para toda la app."><div class="paletas" role="radiogroup" aria-label="Paleta">{PALETAS.map(([k, t]) => <button key={k} role="radio" data-tema="oscuro" data-paleta={k} aria-checked={(a.paleta ?? 'negro') === k} onClick={() => { toque(); datos.pon({ ...a, paleta: k }) }}><i /><span>{t}</span></button>)}</div></Bloque>
    <Bloque t="Fondo"><Elige v={temaDe(a)} pon={x => datos.pon({ ...a, tema: x, temaOk: 1 })} et="Fondo" op={[['oscuro', 'Oscuro'], ['claro', 'Claro'], ['auto', 'Cambia de noche']]} /></Bloque>
    <Bloque t="Mis fotos"><label class="interruptor"><span>En el color de la paleta<em>Así todo el tablero va a juego</em></span><input type="checkbox" checked={a.fotosTono !== false} onChange={e => datos.pon({ ...a, fotosTono: e.target.checked ? 1 : 0 })} /><i /></label></Bloque>
    <Bloque t="Avisos" d="Tres recordatorios en el calendario de tu móvil: por la mañana, al cerrar el día y el domingo para la revisión."><button class="boton" onClick={() => descarga('rumbo-avisos.ics', calendario(D), 'text/calendar')}>Añadir al calendario</button></Bloque>
    {sync.SERVIDOR && <Bloque t="Móvil y Mac a la vez" d={cod ? null : 'Lo que apuntes en uno aparece en el otro. Tus datos viajan cifrados y nadie más puede leerlos.'}>{cod ? <><p>{nota}</p><div class="acciones izq"><button class="boton lleno" onClick={() => abreHoja({ t: 'Enlazar otro aparato', c: <div class="formulario centro"><p>Abre la cámara del otro aparato y apunta aquí, o escribe el código en Ajustes.</p><QR t={`${base()}#sync=${cod}`} /><code>{sync.bonito(cod)}</code><button class="boton" onClick={() => copiaTexto(cod, 'Código copiado')}>Copiar código</button><p class="sub">Quien tenga este código puede ver todos tus datos. No lo compartas.</p></div> })}>Enlazar otro aparato</button><button class="boton" onClick={() => sync.sincroniza()}>Sincronizar ahora</button><button class="enlace" onClick={() => { sync.suelta(); aviso('Este aparato ya no se sincroniza') }}>Desenlazar</button></div></> : <div class="acciones izq"><button class="boton lleno" onClick={async () => { const x = await sync.enlaza(sync.nuevoCodigo(), true); aviso(x === 'bien' ? 'Sincronización activada' : 'No se ha podido activar. Prueba en un momento.') }}>Activar aquí</button><button class="boton" onClick={() => entra('')}>Ya tengo un código</button></div>}</Bloque>}
    <Bloque t="Copia de seguridad" d={sync.SERVIDOR && cod ? null : 'Tus datos están solo en este aparato. Guarda una copia de vez en cuando; también sirve para llevarlos a otro.'}><div class="acciones izq"><button class="boton" onClick={guardaCopia}>Guardar copia</button><label class="boton">Recuperar copia<input type="file" accept=".json,application/json" class="oculto" onChange={trae} /></label></div></Bloque>
    <Bloque t="Código de plan" d="Pega un código para añadir sus metas, hábitos y horario."><button class="boton" onClick={() => entra('')}>Pegar código</button></Bloque>
    <Bloque t="Empezar de nuevo"><button class="boton peligro" onClick={() => abreHoja({ t: '¿Borrar todo?', c: <div class="formulario"><p>Se borran todas las metas, registros, fotos y diario de este aparato. Si no tienes una copia, no se podrán recuperar.</p><div class="acciones"><button class="boton" onClick={guardaCopia}>Guardar copia antes</button><button class="boton peligro" onClick={async () => { sync.suelta(); await datos.borraTodo(); cierraHoja(); ve('#/vision') }}>Borrar todo</button></div></div> })}>Borrar todos mis datos</button></Bloque>
    <p class="sub pie-a">Rumbo 2027 · versión del {may(__HECHA__)}</p></div>
}
