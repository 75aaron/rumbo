// Toda la lógica sin pantalla. D da acceso a los datos: D.uno(id), D.de(tipo), D.del(tipo, fecha).
import { AMBITOS, PIERNA } from './ambitos.js'
import { suma, dif, dow, lunes, semana, mes, mesAntes, diasMes, trim, parteTrim, may, nombreDia } from './fecha.js'
export const AÑO = 2027, INI = AÑO + '-01-01', FIN = AÑO + '-12-31'
export const cero1 = x => Math.max(0, Math.min(1, x)), media = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null
const N = {}; export const num = (x, d = 0) => (N[d] ??= new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, useGrouping: 'always' })).format(x).replace('-', '−')
/** «1 libro», «2 libros», «12 €»: con un 1 justo, la unidad pasa a singular. */
const RARAS = { cierres: 'cierre', meses: 'mes', seguidores: 'seguidor', suscriptores: 'suscriptor' }
const una = u => u.replace(/^\p{L}+/u, x => RARAS[x] ?? x.replace(/(?<=\p{L}{2}[ao])s$/u, ''))
export const cifra = (m, x) => { if (m.uni === '€') return num(x) + ' €'; const n = num(x, m.dec ?? 0); return n + (m.uni ? ' ' + (n === '1' ? una(m.uni) : m.uni) : '') }

// ——— Metas ———
const enAño = (D, k, f) => D.de(k).filter(r => r.f >= INI && r.f <= f)
/** La cifra de una meta a día de hoy, o null si todavía no hay ningún dato. */
export function valor(D, m, f) {
  const hasta = k => D.de(k).filter(r => r.f <= f)
  switch (m.src) {
    case 'peso': { const r = hasta('peso').sort((a, b) => a.f < b.f ? 1 : -1); if (!r.length) return null; return media(r.filter(x => x.f > suma(f, -7)).map(x => x.v)) ?? r[0].v }
    case 'movil': return media(hasta('chequeo').filter(r => r.f > suma(f, -14) && r.movil != null).map(r => r.movil))
    case 'ingreso': return deMes(D.de('ingreso'), f)
    case 'ahorro': return hasta('ahorro').reduce((s, r) => s + r.v, 0)
    case 'inversion': return new Set(enAño(D, 'inversion', f).filter(r => r.tesis?.trim()).map(r => mes(r.f))).size
    case 'video': { const r = hasta('video').filter(x => x.vis != null).sort((a, b) => a.f < b.f ? 1 : -1).slice(0, 10); return r.length < 3 ? null : r.filter(x => x.vis >= m.fin).length / r.length }
    case 'asignatura': { const a = D.de('asignatura'); return a.length ? a.filter(x => x.ok).length : null }
    case 'libro': return enAño(D, 'libro', f).length
    case 'contacto': return enAño(D, 'contacto', f).length
    case 'cierre': return enAño(D, 'cierre', f).length
  }
  if (m.tipo === 'hitos') return null
  const r = hasta('valor').filter(x => x.m === m.id)
  if (m.tipo === 'mes') return deMes(r, f)
  if (m.tipo === 'cuenta') return r.reduce((s, x) => s + x.v, 0)
  return r.sort((a, b) => a.f < b.f ? 1 : a.f > b.f ? -1 : b.u - a.u)[0]?.v ?? null
}
const deMes = (r, f) => r.filter(x => mes(x.f) === mes(f) && x.f <= f).reduce((s, x) => s + x.v, 0)
/** Parte del camino (0 a 1) que tocaría llevar hoy, según el reparto por trimestres de la meta. */
export function parteEsperada(m, f) {
  if (f < INI) return 0; if (f >= FIN) return 1
  const q = m.q ?? [.25, .5, .75, 1], i = trim(f), a = i ? q[i - 1] : 0; return a + (q[i] - a) * parteTrim(f)
}
const total = (D, m) => m.src === 'asignatura' ? D.de('asignatura').length || m.fin : m.fin
/** Cómo va una meta: v cifra, p avance 0-1, e cifra que tocaría hoy, est: hecha, bien, justo, atras, sin (sin datos) o pre (antes de enero). */
export function estado(D, m, f) {
  const h = m.h ?? [], hechos = h.filter(x => x.ok).length, sig = h.find(x => !x.ok)?.t ?? null, i = f < INI ? 0 : trim(f), fin = total(D, m), v = valor(D, m, f), ini = m.ini ?? 0, pre = f < INI
  const base = { v, sig, hechos, hitos: h.length, fin }
  const nota = (d, a, b) => d >= a ? 'bien' : d >= b ? 'justo' : 'atras'
  if (m.tipo === 'hitos') {
    const p = h.length ? hechos / h.length : 0, tarde = h.filter(x => !x.ok && x.q - 1 < i).length, ya = h.filter(x => x.q - 1 === i), ok = ya.length ? ya.filter(x => x.ok).length / ya.length : 1
    return { ...base, p, e: parteEsperada(m, f), est: p >= 1 ? 'hecha' : pre ? 'pre' : tarde ? 'atras' : parteTrim(f) - ok > .5 ? 'justo' : 'bien', tarde }
  }
  if (m.tipo === 'mes') {
    const T = fin * (m.q ?? [1, 1, 1, 1])[i], d = +f.slice(8), ant = mesAntes(f), r = m.src ? D.de(m.src) : D.de('valor').filter(x => x.m === m.id), va = r.filter(x => mes(x.f) === ant).reduce((s, x) => s + x.v, 0)
    const e = T * d / diasMes(f), nunca = !r.length
    return { ...base, p: cero1(Math.max(v, va) / fin), e, T, va, est: nunca ? pre ? 'pre' : 'sin' : v >= fin ? 'hecha' : pre ? 'pre' : d <= 5 ? va >= T * .95 || v >= e ? 'bien' : 'justo' : nota(e ? v / e : 1, .95, .7) }
  }
  if (m.tipo === 'suelo') { const e = (m.q ?? [1, 1, 1, 1])[i]; return { ...base, p: cero1(v ?? 0), e, est: v == null ? pre ? 'pre' : 'sin' : v >= 1 ? 'hecha' : pre ? 'pre' : nota(v - e, 0, -.2) } }
  // el margen es proporcional a lo que tocaría llevar; el peso tiene algo más porque baila de un día a otro
  const p = v == null || fin === ini ? 0 : cero1((v - ini) / (fin - ini)), pe = parteEsperada(m, f), tol = m.src === 'peso' ? .035 : .01
  return { ...base, p, e: ini + (fin - ini) * pe, pe, est: v == null || !fin ? pre ? 'pre' : 'sin' : p >= 1 ? 'hecha' : pre ? 'pre' : nota(p - pe, -Math.max(tol, Math.min(.03, .08 * pe)), -Math.max(tol * 3, Math.min(.1, .25 * pe))) }
}
export const ESTADOS = { hecha: 'Conseguida', bien: 'En ritmo', justo: 'Justo', atras: 'Por detrás', sin: 'Sin datos', pre: 'Empieza en enero' }
/** La cifra grande y la frase corta que explica el ritmo. */
export function lee(D, m, f, s = estado(D, m, f)) {
  if (m.tipo === 'hitos') return { g: `${s.hechos} de ${s.hitos}`, t: s.tarde ? `${s.tarde} ${s.tarde === 1 ? 'paso atrasado' : 'pasos atrasados'}` : 'pasos hechos' }
  if (m.tipo === 'suelo') return { g: s.v == null ? '—' : num(s.v * 10) + ' de 10', t: s.v == null ? 'Apunta al menos 3 vídeos con sus visitas' : `vídeos pasan de ${num(m.fin)} visitas` }
  if (m.tipo === 'mes') return { g: cifra(m, s.v), t: `este mes · toca llegar a ${cifra(m, Math.round(s.T))}` }
  if (s.v == null) return { g: '—', t: m.src === 'peso' ? 'Apunta tu peso de partida' : m.src === 'asignatura' ? 'Añade tus asignaturas' : 'Todavía sin datos' }
  if (s.est === 'pre' || s.est === 'hecha') return { g: cifra(m, s.v), t: `de ${cifra(m, s.fin)}` }
  const d = Math.abs(s.v - s.e), va = (s.v - s.e) * Math.sign(s.fin - (m.ini ?? 0)) >= 0, poco = d < Math.abs(s.fin - (m.ini ?? 0)) * .01
  return { g: cifra(m, s.v), t: poco ? 'justo en el ritmo' : `${cifra(m, m.dec ? Math.round(d * 10) / 10 : Math.ceil(d))} por ${va ? 'delante' : 'detrás'} del ritmo` }
}

/** El año entero como una subida: lo andado entre todas las metas y lo que tocaría llevar hoy. Las de foco cuentan el doble. */
export function cima(D, f, a) {
  const M = D.de('meta').filter(m => !a || m.a === a); let p = 0, e = 0, w = 0, ok = 0, de = 0
  for (const m of M) { const k = m.foco ? 2 : 1, s = estado(D, m, f); w += k; p += k * s.p; e += k * parteEsperada(m, f); ok += s.hechos; de += s.hitos }
  return { p: w ? p / w : 0, e: w ? e / w : 0, ok, de, n: M.length }
}

// ——— Hábitos ———
export const activo = (h, f) => f >= (h.desde ?? '') && !h.pausa
export function valorHabito(D, h, f) {
  const a = D.uno('marca|' + f + '|' + h.id)?.v ?? null, n = k => D.del(k, f).length || null, c = D.del('chequeo', f)[0]
  const auto = { entreno: () => n('entreno') && 1, video: () => n('video'), contacto: () => n('contacto'), cierre: () => n('cierre') && 1, sueno: () => c?.sueno ?? null, movil: () => c?.movil ?? null }[h.auto]?.() ?? null
  return a == null ? auto : auto == null ? a : Math.max(a, auto)
}
export function hecho(D, h, f) { const v = valorHabito(D, h, f); return v != null && (h.tipo === 'num' ? v >= h.obj : h.tipo === 'max' ? v <= h.obj : v >= 1) }
const enSemana = (D, h, f) => semana(f).filter(x => x < f && hecho(D, h, x)).length
/** ¿Toca hoy? Los de «n veces por semana» tocan hasta que se cumplen; obliga dice si ya no queda margen. */
export function toca(D, h, f) {
  if (!activo(h, f)) return false; if (h.dias) return h.dias.includes(dow(f)); return enSemana(D, h, f) < h.veces || hecho(D, h, f)
}
export const obliga = (D, h, f) => !!h.dias || h.veces - enSemana(D, h, f) >= 8 - dow(f)
/** Cumplidos y previstos entre dos días. El día de hoy solo cuenta si ya está hecho. */
export function cumple(D, h, a, b, hoy = b) {
  let ok = 0, de = 0, n = 0
  for (let f = a > (h.desde ?? '') ? a : h.desde; f <= b; f = suma(f, 1)) { const si = hecho(D, h, f); if (h.dias) { if (h.dias.includes(dow(f)) && (f < hoy || si)) { de++; if (si) ok++ } } else { n++; if (si) ok++ } }
  if (!h.dias) { de = Math.round(h.veces * n / 7); if (b >= hoy && ok < de) de = Math.max(ok, de - 1); ok = Math.min(ok, de) }
  return { ok, de }
}
export const constancia = (D, h, f, dias = 28) => { const c = cumple(D, h, suma(f, 1 - dias), f); return c.de ? c.ok / c.de : null }
/** Veces que se ha hecho en total: con unas 60 repeticiones suele empezar a salir solo. */
export const veces = (D, h, f) => { let n = 0; for (let x = h.desde ?? f; x <= f; x = suma(x, 1)) if (hecho(D, h, x)) n++; return n }
/** Días seguidos cumpliendo, sin contar los que no tocaban. Hoy solo suma. */
export function racha(D, h, f) { let n = hecho(D, h, f) ? 1 : 0; for (let x = suma(f, -1), i = 0; i < 400 && x >= (h.desde ?? f); x = suma(x, -1), i++) { if (hecho(D, h, x)) n++; else if (!h.dias || h.dias.includes(dow(x))) break } return n }
/** ¿Falló la última vez que tocaba? */
export function fallo(D, h, f) { if (!h.dias) return false; for (let x = suma(f, -1), i = 0; i < 7 && x >= (h.desde ?? f); x = suma(x, -1), i++) if (h.dias.includes(dow(x))) return !hecho(D, h, x); return false }

// ——— Puntos del día: 55 hábitos, 30 las tres importantes, 15 registro y cierre ———
const peso = a => AMBITOS.find(x => x.id === a)?.p ?? 1
export function puntos(D, f) {
  let ok = 0, de = 0
  for (const h of D.de('habito')) if (toca(D, h, f)) { const si = hecho(D, h, f); if (!si && !obliga(D, h, f)) continue; const w = peso(h.a), v = valorHabito(D, h, f); de += w; ok += si ? w : h.tipo === 'num' && v ? w * .8 * cero1(v / h.obj) : 0 }
  const top = D.del('tarea', f).filter(t => t.top), t = top.filter(x => x.ok).length / Math.max(1, top.length), c = D.del('chequeo', f)[0], j = D.del('cierre', f)[0]
  const hab = de ? 55 * ok / de : 0, imp = 30 * t, reg = (c?.sueno != null || c?.energia != null ? 7.5 : 0) + (j ? 7.5 : 0)
  return { total: Math.round(hab + imp + reg), hab: Math.round(hab), imp: Math.round(imp), reg: Math.round(reg) }
}
/** Del 0 al 1 por ámbito: 60 % lo que has cumplido en 7 días, 40 % cómo van sus metas. null si no hay nada que medir. */
export function balance(D, f) {
  return AMBITOS.map(a => {
    let ok = 0, de = 0; for (const h of D.de('habito')) if (h.a === a.id && activo(h, f)) { const c = cumple(D, h, suma(f, -6), f); ok += c.ok; de += c.de }
    const g = D.de('meta').filter(m => m.a === a.id).map(m => estado(D, m, f)).filter(s => !['sin', 'pre'].includes(s.est)).map(s => s.est === 'hecha' ? 1 : { bien: 1, justo: .75, atras: .35 }[s.est])
    const h = de ? ok / de : null, m = media(g); return { ...a, h, m, p: h == null ? m : m == null ? h : .6 * h + .4 * m }
  })
}
/** Media de puntos de cada semana del año, desde la del 1 de enero. */
export function semanasAño(D, f, desde) {
  const r = []; for (let l = lunes(INI); l <= FIN; l = suma(l, 7)) { const d = semana(l).filter(x => x >= INI && x <= FIN && x >= desde && x < f); r.push({ l, p: d.length ? Math.round(media(d.map(x => puntos(D, x).total))) : null, es: f >= l && f <= suma(l, 6) }) }
  return r
}

// ——— Entrenos ———
const conEj = (D, n, antes) => D.de('entreno').filter(e => e.s?.[n]?.length && (!antes || e.f < antes)).sort((a, b) => a.f < b.f ? 1 : -1)
export const ultima = (D, n, antes) => conEj(D, n, antes)[0]
/** Doble progresión: primero se llega al máximo de repeticiones en todas las series y entonces se sube el peso. */
export function sugiere(D, ej, antes) {
  const u = ultima(D, ej.n, antes); if (!u) return null
  const s = u.s[ej.n], kg = Math.max(...s.map(x => x[0] || 0)), a = s.filter(x => (x[0] || 0) === kg)
  if (s.length >= ej.s && s.every(x => (x[0] || 0) === kg && x[1] >= ej.r[1])) return kg ? { kg: kg + (PIERNA.test(ej.n) ? 5 : 2.5), rep: ej.r[0], sube: true } : { kg: 0, rep: ej.r[1] + 1, sube: true }
  return { kg, rep: Math.min(ej.r[1], Math.min(...a.map(x => x[1])) + 1), sube: false }
}
/** Kilos movidos en un entreno: peso por repeticiones de todas las series. */
export const kilos = e => Object.values(e.s ?? {}).flat().reduce((s, [k, r]) => s + (k || 0) * r, 0)
export const fuerza = (kg, r) => kg * (1 + r / 30)
export const marcas = (D, n) => conEj(D, n).reverse().map(e => ({ f: e.f, v: Math.max(...e.s[n].map(x => fuerza(x[0] || 0, x[1]))) }))
/** Kilos por semana según la recta que mejor se ajusta a los últimos días. */
export function ritmoPeso(D, f, dias = 28) {
  const r = D.de('peso').filter(x => x.f > suma(f, -dias) && x.f <= f); if (r.length < 3 || dif(r.map(x => x.f).sort()[0], f) < 10) return null
  const x = r.map(p => dif(f, p.f)), y = r.map(p => p.v), mx = media(x), my = media(y), d = x.reduce((s, a) => s + (a - mx) ** 2, 0); return d ? 7 * x.reduce((s, a, i) => s + (a - mx) * (y[i] - my), 0) / d : null
}

// ——— Trading, en R: 1 R es lo que se arriesga en cada operación ———
export function trading(ops) {
  const o = [...ops].sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.u - b.u), g = o.filter(x => x.v > 0), p = o.filter(x => x.v < 0), sg = g.reduce((s, x) => s + x.v, 0), sp = -p.reduce((s, x) => s + x.v, 0)
  let a = 0, max = 0, cae = 0; const c = o.map(x => { a += x.v; max = Math.max(max, a); cae = Math.max(cae, max - a); return a })
  return { n: o.length, gana: o.length ? g.length / o.length : 0, media: media(o.map(x => x.v)) ?? 0, pf: sp ? sg / sp : null, total: sg - sp, cae, plan: o.length ? o.filter(x => x.plan).length / o.length : 0, curva: c, lista: o }
}

// ——— Entrenador: qué merece atención ahora, lo más urgente primero ———
export function consejos(D, f, hora) {
  const r = [], di = (p, a, t, x, ir) => r.push({ p, a, t, x, ir }), metas = D.de('meta'), hay = src => metas.find(m => m.src === src), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`
  if (f < INI) { const n = dif(f, INI); di(30, null, n === 1 ? 'Mañana empieza 2027' : `Faltan ${n} días para 2027`, 'Usa estos días de ensayo: rellena un día completo y ajusta los horarios que no encajen. Los puntos del año empiezan el 1 de enero.', '#/semana') }
  const hoyOp = D.del('operacion', f); if (hoyOp.filter(o => o.v < 0).length >= 2) di(98, 'dinero', 'Dos pérdidas hoy: se acabó operar', 'Es tu regla. El mercado abre mañana otra vez; tu cuenta solo sigue si la cuidas.', '#/registro/operacion')
  for (const e of D.de('examen')) { const n = dif(f, e.f); if (!e.hecho && n >= 0 && n <= 14) di(n <= 3 ? 92 : 70, 'estudios', n === 0 ? `Hoy: ${e.t}` : n === 1 ? `Mañana: ${e.t}` : `${n} días para ${e.t}`, n <= 3 ? 'Hoy solo repaso y preguntas de examen. Nada nuevo a última hora.' : 'Un bloque de 25 minutos hoy vale más que cuatro horas la víspera.', '#/registro/examen') }
  for (const m of metas) { const s = estado(D, m, f); if (s.est !== 'atras') continue; const l = lee(D, m, f, s); di(m.foco ? 84 : 52, m.a, `${m.t}: ${l.t}`, s.sig ? `Siguiente paso: ${s.sig.charAt(0).toLowerCase() + s.sig.slice(1)}.` : m.si, '#/meta/' + m.id) }
  for (const h of D.de('habito')) {
    if (!activo(h, f) || hecho(D, h, f) || !toca(D, h, f)) continue
    if (h.auto === 'entreno' && h.dias) { const s = semana(f), van = s.filter(x => hecho(D, h, x)).length, faltan = h.dias.length - van, quedan = 8 - dow(f); if (faltan > 0 && faltan >= quedan) { di(74, h.a, `${pl(faltan, 'entreno pendiente', 'entrenos pendientes')} y ${pl(quedan, 'día', 'días')} de semana`, 'Si hoy vas mal de tiempo, haz solo los dos primeros ejercicios. Cuenta igual.', '#/registro/entreno'); continue } }
    if (fallo(D, h, f)) di(56 + peso(h.a), h.a, `${h.t}: la última vez se quedó sin hacer`, 'Un fallo no cambia nada. Dos seguidos empiezan una costumbre: hoy es el día que cuenta.', '#/hoy')
    else if (f >= INI && !h.dias && obliga(D, h, f)) di(66, h.a, `${h.t}: ya no queda margen esta semana`, `Te faltan ${h.veces - enSemana(D, h, f)} y quedan ${pl(8 - dow(f), 'día', 'días')}.`, '#/hoy')
  }
  const mp = hay('peso'); if (mp) {
    const u = D.de('peso').map(x => x.f).filter(x => x <= f).sort().pop(), v = ritmoPeso(D, f), sube = mp.fin > (mp.ini ?? 0)
    if (!u) di(68, 'cuerpo', 'Apunta tu peso de partida', 'En ayunas, después de ir al baño. Con dos o tres veces por semana basta.', '#/registro/peso')
    else if (dif(u, f) >= 7) di(50, 'cuerpo', `Hace ${dif(u, f)} días que no apuntas el peso`, 'Sin ese dato no se puede saber si estás comiendo suficiente.', '#/registro/peso')
    else if (sube && v != null && v < .04) di(72, 'cuerpo', 'Tu peso lleva semanas casi parado', 'Para ganar músculo hace falta comer algo más de lo que gastas: suma unas 200 o 300 kcal al día y vuelve a mirarlo en dos semanas.', '#/meta/' + mp.id)
    else if (sube && v != null && v > (mp.ini ?? 60) * .006) di(48, 'cuerpo', `Subes ${num(v, 1)} kg por semana: es rápido`, 'A ese ritmo una parte será grasa. Recorta un poco las cantidades.', '#/meta/' + mp.id)
  }
  const s5 = D.de('chequeo').filter(c => c.f > suma(f, -5) && c.f <= f && c.sueno != null).map(c => c.sueno); if (s5.length >= 3 && media(s5) < 7) di(62, 'cuerpo', `Duermes ${num(media(s5), 1)} h de media`, 'Con menos de 7 horas rindes peor en clase, en el gym y operando. Hoy, móvil fuera de la habitación a las 23:00.', '#/progreso')
  const o10 = trading(D.de('operacion')).lista.slice(-10), fuera = o10.filter(o => !o.plan).length; if (o10.length >= 5 && fuera / o10.length > .2) di(73, 'dinero', `${fuera} de tus últimas ${o10.length} operaciones, fuera de plan`, 'El problema no es el mercado, son esas entradas. Relee tus reglas antes de la próxima.', '#/registro/operacion')
  if (f >= INI && hay('inversion') && +f.slice(8) >= 5 && !D.de('inversion').some(i => mes(i.f) === mes(f))) di(44, 'dinero', 'Este mes todavía no hay aportación', 'Empieza por la tesis: qué, por qué y qué tendría que pasar para reconocer que te equivocas.', '#/registro/inversion')
  if (hay('asignatura') && !D.de('asignatura').length) di(58, 'estudios', 'Añade tus asignaturas de este curso', 'Con las fechas de examen, la app te avisa dos semanas antes.', '#/registro/asignatura')
  const d = dow(f), sem = d === 1 ? lunes(suma(f, -1)) : lunes(f); if ((d === 7 && hora >= 12 || d === 1) && sem >= lunes(INI) && !D.uno('revision|' + sem)) di(76, 'mente', 'Toca la revisión de la semana', 'Diez minutos: qué funcionó, qué cambias y las tres cosas de la semana que viene.', '#/revision/' + sem)
  if (!D.del('tarea', f).some(t => t.top)) di(hora < 14 ? 54 : 38, null, 'Elige tus tres importantes de hoy', 'Si solo salieran esas tres cosas, el día ya habría valido la pena.', '#/hoy')
  const ay = suma(f, -1); if (ay >= INI && puntos(D, ay).total >= 80) di(20, null, `Ayer, ${puntos(D, ay).total} puntos`, `Un ${nombreDia(ay)} así repetido es lo que mueve el año.`, '#/progreso')
  return r.sort((a, b) => b.p - a.p)
}

/** Lo ya conseguido, lo más reciente primero: metas cumplidas, pasos hechos, hábitos que aguantan y días redondos. */
export function victorias(D, f) {
  const r = [], pon = (t, s, n, d) => r.push({ t, s, n, f: d ?? '' })
  for (const m of D.de('meta')) { if (estado(D, m, f).est === 'hecha') pon(m.t, 'Meta conseguida', 'trofeo', f); for (const x of m.h ?? []) if (x.ok) pon(x.t, m.t, 'si', typeof x.ok === 'string' ? x.ok : '') }
  for (const h of D.de('habito')) { const n = veces(D, h, f), k = [100, 60, 30, 14, 7].find(x => n >= x); if (k) pon(h.t, k >= 60 ? `${k} veces: ya es tuyo` : `${k} veces hecho`, 'rayo') }
  const d = [...new Set(D.de('marca').map(x => x.f))].filter(x => x <= f && puntos(D, x).total >= 85), n = d.length; if (n) pon(n === 1 ? 'Un día redondo' : `${n} días redondos`, '85 puntos o más', 'estrella', d.sort().at(-1))
  return r.sort((a, b) => a.f < b.f ? 1 : a.f > b.f ? -1 : 0)
}

/** Texto con los números del periodo para pegarlo en Claude y hacer juntos la revisión. */
export function resumen(D, f, dias = 30) {
  const a = suma(f, 1 - dias), l = [`Revisión de mis últimos ${dias} días (hasta el ${f}). Mis prioridades de 2027 son negocios, cuerpo, dinero y estudios.`, '', 'METAS']
  for (const m of D.de('meta')) { const s = estado(D, m, f), x = lee(D, m, f, s); l.push(`- ${m.t} (${m.foco ? 'foco, ' : ''}${ESTADOS[s.est].toLowerCase()}): ${x.g}, ${x.t}. Meta: ${m.tipo === 'hitos' ? s.hitos + ' pasos' : cifra(m, s.fin)}.${s.sig ? ' Siguiente paso: ' + s.sig + '.' : ''}`) }
  l.push('', 'HÁBITOS'); for (const h of D.de('habito')) if (activo(h, f)) { const c = cumple(D, h, a, f); if (c.de) l.push(`- ${h.t}: ${c.ok} de ${c.de}`) }
  const c = D.de('chequeo').filter(x => x.f >= a && x.f <= f), z = k => { const v = media(c.filter(x => x[k] != null).map(x => x[k])); return v == null ? 'sin datos' : num(v, 1) }
  l.push('', `CÓMO ESTOY: sueño ${z('sueno')} h, energía ${z('energia')}/5, foco ${z('foco')}/5, ánimo ${z('animo')}/5, móvil ${z('movil')} h al día`)
  const t = trading(D.de('operacion').filter(o => o.f >= a && o.f <= f)); if (t.n) l.push(`TRADING: ${t.n} operaciones, ${num(t.total, 1)} R, ${num(t.gana * 100)} % ganadoras, ${num(t.plan * 100)} % según plan`)
  const j = D.de('cierre').filter(x => x.f >= a && x.f <= f && x.mal).map(x => x.mal); if (j.length) l.push('', 'LO QUE HA FALLADO SEGÚN MI DIARIO', ...j.slice(-8).map(x => '- ' + x))
  l.push('', 'Actúa como un entrenador exigente pero justo. 1) Dime qué dos cosas están moviendo mi año y cuáles me estoy contando. 2) Qué meta debería pausar o bajar. 3) Qué tres cambios concretos hago el mes que viene, con día y hora. Sé breve y no me hagas la pelota.')
  return l.join('\n')
}
export { may }
