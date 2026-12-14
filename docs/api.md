# Contrato de API (v0) — Fable congela, nadie lo cambia sin avisar

Base: `/api`. JSON. Fechas ISO-8601. Idioma de contenido: `nl` (campo `lang` opcional).

## Lectura pública (GET)
- `/members?province=&municipality=&sector=&q=` → `[Member]`; `/members/:slug` → `Member`
- `/companies` → `[Member]` con `kind:"company"`
- `/partners` → `[Partner]`; `/partners/:slug`
- `/events?when=upcoming|past` → `[Event]`; `/events/:slug`
- `/testimonials` → `[Testimonial]`
- `/popup` → `{ image, href, active }`

## Formularios (POST, 201 | 400 {errors} | 429)
- `/contact` {firstName,lastName,email,phone,company,topic:"join"|"question"|"message",message,consent:true}
- `/apply` {firstName,lastName,company,vat,email,phone,website,answers:[string x5],consent:true}
- `/newsletter/subscribe` {email,consent:true}

## Tipos
```
Member   {slug,kind:"person"|"company",name,company?,role?,sector,province,municipality,
          photo:{url,width,height}, bio, website?, reportageUrl?, podcastUrl?}
Partner  {slug,name,tier:"club"|"partner",logo:{url,width,height}, portrait?:{url,width,height},
          person?, bio?, website?, reportageUrl?, podcastUrl?}
Event    {slug,title,startsAt,endsAt?,venue,city,image?,description,ticketUrl?,status:"upcoming"|"past",gallery?:[Image]}
Testimonial {name,company,quote}
```
## Admin (cookie de sesión, solo Gunter)
`POST /admin/login` · `GET|POST|PUT|DELETE /admin/{members,partners,events,testimonials}` ·
`POST /admin/upload` (multipart, devuelve Image, conserva proporción, webp) · `GET /admin/submissions` ·
`GET /admin/subscribers.csv` · `PUT /admin/popup`.

## Newsletter
Guarda localmente y reenvía a un proveedor por env var `NEWSLETTER_PROVIDER=brevo|mailchimp|none` (+ clave y lista). Por defecto `none`. Gunter aún no eligió proveedor.
