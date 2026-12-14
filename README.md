# Ondernemers Vlaanderen — rediseño

Cuatro propuestas de frontend + backend (API y admin) para https://ondernemersvlaanderen.be.
Ontwerp: Juan Pablo. Cliente: Gunter Broodcoorens.

| Carpeta | Qué es |
|---|---|
| `frontend/` | índice con 4 botones y las propuestas A (mejora), B (inmersivo), C (luminoso), D (comunidad) |
| `backend/` | API Fastify + SQLite + admin (contrato en `docs/api.md`) |
| `docs/` | auditoría del sitio actual, contrato de API, capturas |

## Ver la demo estática (GitHub Pages)
El workflow `.github/workflows/pages.yml` publica `frontend/` en cada push a `main`.
En Pages **no hay backend**: las páginas caen solas a los datos de ejemplo y los formularios muestran un aviso de demo.

## Ver todo conectado (frontend + backend, mismo origen)
```bash
export PATH=/Users/JuanPablo/tools/node/bin:$PATH   # si node no está en el PATH
cd backend && npm install && cp .env.example .env
npm run seed && npm run dev      # http://localhost:3000  (sirve frontend/ y /api)
```
Probado: las 4 propuestas leen miembros, partners, eventos y testimonios de `/api`, y newsletter, contacto y solicitud ("word lid") se guardan en la base de datos.
Más detalles en `backend/README.md`.

## Pendiente
Fotos reales (con permiso de Gunter), textos legales y de Founder, precios (ver `docs/site-audit.md`), proveedor de newsletter, alojamiento del backend.
