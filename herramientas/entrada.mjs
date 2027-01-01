// Cierra el plan y el tablero personales en public/entrada.bin, cifrados con el código. Lee de la carpeta privada, que está fuera del repositorio.
// Uso: node herramientas/entrada.mjs "<carpeta privada>"
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { llaveDe, cierra, destapa, normaliza } from '../src/entrada.js'
import { deB64 } from '../src/plan.js'
const dir = process.argv[2], sale = new URL('../public/entrada.bin', import.meta.url), lee = f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))
if (!existsSync(`${dir}/entrada.json`)) { rmSync(sale, { force: true }); console.log('Sin entrada personal'); process.exit(0) }
const { codigo, sal } = lee('entrada.json'), s = deB64(sal), k = await llaveDe(codigo, s), texto = JSON.stringify({ plan: lee('mi-plan.json'), ...lee('Mi vision board.json') }), b = await cierra(k, s, texto)
if (JSON.stringify(await destapa(k, b)) !== texto) throw Error('No se abre con su propio código'); if (Buffer.from(b).includes(normaliza(codigo))) throw Error('El código se ve en el archivo')
writeFileSync(sale, b); console.log(`entrada.bin: ${Math.round(b.length / 1024)} KB`)
