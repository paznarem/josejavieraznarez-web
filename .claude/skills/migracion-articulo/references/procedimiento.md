# Procedimiento de migración — v7 (24-12-2026)

Todo va por rama y PR. Cada comprobación se hace una vez, al final: lo que ya ha salido bien no se repite, salvo que el archivo haya cambiado después.

---

## Paso 0 — Comprobar la entrada

Recibes:
1. El texto aprobado, en Markdown (normalmente en `borradores/`, que no se sube al repo).
2. El archivo de destino: uno que ya existe en `blog/` (reescritura), uno nuevo (`blog/<slug>.html`) o varios (serie).

Antes de tocar nada:
- **Parar si** quedan «Control de publicación», «Informe de cambios» o algún `[BLOQUE PARA JOSÉ JAVIER]`. Los dos primeros se quitan; el bloque lo tiene que rellenar José Javier.
- **No se corrige el contenido.** Si ves una errata, una frase rota o algo que parece un error de fondo, se apunta para el informe final y se pregunta. La única excepción son artefactos de exportación evidentes (`\!`, `\<`, `\=`, palabras pegadas): se limpian y se dice.
- **Rama** desde `main` actualizado: `git checkout main && git pull && git checkout -b <rama>`.
- **`MAQUETAR.md`**: si la adaptación lo ha dejado junto a los textos, léelo primero: ahí están los enlaces desde otros artículos, lo que se sustituye y las decisiones que afectan a la maqueta. Las direcciones y la cadena están en `serie.json` y `meta.json`.
- **Slug** (artículo nuevo): minúsculas, sin tildes ni eñes, palabras separadas por guiones, corto.
- **Series:** la parte 1 lleva la dirección limpia, `<serie>.html`, y las demás `<serie>-2.html`, `<serie>-3.html`… Las series antiguas numeradas desde el 1 (`colecho-1.html`) conservan las suyas.

---

## Paso 1 — Qué se escribe y qué no

**En la página solo se escriben el título, el subtítulo, el texto y los datos para Google.** La base es siempre `blog-template.html`, para un artículo suelto y para una serie; su comentario inicial explica los huecos y los bloques.

Todo lo demás lo escribe `node herramientas/lecturas.js`, igual en todas las lecturas y en los dos idiomas: menú, tema, serie y su lista, autor, minutos, año de la revisión, índice «En esta lectura», teléfonos, siguiente lectura, contacto y precio, otras lecturas, compartir, pie, cookies, canónica, hreflang y enlaces a los archivos comunes. **Si se cambia a mano en una página, se pierde la próxima vez que se ejecuta.** Dónde se cambia cada cosa: `herramientas/README-blog.md`.

- **Ni CSS ni scripts en la página.** El aspecto está en `css/articulo.css` (y `css/comun.css`) y el comportamiento, en `js/articulo.js`, `js/tema.js` y `js/comun.js`. Si un bloque nuevo necesita estilo, va en `css/articulo.css`, con su versión oscura.
- Nada de `fonts.googleapis.com` ni `fonts.gstatic.com`: las fuentes están en `/fuentes/`.
- Lo que lleva `data-auto` lo ha puesto el script: no se toca.

---

## Paso 2A — Artículo que ya existe (reescritura)

Se cambia **solo el cuerpo**: lo que hay entre `<article class="article-body">` y la firma. No queda nada del texto antiguo: ni párrafos, ni `<hr>`, ni separadores.

Se conserva todo lo demás. Lo que rodea al texto se pone al día solo, con `lecturas.js`.

Cambian además, solo si el texto aprobado los cambia: el título (H1, `og:title`, `headline` del ld+json; el `<title>` es el de Google y se trata aparte, abajo; la página del blog lo toma de ahí con `node herramientas/indice-blog.js`), la descripción (`meta description`, salvo que la página tenga una propia en `herramientas/titulos-google.txt`, `og:description`, ld+json y, si es un artículo suelto, su `descripcion` en `herramientas/blog/datos.json`). El tiempo de lectura se calcula solo. Un título nuevo pide imagen nueva al compartir (Paso 5).

**Título para Google.** El `<title>` y algunas meta descripciones de las páginas en español salen de `herramientas/titulos-google.txt`, no del `h1`. No se sustituyen por el título visible. Si el texto cambia tanto que dejan de decir lo que da el artículo, se proponen a Pablo, se cambian en ese archivo y se ejecuta `python3 herramientas/titulos_google.py`.

Cuando se reescribe un artículo en otro año que el que muestra («Contenido revisado»), se apunta en `revision.revisadas` de `herramientas/blog/datos.json`.

## Paso 2B — Artículo nuevo

Copia `blog-template.html` a `blog/<slug>.html` y rellena:

- `<title>`: el título para Google (máximo 60 caracteres, con las palabras que se buscan al principio, sin nombre ni sufijo, distinto de todos). Se apunta en `herramientas/titulos-google.txt` y se comprueba con `python3 herramientas/titulos_google.py --comprobar`.
- `meta description` y `og:description`: una o dos frases, con las palabras que buscaría el lector.
- Canónica: la dirección de la página. El hreflang se pone solo cuando existe la versión inglesa.
- `og:title`. `og:image` y `og:image:alt` los pone la herramienta del Paso 5. El ld+json **no se escribe a mano**: lo genera `herramientas/datos_estructurados.py` (Paso 5) a partir del h1, `og:description`, la imagen, la canónica, el idioma y `datos.json` (la serie). Sin fechas.
- Tema: uno de los 13 de `herramientas/blog/datos.json`; se pone ahí. Si no encaja ninguno, preguntar.
- Contacto: si el texto pide su propia frase, va en `herramientas/blog/contacto.json`; si no, sale la general.
- **Página del blog y buscador** (`herramientas/README-blog.md`): se añade a `series` de `herramientas/blog/datos.json`, con su tema, descripción y relacionadas, y a la lista de ese tema; se escriben sus frases cotidianas en `frases-es.json`; y se ejecutan `node herramientas/lecturas.js` y `node herramientas/indice-blog.js`. `blog/index.html` no se edita a mano. La primera de sus `relacionadas` es la que se propone al final del artículo.

## Paso 2C — Serie

**Se maqueta con `herramientas/maquetar-serie.py`**, a partir de `serie.json`, los `meta.json` y los Markdown. Lee antes `herramientas/README-series.md`: formato de los textos, orden de los pasos y lo que el script no hace. Una errata se corrige en el Markdown y se vuelve a maquetar; no en el HTML.

Lo que tiene que quedar (lo hacen los scripts; aquí está para saber qué mirar):
- Arriba, el nombre de la serie, «N de M», la barra y la lista de lecturas con la actual marcada.
- Al final, la siguiente lectura y otra vez la lista; en la última, «Serie completa» y la serie relacionada.
- La serie, en `herramientas/blog/datos.json`, con su `tema` (va en `serie.json`). **Faltan las frases cotidianas de cada parte, que se escriben al maquetar** leyendo el texto (`herramientas/README-blog.md`); después, `node herramientas/indice-blog.js`. Se quitan de `datos.json` los artículos sustituidos.
- **Si sustituye a un artículo publicado,** la parte 1 conserva su URL y las demás son `<esa URL>-2`, `-3`… **Si sustituye a varios,** las URL de los demás pasan a ser páginas de redirección (`meta refresh` y canónica, como las de `psicoeducaciónblog/`) a la parte donde empieza su tema; las redirecciones antiguas que apuntaban a ellas van directas, sin cadenas, y se borra su imagen al compartir (Pablo, 16-12-2026).
- **Botiquín con tarjetas:** «¿Te está pasando ahora? Abrir las tarjetas» al principio de cada lectura; las tarjetas, juntas en la última página, con una lista de saltos arriba y sin nota final.
- La nota de los modelos («Este artículo describe cómo trabajo…») va solo al final de la **última** parte, antes de la firma. Si la serie acaba en tarjetas, al final de la última lectura.
- **Los enlaces del final no se escriben a mano**, tampoco en inglés: `node herramientas/lecturas.js`, cuando estén los dos idiomas. La última parte propone la primera de sus `relacionadas`. Un botiquín y su serie larga se remiten entre sí.

---

## Paso 3 — Maquetar el cuerpo

Bloques de diseño de la plantilla según lo que hace cada párrafo:

| Bloque | Uso |
|---|---|
| `.article-intro` | Primer párrafo si funciona como entrada (itálica con borde) |
| `.infobox` | Afirmaciones clave, principios centrales, definiciones |
| `.emotional-block` | Síntesis dirigidas al lector, momentos de reconexión personal |
| `.dialog-block` | Diálogos terapeuta/paciente |
| `.scenario-block` | Escenas cotidianas o de consulta (las ✦ del autor; el adorno lo dibuja la hoja de estilos y, sin rótulo, sale «Escena cotidiana») |
| `.practice-block` | Ejercicios, instrucciones prácticas |
| `.closing-block` | Cierre final con tono solemne |
| `.collapsible-note` | Ampliaciones técnicas opcionales |
| `.case-box` | Casos clínicos |
| `h2` / `h3` | Subtítulos de sección |

- Cada párrafo lleva el bloque que pide su función, y muchos no piden ninguno: son párrafos normales. No hay un número mínimo de bloques. **No se inventa texto para llenarlos**, no se mueve contenido y no se convierte prosa en listas. Los párrafos largos se dejan enteros: `lecturas.js` los parte entre dos frases.
- Solo un H1 (el de la cabecera); en el cuerpo, `h2` y `h3`.
- **Negrita** y *cursiva* donde las puso el Markdown, nada más.
- La nota final del autor y el «Si quieres ir más lejos» se conservan.
- Firma, siempre la última línea del cuerpo, sin `style=""` ni `<hr>` antes:
  ```html
  <p class="article-signature">José Javier</p>
  ```
- Si hace falta un bloque sin estilo en `css/articulo.css`, se añade ahí, también en oscuro, y se ejecuta `python3 herramientas/version-recursos.py`.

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
node herramientas/lecturas.js                                 # todo lo que rodea al texto, ES y EN
node herramientas/indice-blog.js                              # página del blog, buscador y portada
python3 herramientas/imagenes-compartir.py blog/<slug>.html   # imagen al compartir (las de la serie, todas)
python3 herramientas/datos_estructurados.py               # ld+json; siempre después de las imágenes
python3 generate_sitemap.py                               # sitemap.xml
```

- Si cambiaste el título de un artículo que ya tenía imagen, añade `--todas` o pásale ese archivo: la herramienta solo crea las que faltan.
- `python3 herramientas/version-recursos.py` solo si has tocado algo de `css/` o `js/` (no debería pasar en una migración); después, otra vez `lecturas.js`.
- Revisa el diff de lo que han cambiado: `lecturas.js` cambia también las demás partes de la serie y las lecturas que enlazan a la nueva; es normal, pero que no haya nada raro.

## Paso 6 — Comprobación antes del commit

**Series:** `python3 herramientas/comprobar-serie.py borradores/<serie>`. Tiene que acabar con «Fallos (0)». Cubre casi toda la lista de abajo, también los botones en el móvil. Quedan para mirar a mano: las frases añadidas en otros artículos, las redirecciones de lo sustituido, el valor antiguo de un título o una URL, y una captura de la parte 1 y de las tarjetas. Lo que el script pone en «No comprobado» va tal cual al informe final.

**Artículos sueltos:** la lista entera.

Contenido
- [ ] El cuerpo es exactamente el texto aprobado: ni frases añadidas ni quitadas (compara el texto visible del cuerpo con el Markdown).
- [ ] Sin «Control de publicación», «Informe de cambios» ni `[BLOQUE PARA JOSÉ JAVIER]`.
- [ ] Firma `José Javier` al final, sin estilos en línea.
- [ ] En los botiquines y en las series sobre malestar, el 112 y el 024 salen en **todas** las partes, y donde sale el 016 va el aviso del registro de llamadas. Si falta en una, se avisa a Pablo antes de abrir la PR; no se añade por cuenta propia.
- [ ] Un solo H1.

Estructura
- [ ] Descripción, og, ld+json, canónica y hreflang coherentes con el título y la URL.
- [ ] `python3 herramientas/titulos_google.py --comprobar` sin fallos (título para Google puesto y sin repetir).
- [ ] `node herramientas/lecturas.js --comprobar`, sin fallos: menú, tema, serie, índice, teléfonos, contacto, compartir y pie están al día.
- [ ] Ni `<style>` ni scripts propios en la página (`grep -nE "<style|getItem\('dark-mode'\)|fonts\.(googleapis|gstatic)" <archivo>` → nada).
- [ ] Ningún marcador `{{…}}` ni comentario de instrucciones de la plantilla (`grep -n "{{" <archivo>` → nada).
- [ ] HTML bien cerrado.
- [ ] **Botones en el móvil**, pulsados de verdad con Playwright (`is_mobile`, `has_touch`, contra `python3 -m http.server`) en una página en español y una en inglés de cada serie: menú (`#hamburger-btn`), ajustes de lectura (`#aa`) y, dentro, oscuro (`[data-modo="oscuro"]`) y lectura inmersiva (`#immersive-toggle`). Una captura no lo sustituye. Si no se ha podido hacer, se dice en la PR.
- [ ] `node herramientas/indice-blog.js --comprobar` y `node herramientas/probar-buscador.js`, sin fallos (artículo nuevo, título o texto cambiado).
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
- La PR, con descripción en español, la abre la traducción al terminar. Si no se traduce, ábrela aquí: qué artículo, qué cambia, enlaces que no se pudieron recolocar, lo que se haya corregido sin ser contenido (artefactos) y lo que haya que decidir.
- Nunca `git push` a `main`.
- **El mensaje a Pablo lleva siempre el enlace completo de la PR.**

## Paso 9 — Después de fusionar

1. El despliegue: `gh api 'repos/paznarem/josejavieraznarez-web/actions/runs?per_page=2'`.
2. **La web en directo se abre con Firecrawl** (`firecrawl_scrape`, con `maxAge: 0`). `curl` y `WebFetch` no llegan desde estas sesiones: que fallen no quiere decir que no se pueda abrir. Se miran la parte 1, la última, una inglesa y los dos índices.
3. Si no hay Firecrawl en la sesión, se dice y se pide a Pablo que la abra.

## Informe final (para Pablo, breve)

Siempre estos puntos, aunque la respuesta sea «nada»:
- El enlace de la PR y qué se ha creado o cambiado.
- Qué ha fallado y cómo se ha resuelto.
- **Qué no se ha comprobado.** Solo se da por comprobado lo que se ha visto en el resultado de una herramienta.
- Lo que se ha decidido sin preguntar.
- Erratas o dudas de contenido vistas y **no** corregidas, y enlaces que no se han podido recolocar.
- Lo que tiene que decidir él o José Javier.

---

## Reglas aprendidas

Lo que ha fallado alguna vez, ya convertido en regla. **Cuando Pablo o José Javier corrijan algo de la maqueta, se corrige el paso del procedimiento que toque o se añade aquí una línea**, en la misma PR: la regla, no la historia de la serie. Si sustituye a otra, se cambia la antigua. Si es una norma de contenido, va además a `divulgacion-psicologia` (sección J). El relato de cada serie hasta el 22-12-2026 está en `historial-aprendizajes.md`.

**Los scripts de series**
- No se escribe un maquetador nuevo para cada serie. Si `maquetar-serie.py` no sabe hacer algo que el texto pide, se amplía en la misma PR, con su línea en `README-series.md`, y se vuelve a comprobar una serie publicada: tiene que salir igual.
- Un fallo que se escape al comprobador se añade al comprobador.
- Si se toca el HTML con otro script: nunca un `replace` global del nombre de un archivo, porque `…-barrera-2` es prefijo de `…-barrera-21`. Se usa una expresión con `(?![\w-])`.

**Bloques**
- Pausas para el lector: `infobox` con el rótulo «Para reflexionar» o, si el autor le da un subtítulo que ayuda («Prueba esto», «Para aquí un momento»), con ese subtítulo. Sin `h2`.
- Escena cotidiana con diálogo entre personajes (sin JJ): `scenario-block`, con los nombres en `<strong>`. Diálogo con JJ: `dialog-block`.
- «Cuándo pedir ayuda» y «Lo que viene» van como `h2` con su texto. El primero, con ese título exacto: de él salen el recuadro y los teléfonos.
- Las líneas «Por…» y «Tiempo aproximado de lectura» del Markdown no van al cuerpo.
- El `h1` es «título: pregunta», y el subtítulo va debajo como `<p class="article-subtitle">`.

**Vecinos y restos**
- Las series no se encadenan entre sí. Piensa qué series deberían proponer la nueva al acabar (la primera de sus `relacionadas`, en `datos.json`) y díselo a Pablo.
- Al cambiar un título, ejecutar `lecturas.js` e `indice-blog.js` (cambian solos los demás artículos y los índices) y buscar el antiguo en el texto de otros artículos y en las dos portadas (`index.html`, `en/index.html`, tarjeta «Más leído»).
- Las menciones sin enlace a una serie que ahora se publica pasan a llevar enlace, con su nombre exacto.
- Si dos frases aprobadas no encajan por el sitio donde cae una inserción, se avisa en la PR; no se mueve.

**Llamada a la acción**
- El texto general del contacto está en `lecturas.js` y los propios, en `contacto.json`. Nunca «primera consulta gratis» ni «consulta sin compromiso». «Sin compromiso» sí vale para escribir: «Escríbeme por WhatsApp sin compromiso» (José Javier, 10-12-2026).
