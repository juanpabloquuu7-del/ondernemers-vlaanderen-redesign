# Notas de implementación del contrato (backend)

El contrato `api.md` se implementó sin cambios. Detalles y extras:

- Los `slug` se generan del nombre/título (único, con sufijo `-2`…); testimonials no tienen slug.
- `/members` devuelve personas y empresas; `/companies` solo `kind:"company"`. Filtros de `/members` sin distinguir mayúsculas.
- `/events`: `status` se calcula al leer (fin o inicio < ahora = `past`). `upcoming` ordena ascendente, `past` descendente; `when` inválido → 400.
- Formularios: `400 {errors:{campo:mensaje}}`. Campo honeypot `hp` (extra): si trae valor → 201 sin guardar. `phone`, `company` (contact) y `website` (apply) son opcionales. `vat` se normaliza (sin puntos/espacios, mayúsculas, p. ej. `BE0123456789`).
- Newsletter duplicado: 201 igualmente (idempotente).
- Admin (extras): `POST /admin/logout`. Los recursos admin incluyen `id` y se usan en `/admin/<recurso>/:id`. `PUT` reemplaza el recurso completo (mismo cuerpo que `POST`); `DELETE` → 204. Eventos admin no reciben `status`.
- `POST /admin/upload`: campo multipart `file`, máx. 10 MB; lado mayor máx. 1800 px sin recortar ni agrandar; devuelve `{url,width,height}` con `url` relativa (`/uploads/xxx.webp`, el front antepone el host de la API).
- `GET /admin/submissions` → `[{id,type:"contact"|"apply",createdAt,consentAt,data}]`.
- `GET /admin/subscribers.csv` columnas `email,consent_at,created_at`.
- `PUT /admin/popup` → `{image,href,active}`; sin configurar, `GET /popup` da `{image:"",href:"",active:false}`.
