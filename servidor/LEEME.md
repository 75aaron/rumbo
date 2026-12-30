# Servidor de sincronización

Un Worker de Cloudflare con una base de datos D1, dentro del plan gratuito. Solo guarda datos ya cifrados: la llave sale del código que tienen los aparatos y nunca llega aquí.

```bash
npx wrangler login
npx wrangler d1 create rumbo-sync          # copia el database_id en wrangler.toml
npx wrangler d1 execute rumbo-sync --remote --file esquema.sql
npx wrangler deploy
```

Después, pon la dirección en `.env.production.local` como `VITE_SERVIDOR=https://…` y publica la app. Para probar sin Cloudflare: `node herramientas/servidor-local.mjs`.
