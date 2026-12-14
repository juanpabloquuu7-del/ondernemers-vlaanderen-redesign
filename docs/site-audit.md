# Auditoría de ondernemersvlaanderen.be (14-dic-2026)

Verificado en el HTML real salvo donde se indica.

## Stack actual
WordPress + Elementor Pro + hello-elementor, Complianz (cookies), Site Kit (Google), mousewheel-smooth-scroll.
Hecho por Buro86. Solo neerlandés (sin selector de idioma). Contacto: Vosken 1, 9620 Zottegem.

## Identidad visual (a mantener, pedido del cliente)
- Tipografías: **Playfair Display** (títulos) + **DM Sans** (texto).
- Colores: negro `#0a0a0a`, gris `#A1A1A1`, `#292929`, `#141414`, dorado `#C3A350` (`#C5A459`, `#7B6736`), blanco.
- Logo: /wp-content/uploads/2024/07/ondernemers-vlaanderen-logo-white.svg
- Hero: rejilla de retratos. **No hay vídeo de fondo** (no hay `<video>`/mp4 en el HTML). El vídeo hero lo aporta MotionSites.

## Mapa
Ondernemers/Ondernemingen · Concept · Agenda · Partners · Founder · Contact · Word lid
Legal: /privacybeleid/, /cookiebeleid/. Perfiles: /portretten/featured/…, /portretten/ondernemingen/…

## Funcionalidad que exige backend
| Función | Detalle |
|---|---|
| Directorio de miembros | listado + perfil (retrato, texto, web); "vindbaar per provincie, gemeente, sector" |
| Directorio de empresas | igual, con logo |
| Partners | rejilla de ~17 logos (sin niveles hoy) |
| Agenda | próximos / pasados; inscripción externa en app.payit.be; fichas /afgelopen-event/<slug> |
| Contacto | nombre, apellido, email, GSM, empresa, motivo (Lid worden/Vraag/Bericht), mensaje, RGPD |
| Word lid (solicitud) | nombre, empresa, IVA, email, tel, web/LinkedIn, 5 preguntas, RGPD; pago después |
| Testimonios | en home |
| Popup promocional | imagen |
| Newsletter | **no existe hoy** → nuevo (pedido de Gunter) |
| Login / cuenta | **no existe** → solo admin para Gunter |
| Reportaje / podcast | extras de pago (€500 c/u) que deben colgar del perfil |

## Inconsistencias a confirmar con el cliente
Precios: €350/año; home dice €1.000 única para empresas, /concept/ dice mismo precio para ambos; un testimonio dice "€100 per jaar".
