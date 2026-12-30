# Rumbo 2027

Las metas del año, convertidas en lo que toca hacer hoy. Una app web para el móvil y el ordenador: hábitos, tareas, horario, gimnasio, dinero, estudios, diario y progreso.

**Abrir:** https://75aaron.github.io/rumbo/

- En iPhone: Compartir → «Añadir a pantalla de inicio». En Android: menú → «Instalar aplicación».
- Funciona sin conexión y se actualiza sola.
- Lo que escribes se guarda en tu aparato. Este repositorio solo contiene el programa, nunca datos de nadie.

## Trabajar en ella

```bash
npm install
npm run dev        # http://localhost:5210
npm test
npm run publicar   # pruebas, compilación y subida a GitHub Pages
```

- `src/calculo.js`: toda la lógica (ritmo de las metas, puntos del día, consejos), sin pantalla y con pruebas en `pruebas/`.
- `src/ambitos.js`: plantillas de metas, hábitos y rutinas.
- `src/datos.js`: los registros, en IndexedDB.
- `src/sync.js` y `servidor/`: sincronización cifrada entre aparatos, opcional. Ver `servidor/LEEME.md`.
- `herramientas/codigo.mjs`: convierte un plan en JSON en un código para pegar en la app.
