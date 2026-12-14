# PLAN — Ondernemers Vlaanderen

Entrega a Kevin/Gunter: **lunes 14-dic, tarde**, 2–3 propuestas nuevas. Hacemos 4 y se elige.

## Reglas que no se rompen
1. **Marca del cliente intacta**: Playfair Display + DM Sans, negro/dorado (`docs/site-audit.md`). Se añade mi firma como diseñador (sello discreto en footer + créditos), sin reemplazar nada.
2. **"Jenny" no existe aquí.** La lista de 9 secciones es solo una guía de estructura de un profesional; ningún texto, nombre, logo ni copy de Jenny entra al repo. Revisión final: `grep -ri jenny` debe dar 0.
3. **Backend solo en `main`. Frontend solo en `dev_front` y `front/*`.** Nadie toca la carpeta del otro (`backend/` vs `frontend/`).
4. Nada de fotos/retratos reales del sitio actual sin permiso (son de studio4.be). Placeholders hasta confirmar.
5. Ponytail: el cambio más pequeño que resuelve. Sin features no pedidas.
6. No se despliega ni se publica nada sin confirmación.

## Ramas
```
main                  backend (API + admin)           ← Sonnet 1
 └─ dev_front         base compartida del front       ← Fable
     ├─ front/a-…     propuesta A                     ← Sonnet 2
     ├─ front/b-…     propuesta B                     ← Sonnet 3
     ├─ front/c-…     propuesta C                     ← Sonnet 4
     └─ front/d-…     propuesta D                     ← Sonnet 5
```
`dev_front` sale de `main` solo para heredar `docs/` y el contrato de API; los `front/*` se mergean a `dev_front` solo si se elige una.

## Orquestación
**Fable (orquestador)**: contrato de API (`docs/api.md`, OpenAPI), `dev_front` (tokens de marca, cliente API tipado, contenido mock), integra, revisa, ejecuta el checklist final. No escribe las propuestas.
**5 Sonnets en paralelo, worktrees separados** (nunca comparten archivos):
| # | Rama | Trabajo |
|---|---|---|
| S1 | `main` | backend |
| S2–S5 | `front/a…d` | una propuesta cada uno |

Orden: (1) Fable congela `docs/api.md` → (2) S1 y S2–S5 arrancan a la vez (el front consume mock con el mismo contrato) → (3) Fable revisa cada rama y reporta.

## Backend (`main`) — S1
Stack mínimo: Node + TypeScript + Fastify + SQLite (migrable a Postgres) + Zod. Sin ORM pesado.
- **Público (GET)**: `/members`, `/members/:slug`, `/companies`, `/partners`, `/events` (`?when=upcoming|past`), `/events/:slug`, `/testimonials`, `/popup`.
  Filtros de miembros: provincia, gemeente, sector.
- **Perfil extendible**: miembro/partner con `reportage_url` y `podcast_url` (embed) opcionales.
- **Partners / Business Club**: `logo` + `portrait` + nivel (para dar más peso desde 2027).
- **Formularios (POST)**: `/contact`, `/apply` (word lid, 5 preguntas, IVA), `/newsletter/subscribe`. Validación, anti-spam (honeypot + rate limit), consentimiento RGPD guardado, email al admin.
- **Admin para Gunter** (login único, sesión segura): CRUD de miembros/partners/eventos, **subida de fotos** (redimensiona, conserva proporción original, webp), ver solicitudes, exportar suscriptores.
- **Newsletter**: suscripción local + conector a un proveedor (Brevo/Mailchimp por env var) para que Gunter lo gestione solo.
- Eventos: enlace de inscripción externo (app.payit.be) por evento.
- Tests de cada endpoint, seed con datos ficticios, `docker-compose` opcional, `.env.example`.

## Frontend — base `dev_front` (Fable)
`frontend/` con tokens de marca, fuentes, cliente API, datos mock, componentes mínimos. Cada propuesta parte de aquí.

## 4 propuestas — S2…S5
Cada una: elige un diseño distinto de **MotionSites** (`find_designs` → `show_designs`; fondo de vídeo con `find_backgrounds`/`get_background_video`, descargado a `assets/` local, nunca enlazado a motionsitescdn). El sitio actual **no tiene vídeo hero**, así que el vídeo es nuevo.
Estructura (adaptada a Ondernemers, guía de los 9 puntos):
1. **Hero** — qué es Ondernemers Vlaanderen, entendible al instante (pedido de Gunter) + vistazo real de perfiles.
2. **Prueba social** — logos de partners, testimonios, cifras verificables (solo las reales).
3. **El problema** — falta de visibilidad / red para ondernemers.
4. **La solución** — retrato + perfil + red + eventos.
5. **Qué incluye** — retrato artístico, perfil online, social, networking.
6. **Por rol** — Members · Partners / Business Club · Events.
7. **Resultados** — visibilidad, contactos, eventos (sin inventar métricas).
8. **Por qué es diferente** — fotografía premium, comunidad, perfil con reportaje/podcast.
9. **CTA** — Word lid / Contact.
Más: Concept y Founder (a mi criterio), miembros con fotos más pequeñas y proporción original, partners con logo + retrato, agenda como la propuesta previa, newsletter integrado, i18n NL (+EN/FR opcional).

Skills obligatorias en cada una: `impeccable`, `emil-design-eng`, `make-interfaces-feel-better`, `animate` + `animation-performance`, `apple-design`, `unslop-anything`, `fix-layout-shift`, `break-ui`, `mobile-native`, `ponytail`.
Diferenciación: A editorial oscuro · B retrato inmersivo con vídeo · C minimal luminoso con dorado · D red/comunidad (cards y mapa). (Fable puede reajustar tras ver las opciones de MotionSites.)

## Checklist de calidad (Fable, por rama)
- Build + lint + tests verdes; Lighthouse ≥ 90 (rendimiento, a11y, SEO).
- Sin layout shift, `prefers-reduced-motion` respetado, móvil 375 px y desktop.
- Datos del peor caso (`break-ui`), cookies/RGPD, formularios funcionando contra el backend.
- Sin assets externos de MotionSites, sin "Jenny", sin fotos del cliente sin permiso.
- Capturas desktop/móvil en `docs/shots/<rama>/`.

## Preguntas abiertas
- ¿Cuenta MotionSites con plan Studio o solo membresía? (`my_account`; define si se edita en Studio o se parte del HTML de `get_prompt`).
- ¿Mi marca de diseñador: nombre, logo o sello?
- ¿Proveedor de newsletter que usará Gunter?
- Precios incoherentes en el sitio actual (ver auditoría).
- ¿Dónde vive el repo (carpeta definitiva y remoto GitHub)?
