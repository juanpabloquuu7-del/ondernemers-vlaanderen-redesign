# Backend — Ondernemers Vlaanderen

Node 22 + TypeScript + Fastify + SQLite (better-sqlite3) + Zod. Contrato: `../docs/api.md` (cambios y extras: `../docs/api-notes.md`).

## Correrlo
```bash
cd backend
npm install
cp .env.example .env
npm run hash-password -- 'tu-contraseña'   # pega el resultado en ADMIN_PASSWORD_HASH (entre comillas simples en .env)
npm run seed                                # borra y recrea el contenido: 12 miembros + 3 partners reales (lee ../frontend/shared/people.json y copia las fotos a uploads/people/; ruta con FRONTEND_DIR, si falta usa datos ficticios). Events y testimonials son de ejemplo ("voorbeeld")
npm run dev                                 # http://localhost:3000/api
```
Producción: `npm run build && npm start`. Tests: `npm test`.

- Base de datos: un fichero SQLite (`DB_PATH`). Fotos subidas: `UPLOAD_DIR`, servidas en `/uploads/…`. Haz copia de ambos.
- Admin: `POST /api/admin/login {"password": "..."}` → cookie `ov_session` (httpOnly, SameSite=Strict, `secure` con `NODE_ENV=production`, 8 h). Las sesiones viven en memoria: un reinicio exige volver a entrar.
- Emails al admin: con `SMTP_HOST` se envían; sin él, se escriben en el log.
- Newsletter: `NEWSLETTER_PROVIDER=none|brevo|mailchimp` (+ `NEWSLETTER_API_KEY`, `NEWSLETTER_LIST_ID`). Siempre se guarda en local; el reenvío falla en silencio (log) sin romper la suscripción. `GET /api/admin/subscribers.csv` exporta todo.
- Anti-spam: campo trampa `hp` (el front lo oculta; si trae valor se responde 201 y no se guarda) y rate limit por IP (`RATE_LIMIT_MAX`/min).
- El primer deploy detrás de un proxy: se activa `trustProxy` en producción para que el rate limit vea la IP real.

## Directorio completo, seed y panel de gestión
- `GET /api/directory` (público) devuelve lo mismo que `frontend/shared/directory.json` pero desde la base de datos; la web (`frontend/shared/data.js`) lo usa si hay backend y cae al JSON estático si no.
- `npm run seed`: si existe `FRONTEND_DIR/shared/directory.json` carga **160 perfiles, 14 eventos con galería, 2 próximos, FAQ/provincias/sectores y los 8 partners** de la Business Club. Las imágenes no se copian: se referencian como `/shared/dir/…` (las sirve este mismo backend desde `FRONTEND_DIR`; si el frontend se sirve desde otro dominio, copia `frontend/shared/dir` allí). Sin ese JSON usa el seed antiguo (12 miembros + ejemplos).
  **El seed borra members/partners/events/testimonials**: si la base ya tiene contenido se niega salvo con `npm run seed -- --force`.
- Panel: `http://localhost:3000/admin/` (mismo origen que la API; el backend ya sirve `frontend/`). Contraseña = la de `ADMIN_PASSWORD_HASH`; genérala con `npm run hash-password -- 'tu-contraseña'`. Pantallas: Members, Partners (orden de la Business Club), Events (galería), Nieuwsbrief (suscriptores, CSV, estado del proveedor) y Aanvragen. Sin servidor (GitHub Pages) muestra "Admin werkt alleen met de server".
- Las fotos subidas van a `UPLOAD_DIR` (`/uploads/…`). Los campos nuevos son opcionales y viven en el JSON de cada fila: no hay migración de esquema.
