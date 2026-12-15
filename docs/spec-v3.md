# Spec v3: feedback de Gunter (cliente) → 3 propuestas nuevas + panel de gestión

Cliente: Gunter Broodcoorens (Ondernemers Vlaanderen). Eligió la propuesta **D** y pidió afinarla. Estos son SUS requisitos (de dos correos del 14 dic 2026 y del brief del 8 dic). Todo lo de aquí es obligatorio salvo que diga "opcional". Léelo entero antes de escribir código.

## 1. Lo que dijo Gunter (NL → ES)

- "Niet echt overtuigd" de las 4 propuestas. La 4ª (D) es la mejor "mits wat finetuning". 
- Hay que ver **en la home** que el empresario puede **elegir entre ser member o ser partner**. Botones **"Word member"** y **"Word partner"** (con su cuestionario) **lado a lado** para que elijan; los datos a rellenar son los mismos para todos.
- No le convencen las tarjetas que cambian a la derecha. **El fondo (vídeo dorado) de la web actual es más fuerte** → el hero debe usar ese vídeo (`assets/hero-bg.mp4` + `hero-poster.jpg`, cópialos de `frontend/proposals/d-comunidad/assets/`).
- "ZOEK ECHT EEN OVERTUIGENDE HOMEPAGE": la home tiene que convencer y se debe entender al instante qué es Ondernemers Vlaanderen.
- Orden de la home (debajo del hero): **1 Ontdek onze members · 2 Ontdek onze business club (partners) · 3 Events & agenda · 4 Concept · 5 Founder**.
- Business club: usar los **retratos de los partners** que ya tienen. Slugs en `directory.json`: `gunther-de-vleeshouwer` (Investinspain), `rob-simons` (Mooze Lifestyle), `tom-noyez`, `niels-van-rijsselberghe` (SBB), `anja-de-mil` (Lichtadvies), `tanja-de-loore` (Bulles de Princesse), `dimitri-maes` (Domein Reigerburg), `saskia-monseur` (SheEO). "Van de andere zetten we voorlopig het logo": prevé el componente tarjeta-logo (un `<svg>`/texto de marca por defecto) para partners sin retrato, aunque hoy no haya datos de otros partners (NO inventes partners ni logos reales).
- Quiere **una página muy bonita para los partners**, y para ellos también un **ONLINE ONDERNEMERSPROFIEL** (perfil online del empresario).
- **No** debe haber la barra con el nº de partners y members; el visitante no debe poder deducir cuántos hay. "Houd die optie open": una constante `SHOW_COUNTS=false` que, puesta a `true`, muestre las cifras. Esto afecta también a: contador de resultados del directorio, "Meer laden (24 van 157)", tooltips, cualquier "157". Con `false` no puede aparecer NINGÚN total de members/partners en ninguna vista.
- **Ondernemingen deja de ser una sección aparte**: la empresa y el podcast van **dentro del perfil del empresario**. Perfil de ejemplo: **Stijn Van Den Bossche (`stijn-van-den-bossche`) + Oaks and Things (`oaks-and-things`, empresa con galería de 7 fotos)**, y el **podcast** en **Lies Van Hoof (`lies-van-hoof`)** (no hay audio real: componente de podcast con maqueta claramente etiquetada "voorbeeld"). Enlaza empresa→persona por el mismo host de `website`.
- Lo que SÍ le gustó (capturas que mandó como "sterker dan de huidige site"): 
  1. El directorio **"Alle ondernemers"**: fila de filtros arriba (Zoek / Provincie / Gemeente / Sector), "Filters wissen" en dorado, **cuadrícula de 6 columnas** de retratos B/N verticales pequeños, nombre en Playfair, cargo y "Gemeente, Provincie" en gris. 
  2. **Concept** como filas numeradas: eyebrow "CONCEPT" con línea dorada; titular "Jouw zichtbaarheid in enkele *stappen*" (cursiva dorada); filas con número dorado `01`, título Playfair grande y descripción gris a la derecha, separadas por líneas finas.
  3. El **formulario "Laat je zien."**: titular enorme con "zien" en cursiva dorada, subtítulo "Vraag je lidmaatschap aan of stel ons een vraag. We antwoorden persoonlijk.", conmutador pastilla (dorada activa) **Word member / Word partner / Contact**, línea dorada "Je betaalt niets bij het aanvragen.", campos en 2 columnas (Voornaam, Naam, Bedrijf, Btw-nummer, E-mailadres, GSM/Telefoon, Website of LinkedIn) + las 5 preguntas, fondo con degradado dorado oscuro.
- Mantener estilo y tipografía actuales (Playfair Display + DM Sans, negro #0a0a0a, oro #C3A350/#7B6736, gris #A1A1A1).
- Brief original (8 dic): members con fotos más pequeñas y proporción original; partners con logo de empresa Y retrato del empresario y más protagonismo desde 2027 (mensaje: "Business Club — meer zichtbaarheid vanaf 2027"); miembros y partners pueden ampliar su perfil con reportage y/o podcast; Concept y Founder a criterio del diseñador; **Gunter debe poder subir fotos, añadir eventos e integrar la newsletter por su cuenta** (→ panel admin, ver §4).

## 2. Datos (ya existen, NO inventes)

`frontend/shared/directory.json` (ver `docs/spec-v2.md` §datos para el esquema): `people[160]`, `events[14]`, `upcoming[2]`, `faq[5]`, `provinces[]`, `sectors[5]`. Imágenes relativas a `frontend/` (desde una propuesta: `../../shared/...`; si empieza por `/` o `http`, déjala tal cual). Fotos con su proporción original (retratos 2:3 verticales, empresas 3:2); lee `dims.json` de tu propuesta si lo creas (puedes copiar el de `d-comunidad/dims.json`).

**Carga de datos**: usa `frontend/shared/data.js` (ya creado): `loadDirectory("../../shared/")` devuelve el objeto con la forma de `directory.json`; intenta `/api/directory` (si hay backend, para que lo editado en el panel se vea) y cae a `directory.json` (GitHub Pages). Con `?noapi=1` salta directo al estático. Incluye `<script src="../../shared/data.js"></script>`.

Rutas hash (SPA, funcionan en Pages): `#/` · `#/ondernemers` (members) · `#/partners` · `#/ondernemer/<slug>` (perfil; sirve a members Y partners, con insignia "Partner · Business Club" si es partner) · `#/agenda` · `#/event/<slug>` · `#/concept` · `#/founder` · `#/word-lid` (member) · `#/word-partner` · `#/contact` · `#/privacy`. **No existe** `#/ondernemingen` ni `#/onderneming/…`.

Formularios: `POST /api/apply` con `{firstName,lastName,company,vat,email,phone,website,membership:"member"|"partner",answers:[5 strings],consent:true}`; `POST /api/contact` con `{firstName,lastName,company,phone,email,topic,message,consent}`; `POST /api/newsletter/subscribe {email,consent}`. Campo trampa `website_hp` (oculto). Con `?noapi=1` o sin backend muestran aviso de demo, sin enviar. Referencia de implementación: `frontend/proposals/d-comunidad/app.js` (sección "formularios").

Founder: Gunter Broodcoorens, foto `frontend/shared/people/gunter-broodcoorens.webp` (720×1080), fotógrafo y fundador, estudio The Spot en Zottegem (copia el texto de la vista founder de D).

Concept/precios/FAQ: textos de D (`index.html` vistas concept) — precios oficiales €350/jaar lid, reportage €500 y podcast €500 eenmalig, bedrijfsreportage €1.000; pillars y "Zo werkt het"; FAQ de `directory.json`. Los precios no se presentan como categoría "Ondernemingen" (es "Bedrijfsreportage").

## 3. Reglas de calidad (heredadas de spec-v2) y globales

- Animaciones de nivel estudio, reglas de `docs/spec-v2.md` (solo transform/opacity/clip-path; expo-out `cubic-bezier(.16,1,.3,1)`; un solo IntersectionObserver y un solo rAF; View Transitions con fallback; `prefers-reduced-motion`; CLS≈0; `content-visibility`). Invoca con la herramienta Skill, ANTES de escribir código, las que apliquen (`impeccable`, `animate`, `choreograph`, `make-interfaces-feel-better`, `animation-performance`, `fix-layout-shift`, `mobile-native`, `break-ui`, `emil-design-eng`). Puedes mirar `mcp__motionsites__find_designs`/`search_prompts` para inspiración, pero el código es HTML/CSS/JS plano, sin frameworks ni CDN, todo local (nada de motionsitescdn).
- Sin frameworks, sin dependencias nuevas, sin build. Una propuesta = `index.html` + `style.css` + `app.js` (+ `dims.json`, `assets/`).
- Idioma de la UI: neerlandés. El nombre de otro proyecto del equipo no puede aparecer jamás en el código ni en los textos. Footer con "Ontwerp: Juan Pablo". Texto legal (privacy/cookies): "tekst te bevestigen door klant".
- Accesibilidad: foco visible, `aria-current`, contraste AA sobre fondo oscuro, `lang="nl"`, botones/enlaces correctos, `<dialog>` para el lightbox.
- Móvil primero de verdad: a 375 px sin overflow horizontal; objetivos táctiles ≥44px; los dos botones member/partner pueden apilarse en móvil pero deben verse juntos en el primer pantallazo.
- Edita SOLO tu carpeta `frontend/proposals/<tuya>/` (y `docs/shots/<x>/`). NO toques `shared/`, otras propuestas ni el backend (salvo el agente admin). NO git add/commit/checkout: commitea el orquestador. Servidor activo en `http://localhost:3917/proposals/<x>/?noapi=1` (no lo pares; añade `&t=<n>` a la URL para forzar recarga, y usa `?noapi=1&t=N#/ruta`, NUNCA pongas `&t=` después del `#`). Navegador `mcp__Claude_Browser__*`: UNA pestaña propia (`tabs_create`), ciérrala al terminar. Nota: el panel del navegador va lento y estrangulado; los reveals pueden tardar: fuerza `.in` por JS al hacer capturas y no concluyas que "falta una imagen" sin medir `naturalWidth`.
- Verifica a 1440, 1024 y 375 px, para TODAS tus rutas: scrollWidth == ancho, 0 imágenes rotas, consola limpia, ningún total de members/partners visible (busca con regex `\b1[0-9]{2}\b` y cifras), "[otro-proyecto]" ausente, ficha de Stijn con reportage y galería, ficha de Lies con podcast, partners con retrato, formularios con las 3 pestañas, lightbox. 
- Responde con: qué construiste (checklist §1 punto por punto: ✔/✘/parcial), animaciones, mediciones, y lo que NO pudiste verificar. No inventes resultados.

## 4. Reparto

- **D2** (`frontend/proposals/d2-comunidad-plus/`, copia de D ya hecha): mejorar D al máximo: página de partners espectacular con perfil online por partner, home más convincente, pulido global, todo el §1. Mantiene la identidad de D (comunidad, glass, calendario) sin mapa.
- **E** (`frontend/proposals/e-split/`): propuesta nueva, editorial/revista: hero con vídeo y **elección dividida a pantalla completa (Word member | Word partner)**, numerales enormes, "portretwand" (muro de retratos con scroll horizontal anclado), partners como "portadas" con retrato + placa de logo.
- **F** (`frontend/proposals/f-profiel/`): propuesta nueva, "producto": la home **demuestra el perfil online** con scrollytelling (un perfil que se va armando: retrato → bio → reportage → podcast), business club como perfiles de partner (retrato + logo), directorio en rejilla de 6, agenda con tira de calendario.
- **Admin** (`frontend/admin/` + `backend/`): panel para que Gunter gestione solo (ver tarea del agente).
