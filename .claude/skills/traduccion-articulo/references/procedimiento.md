# Procedimiento de traducción al inglés — v4 (22-12-2026)

Todo va por rama y PR, con los commits en español. Cada comprobación se hace una vez, al final: lo que ya ha salido bien no se repite, salvo que el archivo haya cambiado después.

---

## Paso 0 — Antes de empezar

- Estás en la rama de la migración (o en una nueva desde `main` actualizado, si solo se traduce). Nunca en `main`.
- Archivos de referencia:
  - `translation-glossary.md`: **terminología obligatoria**. Si un término aparece ahí, usa exactamente esa traducción.
  - Un artículo inglés existente como modelo de rutas, menú y selector: la última parte de la serie inglesa más reciente, o `en/blog/que-ocurre-en-cada-sesion.html` si es un artículo suelto.
  - `blog-template.html`, fuente de verdad para CSS, scripts y estructura.
- Si `en/blog/<archivo>.html` ya existe (artículo reescrito), se actualiza: cambia el cuerpo y lo que haya cambiado en español; el resto se conserva.

## Paso 1 — Crear la página

**Artículo suelto:** parte de la versión española ya maquetada (`blog/<archivo>.html`): mismo `<style>`, mismos scripts y misma estructura. Se traduce el texto y se ajustan rutas; no se rehace la maqueta.

**Serie:** el inglés se escribe en Markdown, en `borradores/<serie>/en/`, con los mismos bloques que el español, y se maqueta con `python3 herramientas/maquetar-serie.py borradores/<serie> en` (formato en `herramientas/README-series.md`).
- Títulos, subtítulos y metadescripciones, en `en/meta.json`, escritos antes que los textos.
- **Antes** de maquetar, `python3 herramientas/comprobar-serie.py borradores/<serie> --textos`: compara bloques, negritas, cursivas y enlaces de los dos idiomas.
- Los pasos 4, 5 y 6 los hace el script, salvo el selector «EN» de la página española, que ya viene de la página base. Las frases añadidas en otros artículos se traducen a mano.

## Paso 2 — Qué se traduce (todo lo visible y los metadatos)

- `<title>`, `meta description`, `og:title`, `og:description`. El `<title>` inglés es «Título — José Javier Aznárez | Contextual Psychologist» y sale del título inglés, **no** del `<title>` español, que es el de Google.
- ld+json: no se traduce a mano; lo genera `herramientas/datos_estructurados.py` a partir de la página inglesa (Paso 6).
- Menú: Cómo trabajo → How I work, Sobre mí → About me, Servicios → Services, Blog, Contactar → Contact; `aria-label` del botón del menú.
- Tema (etiqueta de encima del título): no se traduce a mano. Lo escribe `node herramientas/indice-blog.js`, con el nombre inglés de `herramientas/blog/datos.json` (los 13, en `translation-glossary.md`).
- Serie: nombre traducido en `<title>`, meta, ld+json, insignia («Series: <Name> · Article N of M»), índice («See all articles in the series»), `series-transition` («SERIES:», «Article X of Y», «← Previous», «Next →») y relacionados. **Nada en español.**
- Títulos de las otras partes de la serie y de los relacionados.
- «Por» → «By»; «N min de lectura» → «N min read» (el número lo pone `indice-blog.js`, contando el texto inglés); «Volver al blog» → «Back to blog».
- Todo el cuerpo: párrafos, `h2`, `h3`, rótulos de los bloques (infobox, scenario, practice…), diálogos, cierre. Se mantiene la estructura exacta de párrafos y bloques, las negritas y las cursivas. La firma sigue siendo `José Javier`.
- Barra de compartir: «Compartir» → «Share», «¡Copiado!» → «Copied!», «Descargar PDF» → «Download PDF», y sus `aria-label`.
- CTA: título («Did this article resonate with you?»), texto y botón «Message me on WhatsApp»; el mensaje del enlace de WhatsApp en inglés, como en los demás artículos ingleses.
- Relacionados: «Más artículos de la serie» → «More articles in the series».
- Pie: enlaces («Legal Notice», «Privacy Policy», «Consent and Fees»), texto legal y `footer-colegiado` («Registered psychologist · COP-N-02089», como en los demás). El enlace «Cookies» lo añade `js/comun.js`: no se escribe.
- Botones y avisos: apariencia (`aria-label="Dark mode"`, tooltip «Night reading mode»), lectura inmersiva («Immersive reading»), aviso de cookies (`aria-label="Cookie notice"` y su texto), `aria-label` de los flotantes.
- Nota de intensidad, si la hay.

Los textos que generan los scripts (marcador de lectura, menú de apariencia) ya detectan el idioma por `lang`: no se tocan.

## Paso 3 — Tono

- Inglés natural, claro y directo; no una traducción palabra por palabra.
- Mismo registro clínico-divulgativo y misma voz: frases cortas, «Not X. But Y.», preguntas directas, condicionales («can», «tends to») intactos.
- **Términos técnicos: siempre del glosario.** Si un término no está, usa la traducción estándar de la literatura de CBS/ACT en inglés, apúntalo para el informe y añádelo al glosario (Paso 8).
- Nunca se simplifica la terminología técnica (*psychological flexibility*, *defusion*, *relational frames*…): se mantiene visible donde lo está en español, y las siglas (ACT, RFT, PBT…) solo donde el español las trae.

### Relectura del inglés, sin el español delante

Al terminar de traducir y **antes de maquetar**, relee cada parte entera en inglés, sin volver al español, como la leería alguien que no sabe que es una traducción. Donde te pares, reescribe la frase. Después, vuelve al español solo para comprobar que las frases reescritas dicen lo mismo, con sus negritas y sus términos.

Lo que suele fallar:
- «Para qué te sirve lo que haces» calcado: «what what you do is for» → «what purpose the things you do serve», «what this does for you».
- Subordinadas en el orden del español: «the evening is when the empty house is felt most» → «evenings are when the house feels emptiest».
- «That…» como sujeto: «That it hurts again isn't going backwards» → «Hurting again isn't going backwards».
- «Ella» por «la persona»: en inglés es «them», no «her», si no se sabe quién es.
- Infinitivo donde va gerundio: «accepting is to stop fighting» → «accepting means no longer fighting».
- Oficios y trámites sin equivalente («gestoría»): se dice para qué se va, no se traduce el nombre.

- Sin contracciones, el texto suena rígido: «do not», «it is», «you are» → «don't», «it's», «you're». Sin contraer, solo donde haya énfasis («I am responsible for what I do») y en las frases con teléfonos o riesgo. Se ponen leyendo, no con un reemplazo: a ciegas salen «how useless you're» o «added to it's called», y cambian los títulos citados («Some pains we cannot avoid»).
- «Recuperar» y «distinguir» calcados una y otra vez: «recover the words», «distinguish what is left» → «go back to the words», «think of a time when…», «separate», «tell … from …».
- «Lo que falta por hacer»: «pending» casi nunca es natural → «unresolved», «still needs to be dealt with», «hasn't been sorted out».
- Sustantivos abstractos donde el inglés usa un verbo: «the possibility of rehearsing another response depends on…» → «whether we can practice a different response depends on…».
- «Ensayar» una respuesta o una pausa es «practice»; «rehearse», para lo que se repite en la cabeza o de memoria.
- Británico sin querer: «timetable», «queue», «mobile», «programme», «centre», «towards», «have a shower» → «schedule», «line», «phone», «program», «center», «toward», «take a shower».
- Raya a la española (« —así— »): en inglés americano va pegada a las dos palabras, «feel—rage, sadness, nothing—doesn't», y sin coma detrás.
- El término inglés repetido entre paréntesis: «pliance (*pliance*)». El paréntesis del español sobra, porque la palabra ya es inglesa: se quita y la explicación va seguida.
- «Quien…» como sujeto: «whoever insists», «whoever resigns themself» → «people who insist», «a man who resigns himself», «if you never rest».
- Definir con el verbo «ser»: «accepting is stopping arguing» → «accepting means no longer having the same argument».
- «Here we look at… Here you'll learn to…» en la entradilla: el segundo «here» sobra → «You'll learn to…».
- «Una herramienta: …», «Una frase: …» sin verbo → «Here's a tool: …», «Here's a sentence to take with you: …».
- «Reclamar» no es «claim» a secas: «pursue it», «press for an answer», «ask for». «Actuación» no es «action» suelta ni «actuation»: «something you can do».
- «What is missing», «what is there», «what is lost» seguidos: di el sujeto («what you've lost», «what you still need»).
- Palabras que en inglés dicen otra cosa: «the washing» es la colada; «cover» no es un relevo; «a post» no es una plaza.
- «Sentence» por «condena» se lee como «frase», más aún donde se pide escribir frases: «a verdict on the whole person».
- «Respondimos mirando…» en la entradilla: «We answered by looking at…» → «Our answer was to look at…».
- «Aquí no se recomienda…», «se busca protección», «se nota la pregunta»: la pasiva impersonal, una detrás de otra, deja el texto sin nadie. En inglés se dice quién: «you», «we», «someone».
- «Una persona…» al empezar una escena: «A person…» suena a caso clínico → «Someone…» o quien sea («A woman…»), con el mismo sujeto en toda la escena.
- «Tell X from Y» con X larga obliga a leer dos veces («tell privacy that someone wants from…») → «separate X from Y» o dos frases.
- Los pisos no coinciden: «primer piso» es «second floor».

`comprobar-serie.py` avisa de las palabras dobles («what what»); el resto solo se ve leyendo. En el informe se dice qué partes se han releído así.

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
  - Los archivos comunes van con ruta absoluta (`/js/tema.js?v=…`, `/css/comun.css?v=…`, `/js/comun.js?v=…`) y no cambian. Tampoco el `preload` de la fuente (`/fuentes/…`).
- **Instagram:** la cuenta inglesa `https://www.instagram.com/jjaznarez.psychologist/` en el menú y en el flotante. TikTok sigue siendo `@jjaznarez.psicologo`.
- **Selector de idioma**, justo antes de «Contact» / «Contactar»:
  - En la inglesa: `<li><a href="../../blog/<archivo>.html" style="border:1px solid rgba(107,127,94,0.3);padding:0.2rem 0.6rem;border-radius:4px;font-size:0.82rem;font-weight:500;color:var(--sage-dark);">ES</a></li>`
  - En la española (si no lo tiene): `<li><a href="../en/blog/<archivo>.html" style="…mismo estilo…">EN</a></li>`
- **Enlaces a artículos sin versión inglesa** (índice de serie, relacionados, texto): apuntan a `../../blog/<nombre>.html` con `<!-- TODO: update link when EN version exists -->` al final de la línea.
- Google Analytics con consentimiento, intacto (G-B6YNTT8HL4).

## Paso 5 — Página inglesa del blog y buscador

`en/blog/index.html` no se edita a mano: la escribe `node herramientas/indice-blog.js`, solo con las lecturas que existen en `en/blog/` (`herramientas/README-blog.md`).

- **Nombre y descripción en inglés** de la serie o del artículo: campo `en` de su entrada en `herramientas/blog/datos.json` (en las series lo pone `maquetar-serie.py` desde `en/meta.json`).
- **Frases cotidianas en `herramientas/blog/frases-en.json`**, entre 10 y 20 por lectura. Se escriben en inglés, como lo diría alguien de allí; no se traducen las españolas.
- Después: `node herramientas/indice-blog.js`, `node update-nav.js` y `node herramientas/probar-buscador.js`. Los enlaces del final de la lectura (anterior, siguiente y serie relacionada) los escribe `update-nav.js`, solo hacia páginas que existen en inglés: no se traducen a mano ni llevan TODO.

## Paso 6 — Herramientas del repo

```bash
python3 herramientas/imagenes-compartir.py en/blog/<archivo>.html   # imagen al compartir en inglés
python3 herramientas/datos_estructurados.py                        # ld+json; siempre después de las imágenes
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
- [ ] Releído entero en inglés, sin el español delante (Paso 3).
- [ ] Mismo número de `scenario-block`, `infobox`, `practice-block`, `h2`, `h3`, listas, tablas, `strong`, `em`, enlaces y anclas que la página española.
- [ ] Teléfonos con «in Spain» y la alternativa para quien está fuera.
- [ ] `node herramientas/indice-blog.js --comprobar`, `node update-nav.js --comprobar` y `node herramientas/probar-buscador.js`, sin fallos.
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

**El mensaje a Pablo lleva siempre el enlace completo de la PR.** Después de fusionar, se sigue el Paso 9 de la migración (despliegue y web en directo con Firecrawl), con una página en cada idioma.

## Informe final (para Pablo, breve)

Si va encadenada a la migración, un solo informe con los puntos de aquella, más estos:
- Enlaces que apuntan a la versión española (con TODO), uno por línea.
- Términos que no estaban en el glosario y la traducción elegida.
- Cualquier texto que no se haya podido traducir o que dependa de una decisión.
- Que el inglés no lo ha revisado nadie, mientras sea así.

---

## Reglas aprendidas

Lo que ha fallado alguna vez, ya convertido en regla. **Cuando Pablo o José Javier corrijan una traducción, se corrige el paso que toque o se añade aquí una línea**, en la misma PR: la regla, no la historia de la serie. Si es un término, va a `translation-glossary.md`. El relato de cada serie hasta el 22-12-2026 está en `historial-aprendizajes.md`.

**Contenido**
- En el cuerpo, «contextual psychology» y los procesos, sin nombres de terapias ni autores. La nota final lista las terapias, nunca autores.
- Los nombres de las series se traducen. Antes de enlazar una serie o un artículo ya publicado, se copia el título exacto de su `h1` inglés. Una serie sin publicar lleva el nombre inglés del glosario.
- **Teléfonos españoles** (112, 024, 016, ANAR): se mantienen, con «in Spain» y «elsewhere, your local emergency number». No se inventan equivalentes de otros países. El aviso del registro de llamadas del 016 se traduce siempre.
- «Conductas narcisistas» es «narcissistic behaviors»; nunca una etiqueta de la persona.
- Un refrán sin equivalente claro se traduce literal, con «As the Spanish saying goes».
- Si la traducción cambia las letras de una clave (P/T → P/R), se cambian en todo el texto.

**Tipografía**
- «» pasa a comillas dobles rectas, también en títulos. En texto visible van sin escapar; en atributos (`content`, `alt`), como `&quot;`. El JSON-LD se genera con `json.dumps`, no heredando el de la página base.
- Inglés americano («recognize», «measures»).

**Estructura**
- Las escenas, los recuadros y los diálogos son los mismos que en español, con las mismas marcas (`:::escena`, `:::recuadro`…) y en el mismo orden.
- Si una diferencia es de la traducción (dos términos españoles que en inglés son uno), se apunta en `diferencias_aceptadas` de `serie.json`, con su motivo.
- Al corregir el inglés de páginas ya publicadas, `python3 herramientas/comparar-ingles.py` comprueba que solo cambia el texto; con `--seguridad` saca el antes y el ahora de las frases con teléfonos, riesgo o violencia, para enseñárselas a Pablo. Las frases que se repiten en muchas páginas están en el glosario y se cambian en todas a la vez.
- Al publicar una serie, se quitan los TODO de los artículos ingleses que apuntaban a la versión española.
