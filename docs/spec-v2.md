# Spec v2: paridad funcional con ondernemersvlaanderen.be + animaciones de nivel

Datos reales ya extraídos del sitio del cliente (NO inventar nada; todo sale de aquí):

`frontend/shared/directory.json` (rutas de imagen relativas a `frontend/`, o sea `../../shared/...` desde cada propuesta):

- `people[]` (160): `slug, name, kind ("ondernemer"|"onderneming"), featured, subtitle (rol/empresa), bio[] (párrafos), website, sector, sectorSlug, province, provinceSlug, municipality, municipalitySlug, photo{thumb,full}, gallery[] (solo las 3 empresas), extras[] ("podcast"|"reportage"), source`.
  - 157 ondernemers (retratos verticales 2:3 en B/N) + 3 ondernemingen (Oaks and Things, Luxury Limestone, Le Vieux Château; fotos horizontales 3:2 con galería).
  - Los 12 primeros son los ya usados antes; después los 4 `featured`; luego el resto.
- `events[]` (14 pasados, más recientes primero): `slug,title,date(ISO),dateLabel,place,cover,gallery[](<=12),photoCount,video(url mp4 o ''),source`.
- `upcoming[]` (2): `date,title,place`.
- `faq[]` (5): `q,a`.
- `provinces[]`: `{slug,label,municipalities:[{slug,label}]}`; `sectors[]`: 5 `{slug,label}`.

Hechos del sitio real que hay que reflejar (los precios son oficiales):

- Hero: "Het premium ondernemersplatform. Geef een gezicht, uitstraling of stem aan je bedrijf!" + "Ondernemers Vlaanderen brengt ondernemers, ondernemingen, podcasts en events samen op één premium platform." La intro debe dejar CLARÍSIMO en 3 segundos qué es (un plataforma/portal premium de retratos y red de empresarios flamencos).
- Contadores del home: nº ondernemers (cuéntalo de people), nº events (cuenta events+upcoming, etiqueta "Events in 2026"), partners (usa el nº que ya muestre la propuesta).
- 4 pilares ("Jouw zichtbaarheid in enkele stappen"): Artistiek portret (en tu werkoutfit, con un objeto de tu oficio; en estudio The Spot, Zottegem, o en tu ubicación) · Online profiel (permanente; encontrable por provincia, municipio y sector) · Social media (publicación anual) · Netwerk & events.
- Precios: lid €350/jaar excl. btw (portret + perfil + social + invitaciones). Extras puntuales: Bedrijfsreportage €500 eenmalig, Podcast €500 eenmalig. Ondernemingen: €1.000 excl. btw (bedrijfsreportage, incl. 1 jaar zichtbaarheid). No pagas nada al solicitar. Jaarlijks verlengbaar; baja avisando 1 mes antes. Usa estos textos tal cual en NL.
- "Voor wie": cualquiera con nº de IVA o empresa: comerciantes, pymes, profesiones libres, autónomos.
- "Zo werkt het": 1 Vertel je verhaal (5 preguntas cortas) · 2 Kennismaking (te llamamos y planificamos la sesión) · 3 Fotosessie · 4 Profiel online.
- Formulario Word lid (campos reales): Voornaam, Naam, Bedrijf, Btw-nummer, E-mailadres, GSM/Telefoon, Website of LinkedIn, las 5 preguntas (1 Wie ben je? 2 Wat doet jouw bedrijf? 3 Wat heeft je ertoe gebracht om te ondernemen? 4 Waarin onderscheidt jouw bedrijf zich? 5 Waar wil je met je bedrijf naartoe?) + consentimiento + "Verstuur mijn aanvraag". Se envía a `POST /api/submissions` (ver docs/api.md, mantén el honeypot `website_hp` y el comportamiento actual); si no hay API (Pages) muestra el aviso de demo que ya existe. No reduzcas campos que ya envía hoy.
- Navegación real: Ondernemers, Ondernemingen, Concept, Agenda, Partners, Founder, Contact + botón "Word lid".

## Funcionalidad que FALTA y hay que construir (todo con datos de directory.json)

1. **Directorio de ondernemers** (157): búsqueda por texto ("Zoek een ondernemer": nombre, subtítulo, municipio), filtro Provincie → Gemeente (select dependiente), filtro Sector (5), "Filters wissen", contador de resultados, paginación "Meer laden" de 24 en 24 (imágenes `thumb`, `loading=lazy`, `width/height` reservados para evitar saltos), estado vacío y sin saltos de layout al filtrar. Las tarjetas muestran foto con su proporción original, nombre y subtítulo, y provincia/municipio.
2. **Directorio de ondernemingen** (3), aparte, con el mismo filtro, tarjeta apaisada (3:2), nombre + subtítulo.
3. **Ficha individual** para cada persona/empresa como VISTA con hash-route (`#/ondernemer/<slug>`, `#/onderneming/<slug>`), con botón "Terug naar het overzicht" (vuelve conservando filtros y posición de scroll), foto grande, nombre, subtítulo (`// subtitulo`), biografía completa en párrafos, chips de sector/provincia/municipio, botón "Bezoek de website" (target _blank, rel noopener) si hay web, galería con lightbox para las empresas, y "Volgende / Vorige" ficha. Funciona con enlaces profundos (cargar directamente `#/ondernemer/ine-beyen`), título del documento actualizado, foco gestionado (a11y), y `Escape`/botón atrás del navegador.
4. **Agenda**: próximos (bloque grande de fecha DAG / MAAND + título + lugar) y pasados (tarjetas con portada, fecha, lugar, nº de fotos). **Ficha de evento** `#/event/<slug>`: título, fecha, lugar, rejilla de galería (≤12) con lightbox (teclado ← → Esc, swipe en móvil, precarga de la siguiente) y, si hay `video`, un botón/`<video controls preload="none">` "Bekijk de aftermovie".
5. **Concept**: pilares, precios (incluye los extras +€500), "Voor wie", "Zo werkt het", FAQ (acordeón accesible `<details>` o botones con aria-expanded; usa `faq[]` literal).
6. **Home**: contadores animados, secciones "Ontdek Vlaamse ondernemers" (4 destacados: Christiaan Van Bignoot, Michèle Thissen, Rob Simons y el featured restante) y "Ontdek Vlaamse ondernemingen" (las 3) con "Bekijk alle…", agenda corta, testimonios y partners ya existentes.
7. Mantén todo lo que ya funciona: formularios, newsletter, filtros previos (reemplázalos por los nuevos), `?noapi=1`, carga progresiva de la API opcional solo para formularios/newsletter (el contenido del directorio sale de directory.json, así funciona igual en GitHub Pages).
8. Fotos con su proporción original (no recortes caras: `object-fit:cover` solo con contenedor de la misma proporción 2:3 o 3:2). Eliminar los placeholders y datos ficticios que sobren.

## Animaciones: hoy se ven mediocres. Rehacerlas a nivel de estudio

Invoca con la herramienta Skill las que apliquen ANTES de escribir código (`animate`, `emil-design-eng`, `choreograph`, `make-interfaces-feel-better`, `apple-design`, `animation-performance`, `fix-layout-shift`, `impeccable`), y sigue estas reglas:

- Solo `transform` y `opacity` (+ `clip-path` para reveals); nada de animar width/height/top/margin. `will-change` solo durante la animación.
- Curvas: entradas `cubic-bezier(.16,1,.3,1)` (expo-out) 600–900 ms; micro-interacciones 140–220 ms `cubic-bezier(.2,.8,.2,1)`; hover/press con `transform: scale(.98)` en `:active`. Nada de `ease` por defecto ni `linear`.
- Coreografía del hero: orquestada con stagger de 60–90 ms (kicker → titular por líneas/palabras con máscara de overflow → texto → CTAs → media), el vídeo/imagen hace un reveal con clip-path o scale 1.08→1 en 1.4 s.
- Scroll reveals con IntersectionObserver (una sola instancia, `unobserve` tras revelar), stagger por columnas en rejillas (max 6 items escalonados, el resto sin retraso), imágenes con reveal por clip-path `inset(0 0 100% 0)→inset(0)` + scale 1.1→1.
- Contadores: count-up con easing expo-out 1.6 s al entrar en pantalla, `font-variant-numeric: tabular-nums`.
- Transición de vista entre lista y ficha: View Transitions API (`document.startViewTransition`) con fallback a fade+translate; la foto de la tarjeta hace shared-element morph hacia la foto de la ficha (`view-transition-name` dinámico) cuando esté soportado.
- Lightbox: apertura con scale .96→1 + fade, cambio de imagen con crossfade 250 ms, swipe con seguimiento 1:1 del dedo, cierre con Escape.
- Hover de tarjetas: la imagen escala 1.04 con 700 ms expo-out dentro de su contenedor con overflow hidden, el título se desplaza 4px, nada de saltos de layout.
- Botones: efecto "magnético" sutil (≤6px) solo con puntero fino; flecha que se desliza.
- Cabecera: se compacta/oculta con scroll (transform), indicador activo de sección.
- Parallax muy sutil (≤24px) solo en medios del hero, con rAF y `passive` listeners, desactivado en móvil.
- `prefers-reduced-motion: reduce`: sin parallax ni translate/scale; solo fades cortos o nada. Verifica que el contenido sigue visible sin JS de animación.
- Sin layout shift (CLS ≈ 0): reserva `aspect-ratio`/width+height en TODAS las imágenes; fuentes con `font-display:swap` y fallback métrico similar.
- 60 fps: cero `setInterval`; un solo rAF compartido; comprobar que no hay jank al hacer scroll con 157 tarjetas (usa `content-visibility:auto` + `contain-intrinsic-size` en tarjetas fuera de pantalla).

## Reglas globales

- Edita SOLO tu `frontend/proposals/<tu-propuesta>/` (y `docs/shots/<x>/` para capturas). NO toques `frontend/shared/`, otras propuestas, ni backend. NO git add/commit/checkout: el orquestador commitea.
- Marca y tipografía del cliente (Playfair Display + DM Sans; negro #0a0a0a, oro #C3A350/#7B6736, gris #A1A1A1). Firma del diseñador "Ontwerp: Juan Pablo" en el footer. El nombre de otro proyecto del equipo no puede aparecer jamás en el código ni en los textos.
- Idioma de la interfaz: neerlandés, como el sitio del cliente (ya lo es en las propuestas).
- Cada propuesta conserva su identidad de diseño actual (A mejora del sitio actual oscuro/dorado, B inmersiva con vídeo, C luminosa/ivory, D comunidad con mapa y calendario). Reutiliza su sistema visual para las vistas nuevas.
- Servidor ya activo en http://localhost:3917/proposals/<x>/?noapi=1 (no lo pares). Navegador `mcp__Claude_Browser__*`: UNA pestaña propia (tabs_create), ciérrala al terminar. Verifica a 1440, 1024 y 375 px: sin overflow horizontal, consola limpia, 0 imágenes rotas, filtros, ficha de perfil con enlace profundo, ficha de evento con lightbox, formulario (campos nuevos) y el `?noapi=1`. Mide con JS (`getBoundingClientRect`) en vez de adivinar y NO dejes espacios sobrantes (filas huérfanas, columnas vacías, gaps >120px).
- Responde con: qué construiste (por punto 1–8), qué animaciones nuevas, medidas, y lo que NO pudiste verificar. No inventes resultados.
