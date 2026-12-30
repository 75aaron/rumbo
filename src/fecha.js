// Fechas como texto «2027-01-31», siempre en la hora del aparato. El día cambia a las 3:00: lo que se apunta a medianoche cuenta para el día que termina.
const dd = n => String(n).padStart(2, '0')
export const iso = d => `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`
export const fecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d, 12) }
export const ahora = () => new Date()
export const hoy = (d = ahora()) => iso(new Date(d.getTime() - 3 * 36e5))
export const suma = (f, n) => { const d = fecha(f); d.setDate(d.getDate() + n); return iso(d) }
const utc = f => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) }
export const dif = (a, b) => Math.round((utc(b) - utc(a)) / 864e5)
/** 1 = lunes … 7 = domingo */
export const dow = f => fecha(f).getDay() || 7
export const lunes = f => suma(f, 1 - dow(f))
export const semana = f => Array.from({ length: 7 }, (_, i) => suma(lunes(f), i))
export const mes = f => f.slice(0, 7)
export const diasMes = f => new Date(+f.slice(0, 4), +f.slice(5, 7), 0).getDate()
export const mesAntes = f => mes(suma(f.slice(0, 8) + '01', -1))
export const trim = f => Math.floor((+f.slice(5, 7) - 1) / 3)
export const iniTrim = (a, t) => `${a}-${dd(t * 3 + 1)}-01`
/** Parte del trimestre que ya ha pasado, de 0 a 1. */
export const parteTrim = f => { const a = +f.slice(0, 4), t = trim(f), i = iniTrim(a, t), s = t === 3 ? `${a + 1}-01-01` : iniTrim(a, t + 1); return (dif(i, f) + 1) / dif(i, s) }
export const minutos = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b }
export const reloj = (d = ahora()) => `${dd(d.getHours())}:${dd(d.getMinutes())}`
const F = o => { const i = new Intl.DateTimeFormat('es-ES', o); return f => i.format(fecha(f)) }
export const diaLargo = F({ weekday: 'long', day: 'numeric', month: 'long' }), diaCorto = F({ day: 'numeric', month: 'short' }), nombreDia = F({ weekday: 'long' }), mesLargo = F({ month: 'long' }), mesCorto = F({ month: 'short' })
export const L = ['', 'L', 'M', 'X', 'J', 'V', 'S', 'D'], DIAS = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
export const may = t => t.charAt(0).toUpperCase() + t.slice(1)
