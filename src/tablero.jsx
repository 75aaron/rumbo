// Visión: el tablero y la visión a pantalla completa.
import { useState, useEffect, useRef } from 'preact/hooks'
import * as datos from './datos.js'
import { INI, FIN, AÑO, cifra, num, victorias, estado } from './calculo.js'
import { leeCopia } from './plan.js'
import { AMBITOS } from './ambitos.js'
import { MOOD, IMAGENES, PALABRAS, imagenDe, porque, fraseDe } from './vision.js'
import { dif, diaCorto } from './fecha.js'
import { Icono, Texto, abreHoja, cierraHoja, aviso, borra, ve, useDatos } from './ui.jsx'
import { Carta } from './objetos.jsx'

// ——— Imágenes: las de la app o «foto:id», que vive solo en este aparato ———
const vistas = new Map()
export function useImagen(n) {
  const id = n?.startsWith('foto:') ? n.slice(5) : null, [s, ps] = useState(id ? vistas.get(id) ?? null : null)
  useEffect(() => { let vive = true; if (id) datos.foto(id).then(x => { if (x) vistas.set(id, x); vive && ps(x ?? null) }); return () => { vive = false } }, [id]); return id ? s : n ? `./img/${n}.webp` : null
}
export const Img = ({ n, c = '', pronto }) => { const s = useImagen(n), propia = n?.startsWith('foto:'); return <span class={'img ' + (propia ? 'propia ' : '') + c}>{s && <img src={s} alt="" loading={pronto ? 'eager' : 'lazy'} decoding="async" draggable={false} />}</span> }
const reduce = async a => { const b = await createImageBitmap(a), k = Math.min(1, 1300 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82) }
/** Guarda fotos del carrete en el aparato. a: el área a la que pertenecen o «suelta» si solo sirve de portada. */
export async function sube(e, a) { const l = [...e.target.files], r = []; e.target.value = ''; for (const x of l) { try { const id = datos.nuevoId('imagen'); await datos.ponFoto(id, await reduce(x)); datos.pon({ id, k: 'imagen', a, c: Date.now() + r.length }); r.push('foto:' + id) } catch { aviso('Esa imagen no se puede leer') } } if (r.length) aviso(r.length === 1 ? 'Foto añadida' : `${r.length} fotos añadidas`); return r }
export const Subir = ({ a, c = 'boton', children, alSubir, uno }) => <label class={c}>{children}<input type="file" accept="image/*" multiple={!uno} class="oculto" onChange={async e => { const r = await sube(e, a); r.length && alSubir?.(r) }} /></label>
export function eligeImagen(t, pon) {
  abreHoja({ t, c: <div class="formulario"><Subir a="suelta" uno c="boton lleno" alSubir={r => { pon(r[0]); cierraHoja() }}><Icono n="foto" t={20} />Elegir de mis fotos</Subir><div class="galeria">{IMAGENES.map(n => <button key={n} aria-label={'Imagen ' + n} onClick={() => { pon(n); cierraHoja(); aviso('Imagen cambiada') }}><Img n={n} /></button>)}</div></div> })
}

// ——— Ajustes del tablero ———
const A = () => datos.uno('ajustes') ?? { id: 'ajustes', k: 'ajustes' }, ponA = c => datos.pon({ ...A(), ...c })
export const palabrasDe = a => a?.palabras?.length || a?.palOk ? a.palabras : PALABRAS
const textoVision = (a, z) => a?.vision?.[z] || MOOD[z]?.v || ''
export const corto = m => m.tipo === 'hitos' ? '' : m.src === 'asignatura' && !m.fin ? 'Todo aprobado' : m.tipo === 'suelo' ? `${num(m.fin)} o más` : cifra(m, m.fin) + (m.tipo === 'mes' && !/mes/i.test(m.t) ? ' al mes' : m.src === 'movil' ? ' al día' : '')

function Palabras() {
  const [t, pt] = useState(''), P = palabrasDe(A()), pon = l => ponA({ palabras: l, palOk: 1 })
  return <div class="formulario"><p class="sub">Cómo quieres que se sienta tu {AÑO}. Toca una para quitarla.</p><div class="palabras">{P.map(x => <button key={x} onClick={() => pon(P.filter(y => y !== x))} aria-label={'Quitar ' + x}>{x}<Icono n="x" t={14} /></button>)}</div><form class="anade" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (x && !P.includes(x)) pon([...P, x]); pt('') }}><input value={t} onInput={e => pt(e.target.value)} placeholder="Otra palabra" aria-label="Nueva palabra" /><button class="redondo" aria-label="Añadir palabra" disabled={!t.trim()}><Icono n="mas" /></button></form></div>
}
function Frases() {
  const [t, pt] = useState(''), P = A().frases ?? [], pon = l => ponA({ frases: l })
  return <div class="formulario"><p class="sub">Las tuyas salen mezcladas con las de la app, una distinta cada día.</p><form class="anade" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (x) pon([x, ...P]); pt('') }}><input value={t} onInput={e => pt(e.target.value)} placeholder="Escribe una frase que te mueva" aria-label="Nueva frase" /><button class="redondo" aria-label="Añadir frase" disabled={!t.trim()}><Icono n="mas" /></button></form>{P.length > 0 && <ul class="lineas">{P.map(x => <li key={x}><span>{x}</span><button class="redondo" aria-label="Quitar frase" onClick={() => pon(P.filter(y => y !== x))}><Icono n="x" t={18} /></button></li>)}</ul>}</div>
}
const editaPalabras = () => abreHoja({ t: 'Mis palabras', c: Palabras }), editaFrases = () => abreHoja({ t: 'Mis frases', c: Frases })
const edita = () => abreHoja({ t: 'Mi tablero', c: <div class="opciones"><button class="opcion" onClick={() => eligeImagen('Mi foto', n => ponA({ portada: n }))}><Icono n="imagen" />Cambiar mi foto</button><button class="opcion" onClick={editaPalabras}><Icono n="corazon" />Mis palabras</button><button class="opcion" onClick={editaFrases}><Icono n="frase" />Mis frases</button><button class="opcion" onClick={nuevaZona}><Icono n="mas" />Añadir otra parte de mi vida</button><label class="opcion"><Icono n="foto" />Cargar un tablero guardado<input type="file" accept=".json,application/json" class="oculto" onChange={async e => { await traeCopia(e); cierraHoja() }} /></label></div> })
/** Trae una copia de un archivo. */
export async function traeCopia(e) {
  const x = e.target.files[0]; e.target.value = ''; const c = x && leeCopia(await x.text()); if (!c) return x && aviso('Ese archivo no es una copia de Rumbo'); const n = await pontodo(c); aviso(c.tablero ? 'Tu tablero ya está puesto' : `${n} apuntes recuperados`)
}
const ajena = n => !n || n.startsWith('foto:vb-')
/** Junta los apuntes sin pisar los tuyos. Un tablero nuevo cambia las fotos que vinieron con el anterior («vb-»), nunca las que has puesto tú. */
export async function pontodo(c, plan = []) {
  await Promise.all(Object.entries(c.fotos ?? {}).map(([k, v]) => v && datos.ponFoto(k, v))); datos.junta(plan); const n = datos.junta(c.regs), t = c.tablero; if (!t) return n
  for (const m of datos.de('meta')) if (t.metas?.[m.pl] && ajena(m.img)) datos.cambia(m.id, { img: t.metas[m.pl] })
  const a = A(); ponA({ ...(ajena(a.portada) && t.portada ? { portada: t.portada } : {}), ...(!a.palOk && t.palabras ? { palabras: t.palabras, palOk: 1 } : {}), vision: { ...(t.vision ?? {}), ...(a.vision ?? {}) } })
  for (const i of datos.de('imagen').filter(i => i.id.startsWith('vb-') && !c.fotos[i.id])) datos.quita(i.id)
  for (const k of await datos.fotos()) if (k.startsWith('vb-') && !c.fotos[k]) await datos.quitaFoto(k); return n
}
function verFoto(i) { const n = 'foto:' + i.id; abreHoja({ t: 'Foto', c: <div class="formulario"><Img n={n} c="grande" pronto /><div class="acciones izq"><button class="boton" onClick={() => { ponA({ portada: n }); cierraHoja(); aviso('Ahora es tu foto central') }}>Ponerla en el centro</button><button class="boton" onClick={() => borra(i.id, 'Foto quitada')}>Quitar</button></div></div> }) }
function nuevaZona() {
  const C = () => { const D = useDatos(), faltan = AMBITOS.filter(z => !D.uno('ajustes')?.zonas?.includes(z.id) && !D.de('meta').some(m => m.a === z.id) && !D.de('imagen').some(i => i.a === z.id)), [t, pt] = useState('')
    return <form class="formulario" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; datos.pon({ k: 'mood', t: t.trim() }); cierraHoja() }}>{faltan.length > 0 && <div class="elige">{faltan.map(z => <button type="button" onClick={() => { ponA({ zonas: [...(A().zonas ?? []), z.id] }); cierraHoja() }}>{z.t}</button>)}</div>}<div class="campo"><label for="mo-t">O escribe la tuya</label><input id="mo-t" value={t} onInput={e => pt(e.target.value)} placeholder="Mi casa, viajes, estilo, oficina…" /></div><div class="acciones"><button class="boton lleno" disabled={!t.trim()}>Añadir</button></div></form> }
  abreHoja({ t: 'Otra parte de mi vida', c: C })
}

// ——— El tablero: tú en el centro y cada parte de tu vida en su recuadro ———
const COLUMNA = { negocios: 0, estudios: 0, relaciones: 1, mente: 1, cuerpo: 2, dinero: 2, atencion: 2 }
export function Vision({ D, f }) {
  const a = D.uno('ajustes') ?? {}, M = [...D.de('meta')].sort((x, y) => (y.foco ?? 0) - (x.foco ?? 0) || x.o - y.o), F = [...D.de('imagen')].sort((x, y) => (x.c ?? 0) - (y.c ?? 0)), dia = f < INI ? 0 : dif(INI, f > FIN ? FIN : f) + 1, tot = dif(INI, FIN) + 1, falta = dif(f, INI), V = victorias(D, f)
  const Z = [...AMBITOS.map(z => ({ id: z.id, t: z.t, base: 1 })).filter(z => M.some(m => m.a === z.id) || F.some(i => i.a === z.id) || a.zonas?.includes(z.id)), ...(F.some(i => i.a === 'tablero') ? [{ id: 'tablero', t: 'Más de mi vida', suelta: 1 }] : []), ...[...D.de('mood')].sort((x, y) => (x.o ?? 9) - (y.o ?? 9)).map(m => ({ id: m.id, t: m.t, m }))]
  const cols = [[], [], []], anchas = Z.filter(z => !(z.id in COLUMNA)); for (const z of Z) if (z.id in COLUMNA) cols[COLUMNA[z.id]].push(z)
  const zona = z => <Zona key={z.id} z={z} D={D} f={f} a={a} M={M.filter(m => m.a === z.id)} F={F.filter(i => i.a === z.id)} orden={z.id in COLUMNA ? Z.indexOf(z) + 1 : undefined} />
  return <div class="panel"><header class="cab"><div><h1>Mi visión</h1><p>{falta > 0 ? falta === 1 ? 'Empieza mañana' : `Empieza en ${falta} días` : f > FIN ? 'Año completado' : `Día ${dia} de ${tot}`}</p></div><div class="acciones"><button class="boton vidrio" onClick={edita}>Editar</button><a class="boton lleno" href="#/ver"><Icono n="ver" t={20} />Verla entera</a></div></header>
    <div class="tablon">{cols.map((c, i) => <div key={i}>{i === 1 && <Carta c="yo" style={{ order: 0 }}><Img n={a.portada ?? 'numeros'} pronto c={a.portada ? 'llena-y' : ''} /><span class="velo-y" /><div class="yo-x"><h2>{a.nombre ? `${a.nombre}, este es tu ${AÑO}` : `Este es tu ${AÑO}`}</h2><div class="palabras-y">{palabrasDe(a).map(x => <button key={x} onClick={editaPalabras}>{x}</button>)}</div>{!a.portada && <button class="boton lleno" onClick={() => eligeImagen('Mi foto', n => ponA({ portada: n }))}><Icono n="foto" t={20} />Poner mi foto</button>}</div></Carta>}{c.map(zona)}</div>)}</div>
    {anchas.map(zona)}
    <Carta t="Victorias" der={V.length > 0 && <span class="cuenta">{V.length}</span>}>{V.length ? <ul class="victorias">{V.slice(0, 12).map(v => <li key={v.t + v.s}><Icono n={v.n} t={22} /><strong>{v.t}</strong><em>{v.s}{v.f ? ` · ${diaCorto(v.f)}` : ''}</em></li>)}</ul> : <p class="nota">Cada paso que termines y cada hábito que aguantes se cuelga aquí.</p>}</Carta>
  </div>
}
/** Una parte de la vida: cómo se ve en diciembre, sus metas con la cifra y sus fotos. */
function Zona({ z, D, f, a, M, F, orden }) {
  const [todo, pt] = useState(false), P = [...M.map(m => ({ m })), ...F.map(i => ({ i }))], tope = z.base ? 5 : 12, l = todo ? P : P.slice(0, tope), frase = z.base ? textoVision(a, z.id) : z.m?.v ?? '', ponV = v => z.base ? ponA({ vision: { ...(A().vision ?? {}), [z.id]: v.trim() } }) : datos.cambia(z.id, { v: v.trim() }), larga = z.base && l.length % 2 === 1
  return <Carta c={'zona' + (orden === 1 ? ' primera' : '') + (z.base ? '' : ' album')} t={z.t} style={{ order: orden }} der={<span class="fila-b">{z.m && <button class="redondo" aria-label={`Quitar ${z.t}`} onClick={() => borra(z.id, 'Quitado del tablero')}><Icono n="x" t={18} /></button>}{P.length > 0 && <Subir a={z.id} c="redondo"><Icono n="foto" t={20} /><span class="oculto">Añadir fotos a {z.t}</span></Subir>}</span>}>
    {!z.suelta && <Texto filas={1} v={frase} pon={ponV} placeholder="¿Cómo se ve en diciembre?" aria-label={`Mi visión de ${z.t}`} />}
    <div class="piezas">{l.map(({ m, i }, j) => m ? <a key={m.id} class={larga && !j ? 'larga' : ''} href={'#/meta/' + m.id}><Img n={imagenDe(m)} /><em>{corto(m) ? m.t : `${m.h?.length ?? 0} pasos`}</em><strong>{corto(m) || m.t}</strong><span class="via"><i style={{ width: Math.min(1, estado(D, m, f).p) * 100 + '%' }} /></span></a> : <button key={i.id} class={larga && !j ? 'larga' : ''} aria-label="Ver foto" onClick={() => verFoto(i)}><Img n={'foto:' + i.id} /></button>)}
      {!P.length && <Subir a={z.id} c="mas-f"><Icono n="foto" t={20} />Añadir fotos</Subir>}{P.length > tope && <button class="mas-f" onClick={() => pt(!todo)}>{todo ? 'Ver menos' : `Ver ${P.length - tope} más`}</button>}</div></Carta>
}
export const Volver = ({ a }) => <button class="redondo sobre" aria-label="Volver" onClick={() => history.length > 1 ? history.back() : ve(a)}><Icono n="izq" /></button>

// ——— Mi visión a pantalla completa ———
export function Ver({ D, f }) {
  const a = D.uno('ajustes') ?? {}, M = [...D.de('meta')].sort((x, y) => (y.foco ?? 0) - (x.foco ?? 0) || x.o - y.o), S = [{ n: a.portada ?? 'numeros', p: `Mi ${AÑO}`, t: palabrasDe(a).slice(0, 4).join('. ') + '.' }, ...M.map(m => ({ n: imagenDe(m), p: corto(m) ? m.t : 'Mi meta', t: corto(m) || m.t, x: porque(m) })), { n: 'puerta', p: 'Y ahora, a por hoy', t: fraseDe(f, a.frases), fin: 1 }]
  const [i, pi] = useState(0), [para, pp] = useState(false), t0 = useRef(0), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, s = S[Math.min(i, S.length - 1)], ult = i >= S.length - 1, sal = () => history.length > 1 ? history.back() : ve('#/inicio'), va = d => pi(x => Math.max(0, Math.min(S.length - 1, x + d)))
  useEffect(() => { if (para || ult || quieto) return; const x = setTimeout(() => va(1), 5200); return () => clearTimeout(x) }, [i, para, ult])
  useEffect(() => { const k = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); va(1) } if (e.key === 'ArrowLeft') va(-1); if (e.key === 'Escape') sal() }; addEventListener('keydown', k); document.documentElement.classList.add('con-hoja'); return () => { removeEventListener('keydown', k); document.documentElement.classList.remove('con-hoja') } }, [])
  return <div class={'ver' + (para ? ' para' : '')} role="region" aria-roledescription="presentación" aria-label="Mi visión" onPointerDown={() => { t0.current = Date.now(); pp(true) }} onPointerCancel={() => pp(false)} onPointerUp={e => { pp(false); if (e.target.closest('a,button') || Date.now() - t0.current > 350) return; const b = e.currentTarget.getBoundingClientRect(); va(e.clientX - b.left < b.width * .32 ? -1 : 1) }}>
    <Img key={s.n + i} n={s.n} pronto />{S[i + 1] && <span class="previa"><Img n={S[i + 1].n} pronto /></span>}
    <div class="tramos" aria-hidden="true">{S.map((_, j) => <i class={j < i ? 'ya' : j === i ? 'va' : ''}><b key={j === i ? i : 'q'} /></i>)}</div><button class="redondo sobre der" aria-label="Cerrar" onClick={sal}><Icono n="x" /></button>
    <div class="ver-x" key={i} aria-live="polite"><p>{s.p}</p><h1>{s.t}</h1>{s.x && <em>{s.x}</em>}{s.fin && <a class="boton lleno ancho" href="#/inicio">Empezar el día</a>}</div></div>
}
