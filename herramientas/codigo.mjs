// Convierte un plan en JSON en su código para pegar en la app. Uso: node herramientas/codigo.mjs plan.json
import { readFileSync } from 'node:fs'
import { codifica } from '../src/plan.js'
process.stdout.write(await codifica(JSON.parse(readFileSync(process.argv[2], 'utf8'))))
