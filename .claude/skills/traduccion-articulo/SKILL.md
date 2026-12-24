---
name: traduccion-articulo
description: Crea o actualiza la versión inglesa (en/blog/) de un artículo del blog de josejavieraznarez.com y enlaza las dos versiones, con el glosario obligatorio translation-glossary.md. Úsala después de migrar un artículo (va encadenada a migracion-articulo) o cuando haya que traducir un artículo español ya publicado. Es la etapa 3 del pipeline del blog.
---

# Traducción de artículo al inglés

Etapa 3 del pipeline (`FLUJO-DE-TRABAJO.md`): **contenido → presentación → idioma**. Parte de los textos españoles aprobados y ya maquetados (`borradores/<serie>/es/`) y crea o actualiza `en/blog/<archivo>.html`. Va dentro de la migración, en su paso 2; al terminar se vuelve a su paso 3.

**Lee entero `references/procedimiento.md` antes de empezar** y síguelo paso a paso. Lee también `translation-glossary.md` (en la raíz del repo): si un término está ahí, se usa exactamente esa traducción.

Resumen:
1. Misma rama que la migración (nunca `main`).
2. Escribir el inglés en Markdown, con los mismos bloques y los mismos párrafos que el español, para una serie y para un artículo suelto. La terminología técnica (CBS, ACT, RFT…) se mantiene y sale del glosario.
   **Parar aquí y pedir a Pablo el cambio de modelo** para la relectura (Opus · alto, según `guia-del-proyecto.md`), aunque haya dicho «publícalo». Después, releer cada parte entera en inglés, sin el español delante, y reescribir lo que suene calcado, antes de maquetar.
3. Comprobar los dos textos (`comprobar-serie.py … --textos`) y maquetar con el mismo script.
4. Lo que lleva inglés fuera del texto: frase de contacto, si la hay, y frases del buscador.
5. Añadir a `translation-glossary.md` los términos nuevos que hayas decidido.
6. Volver a la migración: herramientas, commit, sitemap, comprobación y PR se hacen una vez, para los dos idiomas.

Como en la migración: en la página solo van el título, el subtítulo, el texto y los datos para Google. **Todo lo que los rodea, también en inglés, lo monta `node herramientas/lecturas.js`**: menú, serie, rótulos, botones y pie no se traducen a mano.
