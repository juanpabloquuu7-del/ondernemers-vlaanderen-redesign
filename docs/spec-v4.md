# Spec v4: dos propuestas NUEVAS (E "Scènes" y F "Mozaïek")

Cliente: Gunter Broodcoorens, Ondernemers Vlaanderen. UI en neerlandés. Lee primero `docs/spec-v3.md` (datos, rutas, formularios, reglas de calidad, `SHOW_COUNTS`). Este documento SUSTITUYE a spec-v3 solo en lo que se refiere al diseño visual y al concepto.

## Por qué se rehace
La ronda anterior entregó D2, E y F que se parecían entre sí: mismo esqueleto (hero con vídeo + dos tarjetas + secciones apiladas), mismos componentes, y la variedad se limitó a cambiar colores. El diseñador pidió: D mejorada (D2, ya hecha) y DOS propuestas completamente nuevas, mucho mejores, con colores profesionales, basadas en lo que le gustó al cliente. Esto no es un retoque: es diseñar de nuevo.

## Regla de oro: que NO se parezcan
- No copies ni adaptes el HTML/CSS/JS de `d2-comunidad-plus`, `e-split` ni `f-profiel`, ni sus patrones de maquetación. Puedes leerlos solo para saber qué datos y rutas existen.
- Puedes reutilizar: `frontend/shared/data.js` (`loadDirectory`), `shared/directory.json`, `shared/dir/*` y `shared/people/*` (fotos), el vídeo `hero-bg.mp4` y `hero-poster.jpg` (cópialos a tu `assets/`), los endpoints de formularios, y `dims.json` si te sirve.
- Las tres propuestas finales (D2, E, F) deben distinguirse a primera vista, con la pantalla desenfocada: distinta estructura de página, distinto ritmo, distinta navegación, distinta forma de mostrar a las personas.
- Antes de dar nada por terminado, haz esta prueba: abre D2 y tu propuesta en la home a 1440 px, entrecierra los ojos. Si las confundes, rehaz.

## Lo que el cliente dijo (correo del 14 dic, NL→ES)
- "Niet echt overtuigd" de A, B y C. El 4º concepto (D) es el mejor "mits wat finetuning".
- Falta que en la home el empresario vea que puede elegir entre ser member o partner. Botones "Word member" y "Word partner" lado a lado, con el mismo formulario/cuestionario para ambos ("De gegevens blijven voor iedereen gelijk").
- Las tarjetas que se intercambian a la derecha no le convencen. **El fondo (vídeo) de la web actual sigue pareciéndole más fuerte.** Quiere una home convincente ("een overtuigende homepage").
- Orden de la home: 1 Ontdek onze members · 2 Ontdek onze business club (partners) · 3 Events & agenda · 4 Concept · 5 Founder.
- Partners: usar el retrato de los 8 que lo tienen (Gunther/Investinspain, Rob/Mooze, Tom Noyez, Niels/SBB, Anja/Lichtadvies, Tanja/Bulles de Princesse, Dimitri/Domein Reigerburg, Saska/SheEO). Del resto, de momento el logo. Quiere "een heel leuke pagina" para los partners, con ONLINE ONDERNEMERSPROFIEL.
- Sin barra con el número de partners/members. Los visitantes no deben poder deducir cuántos hay (deja la opción abierta: `SHOW_COUNTS=false`).
- "Ondernemingen" deja de ser sección: la empresa y el podcast van dentro del perfil del empresario. Ejemplo pedido: perfil de Stijn Van Den Bossche + Oaks and Things, con el podcast de Lies Van Hoof.
- Pidió estilo y tipografía actuales (Playfair Display + DM Sans) y poder subir fotos/eventos/newsletter él mismo (panel `frontend/admin/`, ya existe).

## Lo que le gustó (capturas adjuntas, las tres son negro + dorado)
1. **"Alle ondernemers"**: título serif grande, fila de filtros (zoek, provincie, gemeente, sector, "Filters wissen" subrayado dorado) y cuadrícula de 6 columnas de retratos en BLANCO Y NEGRO sobre negro, con nombre en serif, empresa y localidad en gris. Sin contador visible en tu versión.
2. **Concept** "Jouw zichtbaarheid in enkele stappen": filas numeradas 01–04 (numeral dorado pequeño, título serif, descripción gris a la derecha) separadas por líneas finas.
3. **"Laat je zien."**: formulario centrado sobre fondo negro cálido con degradado dorado, titular enorme con una palabra en cursiva dorada, pestañas-píldora "Word lid / Contact" (la activa en dorado), "Je betaalt niets bij het aanvragen." en dorado.
Conclusión de diseño: el cliente ama negro, dorado, retratos B/N sobre negro, serif grande con una palabra en cursiva dorada, líneas finas y mucho aire. Rechazó (el diseñador también) fondos blancos/marfil y rojizos (siena, granate). Todos los temas son OSCUROS; la variedad está en el metal del acento y la tinta del negro.

## Colores
Variables CSS desde el principio. Cuatro temas oscuros con `html[data-theme]` y selector flotante "Kleur" (≥44 px, teclado, `aria-pressed`, Escape, `localStorage`, `?theme=`, `<meta name=theme-color>`, script en `<head>` sin parpadeo): `goud` (Zwart & goud #0a0a0a/#C3A350), `nacht` (Nachtblauw & champagne #0a1220/#d9c28f), `platina` (Platina & grafiet #0c0d0f/#cfd4db), `smaragd` (Smaragd & goud #07130f/#cfae5c). Contraste AA medido de verdad. El tema por defecto de cada propuesta se indica abajo. Fotos siempre B/N sin tinte.

## Concepto E: "Scènes" (cinematográfico)  carpeta `frontend/proposals/e-scenes/`, tema por defecto `goud`
Idea: la web se vive como una película. El vídeo dorado (lo que el cliente prefiere de la web actual) es el fondo PERMANENTE de todo el sitio (fixed, oscurecido y con textura), y cada sección de la home es una ESCENA a pantalla completa con scroll-snap suave (con fallback sin snap). Nada de cabecera tradicional pesada: marca arriba a la izquierda, un contador/raíl vertical fijo a la derecha "01 / 05" con puntos y nombres que cambia con la escena, y abajo una barra fija mínima con dos botones lado a lado "Word member" y "Word partner" (siempre visibles, mismo formulario). Menú a pantalla completa (overlay) en lugar de barra de enlaces.
- Escena 0: titular enorme que explica qué es Ondernemers Vlaanderen en una frase, y las dos puertas member/partner.
- Escena 1 Members: retratos B/N muy grandes que entran uno a uno (cortina/clip-path), 3 a la vista, arrastre horizontal o scroll lateral; nombre en serif enorme al pasar; "Bekijk alle members →".
- Escena 2 Business club: los 8 partners con retrato, uno por "plano" a casi pantalla completa (el retrato a un lado, nombre, empresa y placa con logo al otro), navegables con flechas/teclado/swipe; los demás partners como tira de logos.
- Escena 3 Events & agenda: línea del tiempo horizontal o lista tipográfica enorme de eventos (fecha gigante), próximos primero, pasados después con foto.
- Escena 4 Concept: numerales gigantes 01–04 que se encienden uno tras otro, estilo filas numeradas del cliente pero ocupando toda la escena.
- Escena 5 Founder + "Laat je zien." (formulario con pestañas-píldora Word member / Word partner / Contact).
- Páginas interiores (directorio, perfil, partners, agenda, concept, founder, formularios): mismo lenguaje cinematográfico pero sin snap; directorio con fila de filtros + cuadrícula de 6 columnas (4/3/2 en pantallas menores); perfil de empresario como "ficha de película" a pantalla completa: retrato enorme, nombre, empresa, reportaje y podcast como secciones/"extras".

## Concepto F: "Mozaïek" (bento / mosaico táctil)  carpeta `frontend/proposals/f-mozaiek/`, tema por defecto `smaragd`
Idea: la home es UN mosaico asimétrico (bento) de baldosas de distintos tamaños que se ve entero de un vistazo y actúa como índice del sitio: no hay secciones apiladas con titulares; cada baldosa ES una sección y se expande (View Transitions / FLIP, con fallback) a su página. Cabecera compacta tipo cápsula flotante. Barra de acción pegajosa abajo con las dos píldoras "Word member" | "Word partner".
- Baldosa héroe grande: vídeo dorado detrás, frase de qué es Ondernemers Vlaanderen y las dos puertas.
- 1 Members: baldosa con collage de retratos B/N (cuadrícula 3×2 que rota), clic → directorio.
- 2 Business club: baldosa alta con los 8 retratos de partners en cinta vertical + placas de logos; clic → página de partners.
- 3 Events & agenda: baldosa con el próximo evento en grande (fecha) y los siguientes en lista.
- 4 Concept: baldosa de cuatro filas numeradas 01–04.
- 5 Founder: baldosa con retrato y cita.
- "Laat je zien." como baldosa de cierre ancha con las pestañas-píldora.
- Detalles de oficio: bordes finos dorados, esquinas medianas, profundidad sutil, movimiento al pasar el ratón, reordenación animada en móvil (una columna ordenada 1→5).
- Páginas interiores con otra gramática que E: documento editorial en una sola columna con barra lateral pegajosa. El PERFIL del empresario es el producto estrella: una "tarjeta de perfil" con pestañas internas (Profiel · Bedrijf · Reportage · Podcast) que cambian el panel con animación, con Stijn + Oaks and Things (empresa y reportage) y Lies Van Hoof (podcast con reproductor de mentira, sin audio real, rotulado "voorbeeld"). Directorio con fila de filtros + cuadrícula de 6 columnas.

## Contenido común obligatorio
Rutas: `#/`, `#/ondernemers`, `#/partners`, `#/ondernemer/<slug>`, `#/agenda`, `#/event/<slug>`, `#/concept`, `#/founder`, `#/word-lid`, `#/word-partner`, `#/contact`, `#/privacy`. Mismos formularios y misma lista de preguntas para member y partner (`POST /api/apply` con `membership: 'member'|'partner'`, honeypot `website_hp`, y modo sin API que muestra confirmación). Sin cifras de members/partners en ninguna parte (`SHOW_COUNTS=false`). Nada de la palabra del otro proyecto del equipo (el proyecto prohibido por la regla del repo: `grep -ri` sobre tu carpeta no debe encontrarla). Footer "Ontwerp: Juan Pablo". Textos legales marcados "tekst te bevestigen door klant". Partners sin retrato: placa con logo o iniciales, nunca un logo inventado.

## Calidad (no negociable)
- Animación solo con transform/opacity/clip-path, expo-out `cubic-bezier(.16,1,.3,1)`, un IntersectionObserver, `prefers-reduced-motion` respetado, CLS≈0, sin librerías ni CDN, SPA con hash-router.
- Verifica a 1440, 1024 y 375 px TODAS las rutas: 0 desbordes, 0 imágenes rotas (mide `naturalWidth`), consola limpia, contraste AA en los 4 temas.
- Mira de verdad las pantallas (capturas) y critica tu diseño como un director de arte exigente: jerarquía, aire, ritmo, alineaciones, detalles. Corrige hasta que te enorgullezca. Que sea claramente mejor que D2 en impacto de la home, sin perder claridad (el visitante entiende en 3 segundos qué es y que puede ser member o partner).
- El navegador del panel va lento y a veces muestra fotogramas desfasados: haz una segunda captura tras esperar y fuerza `.rv`→`.in` si hace falta. Usa UNA pestaña propia (tabs_create) y valores `&t=` propios, y ciérrala al final.
- URL de prueba: `http://localhost:3917/proposals/<carpeta>/?noapi=1&t=N#/ruta` (`&t=` siempre antes del `#`).
- Edita SOLO tu carpeta. No uses git. Informe final honesto: qué hiciste, en qué se distingue de D2, capturas inspeccionadas, medidas, y qué NO pudiste verificar.
