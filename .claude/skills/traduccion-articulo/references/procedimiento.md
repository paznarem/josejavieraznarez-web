# Procedimiento de traducción al inglés — v3 (9-12-2026)

Sustituye al «Prompt de traducción v2 (post-auditoría UX)». Lo que cambia respecto a la v2: el modo oscuro ya no se copia en cada página (lo hace `js/tema.js`); se añaden canónica, hreflang, imagen al compartir y sitemap; los commits van en español; y nada se sube a `main`: se abre una PR.

---

## Paso 0 — Antes de empezar

- Estás en la rama de la migración (o en una nueva desde `main` actualizado, si solo se traduce). Nunca en `main`.
- Archivos de referencia:
  - `translation-glossary.md`: **terminología obligatoria**. Si un término aparece ahí, usa exactamente esa traducción.
  - Un artículo inglés existente como modelo de rutas, menú y selector: `en/blog/colecho-1.html` (de serie) o `en/blog/que-ocurre-en-cada-sesion.html` (suelto).
  - `blog-template.html`, fuente de verdad para CSS, scripts y estructura.
- Si `en/blog/<archivo>.html` ya existe (artículo reescrito), se actualiza: cambia el cuerpo y lo que haya cambiado en español; el resto se conserva.

## Paso 1 — Crear la página

Parte de la versión española ya maquetada (`blog/<archivo>.html`): mismo `<style>`, mismos scripts y misma estructura. Se traduce el texto y se ajustan rutas; no se rehace la maqueta.

## Paso 2 — Qué se traduce (todo lo visible y los metadatos)

- `<title>`, `meta description`, `og:title`, `og:description`.
- ld+json: `headline`, `description`, `isPartOf.name`, `author.jobTitle` («Contextual Psychologist»).
- Menú: Cómo trabajo → How I work, Sobre mí → About me, Servicios → Services, Blog, Contactar → Contact; `aria-label` del botón del menú.
- Categoría (Crianza y familia → Parenting and family, Música y miedo escénico → Music and stage fright, Vida cotidiana → Everyday life; comprueba cómo la traducen los demás artículos ingleses y usa la misma).
- Serie: nombre traducido en `<title>`, meta, ld+json, insignia («Series: <Name> · Article N of M»), índice («See all articles in the series»), `series-transition` («SERIES:», «Article X of Y», «← Previous», «Next →») y relacionados. **Nada en español.**
- Títulos de las otras partes de la serie y de los relacionados.
- «Por» → «By»; «N min de lectura» → «N min read»; «Volver al blog» → «Back to blog».
- Todo el cuerpo: párrafos, `h2`, `h3`, rótulos de los bloques (infobox, scenario, practice…), diálogos, cierre. Se mantiene la estructura exacta de párrafos y bloques, las negritas y las cursivas. La firma sigue siendo `José Javier`.
- Barra de compartir: «Compartir» → «Share», «¡Copiado!» → «Copied!», «Descargar PDF» → «Download PDF», y sus `aria-label`.
- CTA: título («Did this article resonate with you?»), texto y botón «Message me on WhatsApp»; el mensaje del enlace de WhatsApp en inglés, como en los demás artículos ingleses.
- Relacionados: «Más artículos de la serie» → «More articles in the series».
- Pie: enlaces («Legal Notice», «Privacy Policy», «Consent and Fees»), texto legal y `footer-colegiado` («Registered psychologist · COP-N-02089», como en los demás). El enlace «Cookies» lo añade `js/comun.js`: no se escribe.
- Botones y avisos: apariencia (`aria-label="Dark mode"`, tooltip «Night reading mode»), lectura inmersiva («Immersive reading»), aviso de cookies (`aria-label="Cookie notice"` y su texto), `aria-label` de los flotantes.
- Nota de intensidad, si la hay.

Los textos que generan los scripts (marcador de lectura, tiempo de lectura, menú de apariencia) ya detectan el idioma por `lang`: no se tocan.

## Paso 3 — Tono

- Inglés natural, claro y directo; no una traducción palabra por palabra.
- Mismo registro clínico-divulgativo y misma voz: frases cortas, «Not X. But Y.», preguntas directas, condicionales («can», «tends to») intactos.
- **Términos técnicos: siempre del glosario.** Si un término no está, usa la traducción estándar de la literatura de CBS/ACT en inglés, apúntalo para el informe y añádelo al glosario (Paso 7).
- Nunca se simplifica la terminología técnica (CBS, ACT, RFT, PBT, *psychological flexibility*, *defusion*…): se mantiene visible, igual que en español.

## Paso 4 — Ajustes técnicos

- `<html lang="en">`.
- **Canónica y hreflang** en la versión inglesa, como en `en/blog/colecho-1.html`:
  ```html
  <link rel="canonical" href="https://josejavieraznarez.com/en/blog/<archivo>.html">
  <link rel="alternate" hreflang="es" href="https://josejavieraznarez.com/blog/<archivo>.html">
  <link rel="alternate" hreflang="en" href="https://josejavieraznarez.com/en/blog/<archivo>.html">
  <link rel="alternate" hreflang="x-default" href="https://josejavieraznarez.com/blog/<archivo>.html">
  ```
  Y en la española, que esté la línea `hreflang="en"`; si no está, añádela.
- **Rutas** (la página está un nivel más abajo): lo que en español es `../` pasa a `../../`, salvo:
  - Páginas principales que tienen versión inglesa: `../como-trabajo.html`, `../sobre-mi.html`, `../index.html#servicios`, `../index.html#contacto`, `../aviso-legal.html`, `../consentimiento-tarifas.html` (apuntan a `en/…`).
  - Enlaces entre artículos ingleses: relativos dentro de `en/blog/` (`colecho-2.html`).
  - «Back to blog» y «Blog» del menú: `index.html` (el índice inglés, `en/blog/index.html`).
  - Los archivos comunes van con ruta absoluta (`/js/tema.js?v=…`, `/css/comun.css?v=…`, `/js/comun.js?v=…`) y no cambian.
- **Instagram:** la cuenta inglesa `https://www.instagram.com/jjaznarez.psychologist/` en el menú y en el flotante. TikTok sigue siendo `@jjaznarez.psicologo`.
- **Selector de idioma**, justo antes de «Contact» / «Contactar»:
  - En la inglesa: `<li><a href="../../blog/<archivo>.html" style="border:1px solid rgba(107,127,94,0.3);padding:0.2rem 0.6rem;border-radius:4px;font-size:0.82rem;font-weight:500;color:var(--sage-dark);">ES</a></li>`
  - En la española (si no lo tiene): `<li><a href="../en/blog/<archivo>.html" style="…mismo estilo…">EN</a></li>`
- **Enlaces a artículos sin versión inglesa** (índice de serie, anterior/siguiente, relacionados): apuntan a `../../blog/<nombre>.html` con `<!-- TODO: update link when EN version exists -->` al final de la línea.
- Google Analytics con consentimiento, intacto (G-B6YNTT8HL4).

## Paso 5 — Tarjeta en el índice inglés

`en/blog/index.html` lista solo los artículos traducidos, con la misma estructura que el índice español (tres secciones con los mismos `id`: `vivir-lo-que-vale`, `crianza-consciente`, `ansiedad-escenica`).

- **Artículo suelto:** una `blog-card` en su sección, con el formato de las que ya hay (categoría en inglés, título, extracto y «Read →»). El extracto, a partir de la `meta description` inglesa.
- **Parte de una serie:** un `<li>` en la `series-card` de esa serie, en su orden, y actualiza el contador («Series · N articles»). Si es la primera parte traducida de la serie, crea la `series-card` (copia el formato y traduce el título y la descripción de la tarjeta española).
- Si la sección de música deja de tener solo un artículo en inglés, revisa la nota de su descripción que remite al blog en español.
- El índice español no se toca: su selector «EN» ya apunta al índice inglés.

## Paso 6 — Herramientas del repo

```bash
python3 herramientas/imagenes-compartir.py en/blog/<archivo>.html   # imagen al compartir en inglés
python3 generate_sitemap.py
```

Si el título inglés ha cambiado en una página que ya tenía imagen, pásale el archivo igualmente (solo crea las que faltan si no se le indica).

## Paso 7 — Comprobación

- [ ] `<html lang="en">`.
- [ ] Ningún texto visible en español (salvo nombres propios, la firma y siglas de leyes españolas): revisa la página entera, también `aria-label`, `alt` y `title`.
- [ ] Nombre de la serie en inglés en todos sus sitios.
- [ ] Canónica y hreflang correctos en las dos versiones.
- [ ] Selector ES en la inglesa y EN en la española.
- [ ] Instagram `jjaznarez.psychologist` en el menú y el flotante.
- [ ] Rutas: ningún enlace roto (comprueba que cada `href` relativo existe en el repo).
- [ ] Cada enlace a un artículo sin versión inglesa lleva el comentario TODO.
- [ ] `js/tema.js`, `css/comun.css` y `js/comun.js` enlazados; ningún resto del modo oscuro antiguo (`grep -n "getItem('dark-mode')"` → nada).
- [ ] Términos técnicos según el glosario.
- [ ] Tarjeta o entrada de serie en `en/blog/index.html`, con el enlace funcionando.
- [ ] Imagen al compartir en `og/en/blog/` y sitemap actualizado.

## Paso 8 — Glosario

Cada término nuevo que hayas decidido se añade a `translation-glossary.md`, en su tabla, con el mismo formato. Así la próxima traducción usa el mismo.

## Paso 9 — Commits y PR

Commits en español, por ejemplo:
- `Versión inglesa: «<Title>» (en/blog/<archivo>.html)`
- `Enlace EN en la versión española de <archivo>`
- `Glosario de traducción: términos nuevos` (si los hay)

Con las líneas de coautoría que correspondan a la sesión.

Después, `git push` de la rama (nunca a `main`) y **PR con la descripción en español**: qué artículo, qué se ha creado o cambiado en cada idioma, enlaces que apuntan a la versión española (TODO), términos nuevos del glosario y lo que haya que decidir. Si va encadenada a la migración, la PR cubre las dos etapas.

Cuando Pablo fusione: comprobar que GitHub Pages ha publicado y que las dos versiones en directo muestran el cambio.

## Informe final (para Pablo, breve)

- Enlaces que apuntan a la versión española (con TODO), uno por línea.
- Términos que no estaban en el glosario y la traducción elegida.
- Cualquier texto que no se haya podido traducir o que dependa de una decisión.

---

## Aprendizajes

Lo que se ha aprendido al traducir. **Cada vez que Pablo o José Javier corrijan una traducción, se añade aquí una línea** (fecha, artículo, qué pasó y qué hacer) y, si es un término, también a `translation-glossary.md`, en la misma PR.

- **9-12-2026, serie «Autocompasión».** Los nombres de las series se traducen («Colecho» → «Co-sleeping», «Autocompasión» → «Self-compassion»); la línea antigua del glosario que decía lo contrario se ha corregido.
- **9-12-2026.** «Malestar» es siempre «distress»; «contacto con el momento presente», «present-moment awareness» (glosario), aunque la literatura use también «contact with the present moment».
- **9-12-2026.** En inglés se aplica el mismo criterio que en español: en el cuerpo, «contextual psychology» y los procesos, sin nombres de terapias ni autores; la nota final lista las terapias, nunca autores (13-12-2026: «the Mindful Self-Compassion program (MSC), Compassion-Focused Therapy (CFT)»).
- **9-12-2026.** La navegación de series en `en/blog/` también es manual: al añadir una serie, revisar el `series-transition` de la serie anterior y el `article-nav` del artículo siguiente, y quitar los TODO que dejen de hacer falta.
- **15-12-2026, serie «"What will they think of me?"».** Las comillas españolas «» pasan a comillas rectas dobles "…" en inglés, también en títulos y en el nombre de la serie. «Compases» → «measures» (inglés americano). La serie sustituye a un artículo al que apuntaban con TODO varios artículos ingleses: al publicarla, quitar esos TODO y apuntar a la versión inglesa; y el `article-nav` del artículo inglés siguiente («¿Qué ocurre…?») pasa a la última parte.
- **16-12-2026, serie «Neither less nor more than anyone».** Teléfonos de ayuda españoles (112, 016): se mantienen y se añade «in Spain» para el lector de fuera, sin inventar equivalentes de otros países. Un refrán español sin equivalente claro se traduce literal con «As the Spanish saying goes». «Conductas narcisistas» es siempre «narcissistic behaviors», nunca «a narcissist» como etiqueta de la persona.
- **17-12-2026, serie «Our procrastination, our companion».** Para traducir una serie larga con un script: escribir el inglés en Markdown con los mismos bloques que el español (mismo número de párrafos, mismos hablantes y listas) y comprobarlo antes de maquetar; los recuadros y bloques se deciden con el texto español. En títulos y texto visible, las comillas rectas van sin escapar; en atributos (`content`, `alt`), como `&quot;`. La línea de ayuda: «if you are in Spain, call 024; if there is immediate danger, 112. Elsewhere, contact your local emergency number.»

- **18-12-2026, series «Lately everything is hard» y «First-aid kit for a wave of sadness».** Los bloques de escena (`scenario-block`) deben ser **los mismos que en español**, índice a índice: la regla que los detecta por «N años» no sirve en inglés («A woman of thirty-five») y el inglés se quedó sin ellos. Se copian los índices de bloque del español al maquetar y se comprueba con un script que cuenta, por parte, `scenario-block`, `infobox`, `practice-block`, `h2`, `h3`, listas, enlaces, `strong`, `em` y anclas en las dos páginas (la comprobación de estructura sobre el Markdown no lo detecta). Los enlaces a artículos sin versión inglesa se generan solos con `../../blog/…` y el TODO. Nombres de las series y términos nuevos, en el glosario: desgana = listlessness, ocasiones = chances, oleada = wave, botiquín = first-aid kit, gestoría = «accounting and paperwork firm». Teléfonos 024, 112, 016 y ANAR se mantienen con «if you are in Spain» y «elsewhere, your local emergency number». Fallo previo en `main`, no corregido aquí: el `headline` del JSON-LD de las páginas inglesas de procrastinación arrastra texto de otra serie; el constructor de estas páginas regenera el JSON-LD con `json.dumps`.

- **19-12-2026, series «Stress and anxiety: what if the problem were not feeling them?» (21) y «First-aid kit for an anxiety crisis» (9).** Misma técnica que el 17 y el 18-12 con un script: el inglés va en `borradores/en-<serie>-NN.md`, con los mismos bloques que el español, y una **fuente única de verdad para títulos, subtítulos y metadescripciones** (`en_headers.json`): el script falla si la cabecera del Markdown inglés no coincide con ella. El script también copia del español, índice a índice, escenas, cuadros de información y la lista de saltos de las tarjetas; copia el CSS de tablas de la parte española que lo necesite; y reescribe como `../../blog/X.html` + `<!-- TODO: update link when EN version exists -->` los enlaces a páginas sin versión inglesa. Decisiones de vocabulario: «crisis» de ansiedad → «anxiety attack» en el texto («una crisis» → «an attack») y «anxiety crisis» solo en el nombre de la serie; «oposición» → «civil-service exam»; «escuela infantil» → «preschool»; «selectividad» → «university entrance exams»; «Soy de ansiedad» → «I'm an anxious person» (todo en `translation-glossary.md`). Las series citadas sin página inglesa llevan el nombre inglés del glosario hasta que existan. Los teléfonos 024/112/016 se mantienen con «in Spain» y «elsewhere, your local emergency number». Tras traducir, comprobar por página que ES y EN tienen el mismo número de escenas, cuadros, `h2`, listas, citas, negritas y enlaces, y que no queda texto español visible.
- **20-12-2026, series «I'm afraid and I don't know what to do about it» y «First-aid kit for when fear appears».** 22 páginas. Las escenas del inglés se copian **por índice** del español (el constructor las lee de la página ES y comprueba que el bloque sea un párrafo); no se detectan por «N años». Comprobar con un script la paridad ES/EN por página (scenario-block, infobox, h2, h3, listas, tablas, strong, em, enlaces, anclas): al hacerlo apareció una negrita que faltaba. Al maquetar con una página base de otra serie, no reemplazar el nombre base con un `replace` global: rompe enlaces como `…-barrera-21.html` (se reescribe con `(?![\w-])`). «Echarse atrás» = «to back out», «el trozo» = «the piece», «plantón» = «no-show»; las letras de una clave (P/T) pueden cambiar si la traducción cambia (P/R, «protects/reassures») mientras sea coherente en todo el texto. Las menciones antiguas a «El miedo y lo que hacemos con él» (cinco artículos, ES y EN) pasan al nombre nuevo con enlace a la primera parte.
- **22-12-2026, series «When I get angry» y «First-aid kit for anger».** El inglés se escribe en Markdown con la misma estructura que el español (`borradores/ira/en/`), con títulos y metadescripciones en un único `meta.json`; comprobar la paridad sobre el Markdown antes de generar el HTML dio 0 diferencias a la primera. «Llama al 112/024» dentro del texto lleva «in Spain (elsewhere, your local emergency number)». Antes de enlazar series o artículos ya publicados, copiar el título exacto de su `h1` inglés.
