// Lo que llena el tablero desde el primer día: imágenes, frases, porqués y moodboards. Todo es genérico; lo personal lo escribe cada uno en su aparato.
import { dif } from './fecha.js'

export const PALABRAS = ['Libertad', 'Disciplina', 'Fuerza', 'Foco', 'Calma', 'Ambición']
/** Un moodboard por ámbito: cómo se ve en diciembre y con qué imágenes empieza. */
export const MOOD = {
  negocios: { v: 'Mis negocios venden, crecen y llevan mi nombre.', i: ['ciudad', 'cohete', 'escritorio', 'villa', 'rey', 'camara', 'bolsa', 'play'] },
  cuerpo: { v: 'Me miro al espejo y veo el trabajo de todo el año.', i: ['mancuerna', 'pesa', 'batido', 'cima'] },
  dinero: { v: 'Entra dinero cada mes y una parte ya trabaja por mí.', i: ['reloj', 'monedas', 'velas', 'caja', 'flecha'] },
  estudios: { v: 'Curso aprobado y la cabeza llena de ideas nuevas.', i: ['idea', 'libros', 'birrete', 'escritorio'] },
  relaciones: { v: 'Estoy cuando me necesitan, y estoy de verdad.', i: ['corazon', 'mesa', 'sofa', 'avion'] },
  mente: { v: 'Duermo bien, pienso claro y decido sin prisa.', i: ['amanecer', 'piedras', 'puerta', 'cima'] },
  atencion: { v: 'Mi tiempo es mío. El móvil espera.', i: ['auriculares', 'candado', 'planta', 'brujula'] },
}
export const IMAGENES = ['numeros', ...new Set(Object.values(MOOD).flatMap(m => m.i))]
const DE_META = { app: 'cohete', tienda: 'bolsa', venta: 'villa', audiencia: 'camara', suelo: 'play', musculo: 'mancuerna', ingresos: 'monedas', ahorro: 'caja', invertir: 'flecha', fondeo: 'velas', curso: 'birrete', leer: 'libros', cercanos: 'mesa', calma: 'piedras', movil: 'candado' }
export const imagenDe = m => m.img ?? DE_META[m.pl] ?? MOOD[m.a]?.i[0] ?? 'cima'
const PORQUE = {
  app: 'Para construir algo que la gente use aunque yo no esté delante.', tienda: 'Para tener un negocio que venda mientras duermo.', venta: 'Para cerrar una operación grande y demostrarme que sé hacerlo.',
  audiencia: 'Para que las oportunidades me encuentren a mí.', suelo: 'Para que cada vídeo sume y no dependa de la suerte.', musculo: 'Para verme fuerte y tener energía todo el día.',
  ingresos: 'Para decidir yo en qué gasto mi tiempo.', ahorro: 'Para dormir sin preocupaciones y poder decir que no.', invertir: 'Para que mi dinero trabaje desde ya, con cabeza.', fondeo: 'Para operar con capital ajeno y disciplina propia.',
  curso: 'Para cerrar el curso limpio y tener el verano libre.', leer: 'Para pensar mejor que el año pasado.', cercanos: 'Porque nada de esto sabe igual a solas.', calma: 'Para acostarme con la cabeza vacía.', movil: 'Para recuperar dos horas cada día.',
}
export const porque = m => m.pq ?? PORQUE[m.pl] ?? ''

/** Frases del día. Exigentes, pero justas. */
export const FRASES = [
  'Hazlo hoy, aunque salga regular.', 'Tu yo de diciembre está mirando lo que haces ahora.', 'Una hora con foco gana a un día entero dándole vueltas.', 'Empieza por lo que llevas tres días esquivando.',
  'Lo difícil se vuelve normal cuando lo repites.', 'Lo que no está en la agenda no va a pasar.', 'Fallar un día es humano. Dos seguidos ya es una costumbre.', 'Menos planes nuevos. Más planes terminados.',
  'Nadie va a hacerlo por ti. Buena noticia: depende de ti.', 'El primer cliente vale más que la idea perfecta.', 'Si te da un poco de miedo, seguramente es lo que toca.', 'Las ganas llegan después de empezar.',
  'Hoy no hace falta ganar. Hace falta no faltar.', 'Un vídeo publicado enseña más que diez pensados.', 'Cumple contigo igual que cumples con los demás.', 'Descansar también es parte del trabajo. Hazlo bien.',
  'Quien mide mejora. Quien adivina se cansa.', 'Hoy pones un ladrillo. En diciembre hay una casa.', 'Deja de prepararte y empieza.', 'La disciplina es acordarte de lo que quieres de verdad.',
  'Si fuera fácil, ya estaría hecho.', 'Protege tus mañanas y ganarás el año.', 'Pide lo que vales. Y luego demuéstralo.', 'Un no al móvil es un sí a tu vida.',
  'Come, entrena, duerme. Lo demás se construye encima.', 'Haz primero lo que mueve la cifra.', 'Tienes el mismo día que quien ya lo consiguió.', 'El plan es bueno. Ahora respétalo.',
  'Avanzar despacio sigue siendo avanzar. Parar, no.', 'Lo que hoy cuesta, mañana se nota.', 'Decide una vez y deja de negociar contigo.', 'Tu constancia es tu ventaja.',
  'Hoy también cuenta, aunque nadie lo vea.', 'Vender es ayudar a decidir. Llama.', 'Termina una cosa antes de abrir tres.', 'Si has tropezado, vuelve hoy. No el lunes.',
  'La gente que admiras también tuvo días así.', 'Sube el listón de lo que te permites.', 'Un año da para mucho si cada semana da para algo.', 'Primero constante. Luego brillante.',
]
export const fraseDe = (f, propias = [], k = 0) => { const l = [...propias, ...FRASES], n = l.length; return l[(((dif('2027-01-01', f) * 7 + k) % n) + n) % n] }

/** Reparte las piezas del tablero en trozos que encajan sin huecos. Cada trozo es una lista de [pieza, forma]. */
const TIPOS = [['ancho'], ['alto', 'cuadro', 'cuadro'], 'frase', ['cuadro', 'alto', 'cuadro'], 'palabras', ['tercio', 'tercio', 'tercio'], ['ancho'], ['alto', 'cuadro', 'cuadro'], 'frase']
export function reparte(piezas) {
  const p = [...piezas], r = []; let i = 0
  while (p.length || i < 5) { const t = TIPOS[i % TIPOS.length]; i++; if (typeof t === 'string') { if (i <= TIPOS.length || p.length) r.push([[t + (r.some(x => x[0][0] === t) ? i : ''), t]]); continue } if (!p.length) continue
    const f = p.length >= t.length ? t : p.length === 1 ? ['ancho'] : ['cuadro', 'cuadro']; r.push(f.map(x => [p.shift(), x])) }
  return r
}

/** Pone cada trozo en la columna más corta, para que el tablero acabe parejo. */
const ALTO = { ancho: 4, tercio: 3, frase: 4, palabras: 4 }
export function columnas(T, n) {
  const c = Array.from({ length: n }, () => ({ h: 0, t: [] }))
  for (const t of T) { const m = c.reduce((a, b) => b.h < a.h - .01 ? b : a); m.t.push(t); m.h += (t.some(x => x[1] === 'alto') ? 6 : ALTO[t[0][1]] ?? 3) }
  return c.map(x => x.t)
}
