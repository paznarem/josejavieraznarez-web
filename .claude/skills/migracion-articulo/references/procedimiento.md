# Procedimiento de migración — v5 (9-12-2026)

Sustituye al «Prompt de migración v4 (post-auditoría UX + i18n)». Lo que cambia respecto a la v4: el modo oscuro ya no va en cada artículo (lo hace `js/tema.js`, desde el PR #7); los estilos y scripts comunes están en `css/comun.css` y `js/comun.js`; hay imagen al compartir, sitemap y navegación automática; cubre artículos nuevos y series, no solo reescrituras; y todo va por rama y PR.

---

## Paso 0 — Comprobar la entrada

Recibes:
1. El texto aprobado, en Markdown (normalmente en `borradores/`, que no se sube al repo).
2. El archivo de destino: uno que ya existe en `blog/` (reescritura), uno nuevo (`blog/<slug>.html`) o varios (serie).

Antes de tocar nada:
- **Parar si** quedan «Control de publicación», «Informe de cambios» o algún `[BLOQUE PARA JOSÉ JAVIER]`. Los dos primeros se quitan; el bloque lo tiene que rellenar José Javier.
- **No se corrige el contenido.** Si ves una errata, una frase rota o algo que parece un error de fondo, se apunta para el informe final y se pregunta. La única excepción son artefactos de exportación evidentes (`\!`, `\<`, `\=`, palabras pegadas): se limpian y se dice.
- **Rama** desde `main` actualizado: `git checkout main && git pull && git checkout -b <rama>`.
- **Slug** (artículo nuevo): minúsculas, sin tildes ni eñes, palabras separadas por guiones, corto. Series: `<serie>-1.html`, `<serie>-2.html`… como `colecho-1.html`.

---

## Paso 1 — Leer la plantilla

`blog-template.html` es la **fuente de verdad** para todo lo que no es el texto: `<head>`, CSS, bloques de diseño, scripts, nav, pie. Si un artículo antiguo difiere de la plantilla, manda la plantilla.

La plantilla lleva comentarios de instrucciones (el bloque largo del principio del `<head>` y los ejemplos de bloques del cuerpo) y marcadores `{{TITULO}}`, `{{DESCRIPCION}}`, `{{CONTENIDO}}`… Léelos. En el archivo final no queda ningún marcador `{{…}}` ni ningún comentario de instrucciones; los rótulos cortos como `<!-- NAV -->` pueden quedarse, como en los artículos publicados.

Lo que ya resuelven archivos comunes y **no se escribe en cada artículo**:
- `js/tema.js` (en el `<head>`): apariencia Automático/Claro/Oscuro. Nada de `if(localStorage.getItem('dark-mode')==='true')…` ni del antiguo «script dark mode (localStorage toggle)». Las reglas CSS `html.dark-mode` y `body.dark-mode` de la plantilla sí se quedan: son los colores del modo oscuro.
- `css/comun.css` y `js/comun.js`: botón flotante de WhatsApp, eventos de contacto de GA4 y el enlace «Cookies» del pie.
- Se enlazan con `?v=<huella>`. Cópialos tal cual de la plantilla. Si la plantilla y un artículo tienen huellas distintas, `python3 herramientas/version-recursos.py` las pone al día en todo el sitio.

---

## Paso 2A — Artículo que ya existe (reescritura)

Se cambia **solo el cuerpo**: lo que hay entre `<article class="article-body">` y la firma. No queda nada del texto antiguo: ni párrafos, ni `<hr>`, ni separadores.

Se conserva todo lo demás: `<head>` (GA con consentimiento, meta, canónica, hreflang, og, ld+json, fuentes), nav, cabecera (categoría, insignia e índice de serie, H1, autor y tiempo de lectura), «Volver al blog», navegación de la serie, barra de compartir, CTA, relacionados, pie, flotantes, aviso de cookies y scripts.

Cambian además, solo si el texto aprobado los cambia: el título (H1, `<title>`, `og:title`, `headline` del ld+json y la tarjeta de `blog/index.html`), la descripción (`meta description`, `og:description`, ld+json y la tarjeta) y el tiempo de lectura. Un título nuevo pide imagen nueva al compartir (Paso 5).

Si el artículo está desfasado respecto a la plantilla (le falta `tema.js`, `comun.css`/`comun.js`, el `footer-colegiado` o el aviso de cookies, o aún lleva el script antiguo del modo oscuro), se toma esa parte de la plantilla. Se avisa en el informe.

## Paso 2B — Artículo nuevo

Copia `blog-template.html` a `blog/<slug>.html` y rellena:

- `<html lang="es">`.
- `<title>`: `<Título> — José Javier Aznárez | Psicólogo Contextual`.
- `meta description` y `og:description`: una o dos frases, con las palabras que buscaría el lector.
- Canónica y hreflang, como en `blog/colecho-1.html`:
  ```html
  <link rel="canonical" href="https://josejavieraznarez.com/blog/<slug>.html">
  <link rel="alternate" hreflang="es" href="https://josejavieraznarez.com/blog/<slug>.html">
  <link rel="alternate" hreflang="en" href="https://josejavieraznarez.com/en/blog/<slug>.html">
  <link rel="alternate" hreflang="x-default" href="https://josejavieraznarez.com/blog/<slug>.html">
  ```
  La línea `hreflang="en"` solo si se publica también la versión inglesa en la misma PR (lo normal, porque se encadena la traducción). Si no, se quita y la añade la traducción cuando llegue.
- `og:title` y el ld+json (`headline`, `description` y, si es serie, `isPartOf` como en `blog/colecho-1.html`). `og:image` y `og:image:alt` los pone la herramienta del Paso 5. (Ningún artículo lleva todavía `og:url` ni fechas en el ld+json: los añadirá para todo el sitio la fase técnica de la revisión de presencia. No los pongas sueltos en uno.)
- Categoría (`article-category`): una de las del blog, **Crianza y familia**, **Música y miedo escénico** o **Vida cotidiana**. Si no encaja ninguna, preguntar.
- Tiempo de lectura en `article-meta` («N min de lectura», a unas 200 palabras por minuto; el script de la página lo afina). Los artículos no muestran fecha.
- Relacionados: tres artículos del blog de la misma serie o del mismo tema, con su categoría y título reales.
- El selector de idioma «EN» del menú, solo si hay versión inglesa (lo añade la traducción).
- **Tarjeta en `blog/index.html`**, con el formato de las demás (`blog-card` con categoría, título, extracto y «Leer →»), en su categoría. El orden de las tarjetas es el que usa `update-nav.js` para anterior y siguiente.

## Paso 2C — Serie

Cada parte es un artículo (2A o 2B) y además lleva, como `blog/colecho-*.html`:
- `series-badge`: `Serie: <Nombre> · Artículo N de M`.
- `series-index`: el desplegable con todas las partes y la actual marcada (`series-index-current`).
- Al final, el bloque `article-nav series-transition` (anterior y siguiente) **o** `series-nav-bar`, nunca los dos.
- Relacionados: las otras partes de la serie.
- En `blog/index.html`, una tarjeta de serie (`series-card`) con su lista de partes, en vez de una tarjeta por parte. Copia el formato de las existentes.
- Si una serie sustituye a un artículo publicado, la URL antigua no se borra sin más: se propone a Pablo qué hacer (redirigir a la parte 1 o convertirla en la parte 1).
- La nota de los modelos («Este artículo describe cómo trabajo…») va solo al final de la **última** parte, antes de la firma.
- `update-nav.js` no toca las partes de las series (no son `blog-card` en el índice): su `series-transition` se escribe a mano, y también la del vecino que apunta a la serie (la última parte de la serie anterior o el artículo siguiente).

---

## Paso 3 — Maquetar el cuerpo

Bloques de diseño de la plantilla según lo que hace cada párrafo:

| Bloque | Uso |
|---|---|
| `.article-intro` | Primer párrafo si funciona como entrada (itálica con borde) |
| `.infobox` | Afirmaciones clave, principios centrales, definiciones |
| `.emotional-block` | Síntesis dirigidas al lector, momentos de reconexión personal |
| `.dialog-block` | Diálogos terapeuta/paciente |
| `.scenario-block` | Escenas cotidianas o de consulta (las ✦ del autor) |
| `.practice-block` | Ejercicios, instrucciones prácticas |
| `.closing-block` | Cierre final con tono solemne |
| `.collapsible-note` | Ampliaciones técnicas opcionales |
| `.case-box` | Casos clínicos |
| `h2` / `h3` | Subtítulos de sección |

- Elige el bloque que mejor sirve al tono y la función del párrafo. Ningún artículo es solo párrafos planos: lo normal son **al menos 3 bloques distintos**. Pero los bloques son presentación: **no se inventa texto para llenarlos**, no se parte ni se mueve contenido y no se convierte prosa en listas.
- Solo un H1 (el de la cabecera); en el cuerpo, `h2` y `h3`.
- **Negrita** y *cursiva* donde las puso el Markdown, nada más.
- La nota final del autor y el «Si quieres ir más lejos» se conservan.
- Firma, siempre la última línea del cuerpo, sin `style=""` ni `<hr>` antes:
  ```html
  <p class="article-signature">José Javier</p>
  ```
- Si el artículo usa un bloque cuyo CSS no está en la página, se copia de la plantilla (también su versión `body.dark-mode`, que ya viene allí).

## Paso 4 — Enlaces internos

Si el texto antiguo tenía enlaces a otras páginas del sitio:
1. Recolócalos en el texto nuevo cuando el concepto aparezca en una frase equivalente.
2. Si el concepto ya no aparece, quita el enlace.
3. Al final, lista los enlaces que no hayas podido recolocar.

Los enlaces entre artículos son relativos (`colecho-2.html`); a las páginas principales, `../como-trabajo.html`, etc.

---

## Paso 5 — Herramientas del repo

Desde la raíz del repo, en este orden:

```bash
node update-nav.js                                        # anterior/siguiente de todo el blog
python3 herramientas/imagenes-compartir.py blog/<slug>.html   # imagen al compartir (las de la serie, todas)
python3 generate_sitemap.py                               # sitemap.xml
```

- Si cambiaste el título de un artículo que ya tenía imagen, añade `--todas` o pásale ese archivo: la herramienta solo crea las que faltan.
- `python3 herramientas/version-recursos.py` solo si has tocado `css/comun.css`, `js/comun.js` o `js/tema.js` (no debería pasar en una migración).
- Revisa el diff de lo que han cambiado: `update-nav.js` reescribe enlaces en otros artículos; es normal, pero que no haya nada raro.

## Paso 6 — Comprobación antes del commit

Contenido
- [ ] El cuerpo es exactamente el texto aprobado: ni frases añadidas ni quitadas (compara el texto visible del cuerpo con el Markdown).
- [ ] Sin «Control de publicación», «Informe de cambios» ni `[BLOQUE PARA JOSÉ JAVIER]`.
- [ ] Firma `José Javier` al final, sin estilos en línea.
- [ ] Un solo H1.

Estructura
- [ ] `<title>`, descripción, og, ld+json, canónica y hreflang coherentes con el título y la URL.
- [ ] Nav con `id="navbar"`, cabecera, «Volver al blog», barra de compartir (WhatsApp, X, Facebook, copiar, PDF), CTA, relacionados, pie con `footer-colegiado`, flotantes y aviso de cookies.
- [ ] `js/tema.js`, `css/comun.css` y `js/comun.js` enlazados como en la plantilla, con su `?v=`.
- [ ] Ningún resto del modo oscuro antiguo (`grep -n "getItem('dark-mode')" <archivo>` → nada).
- [ ] Ningún marcador `{{…}}` ni comentario de instrucciones de la plantilla (`grep -n "{{" <archivo>` → nada).
- [ ] HTML bien cerrado.
- [ ] Fuera del cuerpo, la página nueva solo difiere de su base en lo previsto (título, metadatos, cabecera, navegación, CTA, relacionados): compara con `diff` la página y la base. Que no falte la barra de compartir ni ningún script.
- [ ] En ancho de móvil, el menú (hamburguesa), la lectura inmersiva y el selector de apariencia se abren al pulsarlos.
- [ ] Serie: insignia, índice y navegación correctos en **todas** las partes.
- [ ] Tarjeta en `blog/index.html` (artículo nuevo o título cambiado).
- [ ] Imagen al compartir creada en `og/blog/` y enlazada.
- [ ] Sitemap actualizado.
- [ ] Si se ha sustituido un valor (un título, una URL), el antiguo no queda en ningún archivo: `grep -rn "<valor antiguo>" --include=*.html --include=*.xml --include=*.md .`

## Paso 7 — Commit

En español, uno por artículo o uno por serie:
- Reescritura: `Reescribir «<Título>» (blog/<archivo>.html)`
- Nuevo: `Nuevo artículo: «<Título>»`
- Serie: `Nueva serie: «<Nombre>» (N partes)`

Con las líneas de coautoría que correspondan a la sesión.

## Paso 8 — Traducción y PR

- **Encadena `traduccion-articulo`** en la misma rama, salvo que Pablo haya dicho que todavía no.
- La PR, con descripción en español, la abre la traducción al terminar. Si no se traduce, ábrela aquí: qué artículo, qué cambia, enlaces que no se pudieron recolocar, lo que se haya corregido sin ser contenido (artefactos, partes desfasadas de la plantilla) y lo que haya que decidir.
- Nunca `git push` a `main`. Después de que Pablo fusione: comprobar que GitHub Pages ha publicado y que la página en directo muestra el cambio.

## Informe final (para Pablo, breve)

- Archivos creados o cambiados.
- Enlaces internos que no se han podido recolocar.
- Erratas o dudas de contenido vistas y **no** corregidas.
- Lo que haya que decidir (URL antigua, categoría dudosa…).

---

## Aprendizajes

Lo que se ha aprendido al migrar, para no repetir errores. **Cada vez que Pablo o José Javier corrijan algo de la maqueta, se añade aquí una línea** (fecha, artículo, qué pasó y qué hacer), en la misma PR. Si es una norma de contenido, va además a `divulgacion-psicologia` (sección J).

- **9-12-2026, serie «Autocompasión».** `blog-template.html` no trae el marcado de serie (insignia, índice desplegable, `series-transition`) y su firma aún lleva `style=""`: para una serie, la base de estructura es la serie más reciente (`blog/colecho-1.html` y `en/blog/colecho-1.html`), cambiando cabecera, cuerpo, navegación, CTA y relacionados. Su CSS no tenía `.practice-block`: se copia de la plantilla si se usa.
- **9-12-2026.** Cuando una parte sustituye a un artículo publicado, buscar todos los enlaces a su URL (`grep -rn "<archivo>.html"`): los relacionados de otros artículos llevan el título antiguo escrito y hay que cambiarlo.
- **9-12-2026.** Las pausas para el lector («Antes de seguir leyendo…», «Pausa aquí un momento…») van en una `infobox` con el rótulo «Para reflexionar» (validado por José Javier, precedente 19). Inglés: «For reflection». **Desde el 14-12-2026:** si el autor da a la pausa un subtítulo propio que ayuda a la reflexión («Para aquí un momento», «Prueba esto»), ese subtítulo es el rótulo de la `infobox` (precedente 39); en inglés se traduce.
- **9-12-2026.** CTA de artículo: sin «sin compromiso» hasta que José Javier decida sobre esa expresión (revisión de presencia, punto 7 de `pendientes.md`).
- **11-12-2026, serie «Aceptamos y no nos resignamos».** Base de estructura: la serie más reciente («Humanidad compartida»), que no trae el CSS claro de `.dialog-block` (`.dialog-jj`, `.dialog-m`, `.speaker`, `.dialog-stage`): si la serie lleva diálogo, se copia de `blog-template.html` (solo trae las reglas `body.dark-mode`). En el Markdown de José Javier, las líneas «Por…» y «Tiempo aproximado de lectura» no van al cuerpo: ya están en la cabecera.
- **9-12-2026, serie «Autocompasión» (PR #17 → arreglo).** Al reconstruir las partes con un script, una sustitución de la navegación de la serie (`series-transition`) se tragó la barra de compartir y su script: en la web publicada no se abrían el menú ni la lectura inmersiva en el móvil. La comprobación solo había mirado el texto del cuerpo y capturas de la parte de arriba. Desde ahora: comparar la página entera con su base y pulsar los botones en móvil antes de abrir la PR (lista del Paso 6).
- **12-12-2026, serie «El sesgo de negatividad…».** Base de estructura: la parte 1 de la serie más reciente con diálogo («Aceptamos…», que ya trae el CSS de `.dialog-block`). Si la serie ocupa en la cadena el sitio de otra pieza, revisar también la `series-transition` escrita a mano de la serie siguiente (aquí, «Autoestima» 1 apuntaba al artículo sustituido) y el artículo inglés vecino. Al generar el cuerpo con un script, comparar palabra a palabra el texto visible con el Markdown aprobado.
- **13-12-2026, serie «La autoestima dependiente…».** La parte 1 sustituía a la primera pieza de un trío antiguo sin tarjeta de serie en el índice (autoestima dependiente → autoestima genuina → «Acompañar, validar, confiar»). Hay que actualizar a mano el índice de serie (`series-index`) de las otras piezas del trío y su `series-transition`. `update-nav.js` reescribe también la `article-nav` que esas páginas guardan comentada («old nav»): es inofensivo, no se ve.
- **14-12-2026, serie «La autoestima genuina…».** La serie ocupa el sitio de un artículo suelto que era el primero de las `blog-card` tras una serie: además de quitar su tarjeta y añadir la de la serie, hay que cambiar a mano la `series-transition` de la última parte de la serie anterior («Autoestima dependiente» 5 → parte 1) y, en inglés, el `article-nav` de «¿Qué ocurre…?» (anterior: la última parte; siguiente: el artículo que venía después, con TODO si no tiene versión inglesa) y los enlaces y TODO de la serie vecina que apuntaban al artículo español. Las escenas cotidianas con diálogo entre personajes (sin JJ) van en `scenario-block` con nombres en `<strong>`, como en «Autoestima dependiente» 1.
- **15-12-2026, serie «¿Qué pensarán de mí?» (comparación social).** Cada parte trae título, subtítulo y pregunta (precedente 46). El `h1` es «título: pregunta», como en las series anteriores, y el subtítulo va debajo del `h1` como `<p class="article-subtitle">`, con el CSS de `blog-template.html` (la base de la serie no lo traía). La parte 1 sustituye a un artículo que estaba también en la portada (`index.html`, tarjeta «Más leído»): al cambiar el título de un artículo, buscar también en `index.html` y `en/index.html`. Si una inserción aprobada se pone entre dos frases que se remiten entre sí (un «las» que señala a la frase anterior), avisar en la PR en vez de moverla.
- **16-12-2026, serie «Ni menos ni más que nadie».** La serie sustituye a **dos** artículos publicados. Decisión de Pablo: todas las partes con el mismo patrón (`<url del primero>`, `-2` … `-7`), para que la serie se pueda ampliar sin romper nada; la URL del segundo artículo pasa a ser una página de redirección (`meta refresh` + canónica, como las de `psicoeducaciónblog/`) a la parte donde empieza su tema, y las redirecciones antiguas que apuntaban a ella se cambian para que lleven directamente a la parte (sin cadenas). Su imagen al compartir se borra. `generate_sitemap.py` deja fuera las páginas de redirección (antes las metía con la canónica de su destino, duplicada); el aviso a Bing sí las envía. En el índice se quitan las dos tarjetas sueltas y la `article-nav` del vecino la rehace `update-nav.js`; la `series-transition` de la serie anterior y la del artículo siguiente en inglés, a mano.
- **17-12-2026, serie «Nuestra procrastinación, nuestra compañera».** Otra serie que sustituye a dos artículos (aplicado el patrón del 16-12: la parte 1 conserva la URL, `el-maraton-de-nuestra-vida.html` redirige a la parte 8 y su redirección de `psicoeducaciónblog/` va directa). La portada (`index.html`) tenía una tarjeta del artículo sustituido: cambia su título. Las secciones del autor «Cuándo pedir ayuda» y «Lo que viene» van como `h2` con su texto; las pausas con subtítulo propio («Antes de empezar», «Seis preguntas antes de culparte», «Ejercicio: cinco minutos de disposición») van en `infobox` con ese rótulo y sin `h2`. Para generar el cuerpo con un script, comparar el texto visible con el Markdown aprobado (solo deben quedar diferencias de espacios y los rótulos de los recuadros).

- **18-12-2026, series «Últimamente todo me cuesta» (14 partes) y «Botiquín para una oleada de tristeza» (4 partes).** Un artículo publicado (`la-tristeza-y-la-inactividad.html`) se convierte en **dos** series: la parte 1 de la primera conserva la URL (sin redirección) y el botiquín lleva URL propia (`botiquin-oleada-tristeza[-2…-4].html`). Base de estructura: la parte 2 de la serie más reciente (procrastinación). Las dos series van en el índice tras la de procrastinación y la tarjeta antigua se quita; la `series-transition` de procrastinación 8 apunta ahora a la parte 1, y la parte 14 enlaza con el botiquín y la 4 del botiquín con «¿Qué ocurre…?». Los enlaces entre series (`@b2#caso-2-3`, `@b4`) llevan ancla (`<a id="caso-1-1"></a>`); el índice de la parte 1 usa `id="indice-serie"` con la regla `.series-index:target` solo en esa parte. Orden de trabajo que funcionó: Markdown final con los cambios aprobados → HTML con un script que comprueba el texto visible contra el Markdown → índices y enlaces → `update-nav.js` → imágenes → sitemap. `update-nav.js` solo reescribe la navegación de las páginas españolas.

- **19-12-2026, series «Estrés y ansiedad: ¿y si el problema no fuera sentirlos?» (21 partes) y «Botiquín para una crisis de ansiedad» (9 páginas, la última con las tarjetas).** Una serie sustituye a un artículo publicado: la parte 1 conserva la URL (`cuando-el-estres-se-convierte-en-barrera.html`), las demás son `-2` … `-21`, y el botiquín usa `botiquin-crisis-de-ansiedad.html` y `-2` … `-9`. Con 30 páginas se maqueta con un script que lee los Markdown, genera cada HTML desde `blog-template.html` y se comprueba **contra el Markdown** (texto idéntico por bloques). Hacer el script con: cabecera de la serie, escenas (`scenario-block`) detectadas por contenido más una lista de excepciones, cuadros de información y navegación encadenada (la última parte de una serie enlaza con la primera de la siguiente). Las tarjetas (lectura 9) llevan una lista de saltos arriba, que no está en el Markdown: marcarla como excepción en la comprobación. Los vecinos que enlazaban con el artículo sustituido (crianza, rosal, clave de una crianza saludable, botiquín de tristeza) se reencadenan a mano. Para las imágenes al compartir y el sitemap: `python3 herramientas/imagenes-compartir.py` y `python3 generate_sitemap.py` (antes, `git fetch --depth=1000 origin main`); el sitemap incluye los alternates ingleses, así que se ejecuta cuando ya existen las páginas EN.
- **20-12-2026, series «Tengo miedo y no sé qué hacer con él» (15 partes) y «Botiquín para cuando aparece el miedo» (7 páginas, la última con las tarjetas).** No sustituyen a ningún artículo publicado: URL nuevas (`tengo-miedo-y-no-se-que-hacer-con-el`, `botiquin-cuando-aparece-el-miedo`, con `-2`…). Se maquetan con un script (`borradores/miedo/`, no se sube) desde la última parte de la serie anterior como base; si la base tiene un nombre de archivo que es prefijo de otro (`…-barrera-2` y `…-barrera-21`), **no usar `replace` global del nombre**: rompe los enlaces a la otra página (usar una expresión con `(?![\w-])`). Cadena de vecinas escrita a mano: último botiquín de la serie anterior → primera parte de la larga → … → última del botiquín → «¿Qué ocurre en cada sesión…?». Las menciones antiguas de la serie en otros artículos se cambian al nombre nuevo con enlace. Comprobar al final: enlaces relativos que existen, un solo H1, paridad ES/EN y que el texto visible equivale al Markdown aprobado.
- **22-12-2026, series «Cuando me enfado» (12) y «Botiquín de la ira» (3).** URL nuevas; se maquetan con `borradores/ira/maquetar.py` (no se sube) desde la última parte de «No puedo dejar de darle vueltas» y van en la cadena entre esa serie y «¿Qué ocurre…?». Las escenas se declaran por comienzo de párrafo en español y se aplican al inglés por índice de bloque. Antes de maquetar el inglés, comparar la estructura de los dos Markdown (bloques, negritas, cursivas, enlaces) ahorra repetir el HTML.
