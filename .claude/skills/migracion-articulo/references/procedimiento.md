# Procedimiento de migración — v9 (25-12-2026)

Los pasos van en este orden, desde los textos terminados en los dos idiomas hasta la web publicada. Sirven igual para una serie y para un artículo suelto. Cada comprobación se hace una vez, donde está puesta: lo que ya ha salido bien no se repite, salvo que el archivo haya cambiado después.

**Lo que ya está decidido no se vuelve a decidir.** Los bloques (escenas, recuadros, diálogos), los cortes de párrafo, los títulos, el tema, el sitio en el blog y las series relacionadas vienen en los textos, en `meta.json`, en `serie.json` y en `MAQUETAR.md`. Si falta algo de eso, se le pregunta a Pablo; no se inventa.

| Caso | Qué se hace |
|---|---|
| Serie nueva, o artículo suelto nuevo | Todos los pasos |
| Artículo publicado con texto nuevo entero | Todos los pasos. Conserva su dirección, y con ella sus frases, su imagen y su sitio, que se ponen al día si cambian |
| Una sola parte de una serie, sin los textos de las demás | Se cambia el cuerpo en la página, en los dos idiomas, con los bloques de `blog-template.html`. Después, del paso 4 en adelante, con la lista «Sin textos en `borradores/`» en lugar del comprobador |
| Un cambio pequeño (una frase, un título) | Igual: en la página, en los dos idiomas, y del paso 4 en adelante |

---

## Paso 0 — Entrada y rama

- **Rama** desde `main` actualizado, o la que ya se abrió al adaptar o al traducir, con `main` al día: `nuevo-<slug>`, `serie-<slug>` o `readaptacion-<slug>`. Antes, que no haya otra PR abierta que toque páginas; si la hay, se avisa a Pablo y se espera.
- **Lee `borradores/<serie>/MAQUETAR.md`.** Si los textos no están en el espacio de trabajo, se piden: solo existen en la conversación de la adaptación.
- `python3 herramientas/comprobar-serie.py borradores/<serie> --textos`: «Fallos (0)» (con `--solo-es` si todavía no se traduce).
- **Parar si** queda algún `[BLOQUE PARA JOSÉ JAVIER]`: lo rellena él. «Control de publicación» e «Informe de cambios» se quitan.
- **No se corrige el contenido.** Si ves una errata, una frase rota o algo que parece un error de fondo, se apunta para el informe final y se pregunta. La única excepción son artefactos de exportación evidentes (`\!`, `\<`, `\=`, palabras pegadas): se limpian y se dice.
- **Dirección** (si es nueva): minúsculas, sin tildes ni eñes, palabras separadas por guiones, corta. La parte 1 de una serie lleva la dirección limpia, `<serie>.html`, y las demás `<serie>-2.html`, `<serie>-3.html`… Las series antiguas numeradas desde el 1 (`colecho-1.html`) conservan las suyas.

## Paso 1 — Español

`python3 herramientas/maquetar-serie.py borradores/<serie> es`

Lee antes `herramientas/README-series.md`: el formato de los textos y lo que el script no hace. **Una errata se corrige en el Markdown y se vuelve a maquetar;** no en el HTML. Los avisos que da al acabar son los pasos 3 y 4.

## Paso 2 — Inglés

`python3 herramientas/maquetar-serie.py borradores/<serie> en`

Los textos ingleses llegan terminados de `traduccion-articulo`. **Si no están escritos, o no consta que hayan pasado por un lector que no los tradujo, se para:** se le dice a Pablo y se pide Opus · esfuerzo alto para hacerlo. Sin eso no se maqueta el inglés ni se abre la PR. Si al maquetar hay que cambiar una frase inglesa, se corrige en el Markdown y se dice en el informe.

Si Pablo ha dicho que todavía no se traduce, se salta, y el comprobador del paso 6 lleva `--solo-es`.

## Paso 3 — Lo que va a mano

1. **Enlaces desde otros artículos:** las frases de `MAQUETAR.md`, en español y en inglés. Las menciones sin enlace a una serie que ahora se publica pasan a llevarlo, con su nombre exacto (`grep -rn "<nombre>" blog en/blog`).
2. **Si sustituye a un artículo publicado,** la parte 1 conserva su URL y las demás son `<esa URL>-2`, `-3`… **Si sustituye a varios,** las URL de los demás pasan a ser páginas de redirección (`meta refresh` y canónica, como las de `psicoeducaciónblog/`) a la parte donde empieza su tema; las redirecciones antiguas que apuntaban a ellas van directas, sin cadenas; se borra su imagen al compartir y se quitan de `herramientas/blog/datos.json` (Pablo, 16-12-2026). Los enlaces que tenía el texto antiguo se recolocan donde el concepto aparece en una frase equivalente; los que no se pueden recolocar se apuntan para el informe.
3. **Frase de contacto propia,** si `MAQUETAR.md` la trae: en `herramientas/blog/contacto.json`, en los dos idiomas. Si no, sale la general. La inglesa la escribe la traducción.
4. **Frases cotidianas para el buscador:** entre 10 y 20 por lectura y por idioma, en `frases-es.json` y `frases-en.json`, después de leer la lectura entera. Las inglesas vienen de la traducción; aquí se comprueba que están. Cómo se escriben: `herramientas/README-blog.md`.
5. **Año de «Última revisión»:** solo si se reescribe un artículo en un año distinto del que muestra, en `revision.revisadas` de `datos.json`.
6. **Títulos cambiados:** el antiguo no queda en el texto de otros artículos ni en ningún archivo.

## Paso 4 — Herramientas

Desde la raíz, en este orden y con los dos idiomas ya maquetados:

```bash
node herramientas/lecturas.js                     # todo lo que rodea al texto
node herramientas/indice-blog.js                  # página del blog, buscador y portada
node herramientas/probar-buscador.js              # la ayuda en crisis y las búsquedas
python3 herramientas/imagenes-compartir.py        # crea las imágenes que falten
python3 herramientas/datos_estructurados.py       # ld+json; siempre después de las imágenes
```

- **Si ha cambiado un título o un tema** de una página que ya tenía imagen, se le pasan esos archivos a `imagenes-compartir.py`: sin nombres solo crea las que faltan.
- `version-recursos.py` solo si has tocado algo de `css/` o `js/` (no debería pasar aquí); después, otra vez `lecturas.js`.
- Mira qué archivos han cambiado (`git status --short`). Es normal que cambien las demás partes de la serie, las lecturas que enlazan a la nueva, los dos índices y las portadas. Nada más.

## Paso 5 — Commit y sitemap

En español, uno por artículo o por serie, con las líneas de coautoría de la sesión:
- Nuevo: `Nuevo artículo: «<Título>»` · Serie: `Nueva serie: «<Nombre>» (N partes)` · Reescritura: `Reescribir «<Título>»`

Las lecturas de otras series en las que solo ha cambiado lo que rodea al texto van en un commit aparte, con `[sin-fecha]` en el mensaje: su contenido no ha cambiado.

**El sitemap, después de ese commit,** porque toma la fecha del último commit de cada página: antes de él, una página reescrita saldría con la fecha vieja.

```bash
git fetch --unshallow origin main      # solo si el clon es superficial
python3 generate_sitemap.py
```

Commit: `Sitemap al día`.

## Paso 6 — Comprobar

`python3 herramientas/comprobar-serie.py borradores/<serie> --capturas`

Tiene que acabar con «Fallos (0)». Mira el texto palabra por palabra contra el aprobado, los metadatos, los enlaces, los teléfonos, las imágenes, el índice, el sitemap, el buscador y, en un móvil simulado, los botones pulsados. **Lo que pone en «No comprobado» va tal cual al informe final.** Si falta el 112 o el 024 en una parte que los pide, se avisa a Pablo antes de abrir la PR; no se añade por cuenta propia.

A mano:
- Las capturas que deja en `borradores/<serie>/capturas/` (primera y última parte, en los dos idiomas, móvil y ordenador): escenas, recuadros, «Cuándo pedir ayuda» y, en un botiquín, los teléfonos y las tarjetas arriba.
- Los enlaces puestos en otros artículos y las redirecciones del paso 3.
- Si se ha sustituido un título o una URL, el antiguo no queda: `grep -rn "<valor antiguo>" --include=*.html --include=*.xml --include=*.json --include=*.md .`

**Sin textos en `borradores/`** (cambio hecho en la página): `node herramientas/lecturas.js --comprobar`, `node herramientas/indice-blog.js --comprobar`, `python3 herramientas/titulos_google.py --comprobar`, `python3 herramientas/datos_estructurados.py --comprobar`, y en `git diff` que del texto solo cambia lo pedido, en los dos idiomas.

## Paso 7 — PR

`git push` de la rama, nunca a `main`, y PR con la descripción en español: qué se ha creado o cambiado en cada idioma, qué frases no ha visto José Javier, los enlaces ingleses que llevan a una página española (TODO), los términos nuevos del glosario y lo que haya que decidir. **El mensaje a Pablo lleva siempre el enlace completo.**

## Paso 8 — Después de fusionar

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
- Los del inglés, en `traduccion-articulo`.

---

## Qué se escribe en la página y qué no

**Solo el título, el subtítulo, el texto y los datos para Google.** La base es `blog-template.html`. Todo lo demás lo escribe `node herramientas/lecturas.js`, igual en todas las lecturas y en los dos idiomas: menú, tema, serie y su lista, autor, minutos, año de la revisión, índice «En esta lectura», teléfonos, siguiente lectura, contacto y precio, otras lecturas, compartir, pie, cookies, canónica, hreflang y enlaces a los archivos comunes. **Si se cambia a mano en una página, se pierde la próxima vez que se ejecuta.** Dónde se cambia cada cosa: `herramientas/README-blog.md`.

- **Ni CSS ni scripts en la página.** Si un bloque nuevo necesita estilo, va en `css/articulo.css`, con su versión oscura, y después `version-recursos.py`.
- Nada de `fonts.googleapis.com` ni `fonts.gstatic.com`: las fuentes están en `/fuentes/`.
- Lo que lleva `data-auto` lo ha puesto el script: no se toca.
- **Título para Google:** el `<title>` y algunas meta descripciones, en los dos idiomas, salen de `herramientas/titulos-google.txt`, no del `h1`. En una serie o un artículo que se maqueta van en `meta.json` y el script los apunta ahí. Si un cambio hace que dejen de decir lo que da el artículo, se proponen a Pablo, se cambian en ese archivo y se ejecuta `python3 herramientas/titulos_google.py`.
- El ld+json no se escribe a mano: lo genera `datos_estructurados.py`.

## Reglas aprendidas

Lo que ha fallado alguna vez, ya convertido en regla. **Cuando Pablo o José Javier corrijan algo de la maqueta, se corrige el paso del procedimiento que toque o se añade aquí una línea**, en la misma PR: la regla, no la historia de la serie. Si sustituye a otra, se cambia la antigua. Si es una norma de contenido, va además a `divulgacion-psicologia` (sección J). El relato de cada serie hasta el 22-12-2026 está en `historial-aprendizajes.md`.

**Los scripts de series**
- No se escribe un maquetador nuevo para cada serie. Si `maquetar-serie.py` no sabe hacer algo que el texto pide, se amplía en la misma PR, con su línea en `README-series.md`, y se vuelve a comprobar una serie publicada: tiene que salir igual.
- Un fallo que se escape al comprobador se añade al comprobador.
- Si se toca el HTML con otro script: nunca un `replace` global del nombre de un archivo, porque `…-barrera-2` es prefijo de `…-barrera-21`. Se usa una expresión con `(?![\w-])`.

**Texto y bloques**
- Los bloques vienen marcados desde la adaptación. No se inventa texto para llenarlos, no se mueve contenido y no se convierte prosa en listas.
- Las líneas «Por…» y «Tiempo aproximado de lectura» no van al cuerpo.
- «Cuándo pedir ayuda» lleva ese título exacto: de él salen el recuadro y los teléfonos.
- **Botiquín con tarjetas:** las tarjetas, juntas en la última página, con una lista de saltos arriba y sin nota final.
- Las dos notas de cierre («Escribo estas lecturas…» y «Este artículo describe cómo trabajo…») van solo al final de la **última** parte, antes de la firma. Si la serie acaba en tarjetas, al final de la última lectura.
- Si dos frases aprobadas no encajan por el sitio donde cae una inserción, se avisa en la PR; no se mueve.

**Vecinos**
- Las series no se encadenan entre sí. Se enlazan por sus `relacionadas`, en `datos.json`: la primera es la que se propone al acabar. Un botiquín y su serie larga se remiten entre sí.
- Que otra serie proponga la nueva al acabar lo decide Pablo: se le sugiere en el informe.

**Llamada a la acción**
- Nunca «primera consulta gratis» ni «consulta sin compromiso». «Sin compromiso» sí vale para escribir: «Escríbeme por WhatsApp sin compromiso» (José Javier, 10-12-2026).
