---
name: traduccion-articulo
description: Crea o actualiza la versión inglesa (en/blog/) de un artículo del blog de josejavieraznarez.com y enlaza las dos versiones, con el glosario obligatorio translation-glossary.md. Úsala después de migrar un artículo (va encadenada a migracion-articulo) o cuando haya que traducir un artículo español ya publicado. Es la etapa 3 del pipeline del blog.
---

# Traducción de artículo al inglés

Etapa 3 del pipeline (`FLUJO-DE-TRABAJO.md`): **contenido → presentación → idioma**. Parte del `blog/<archivo>.html` ya maquetado y aprobado, y crea o actualiza `en/blog/<archivo>.html`.

**Lee entero `references/procedimiento.md` antes de empezar** y síguelo paso a paso. Lee también `translation-glossary.md` (en la raíz del repo): si un término está ahí, se usa exactamente esa traducción.

Resumen:
1. Misma rama que la migración (nunca `main`).
2. Artículo suelto: copiar la página española a `en/blog/` y traducir el título, el subtítulo, el texto y los metadatos. Serie: escribir el inglés en Markdown con los mismos bloques y maquetarlo con el mismo script. La terminología técnica (CBS, ACT, RFT…) se mantiene y sale del glosario.
   **Releer cada parte entera en inglés, sin el español delante,** y reescribir lo que suene calcado, antes de maquetar.
3. Ajustes técnicos: `lang="en"`, canónica y rutas de los enlaces del texto. El resto (hreflang, Instagram, selectores ES/EN) lo pone `lecturas.js`.
4. Página inglesa del blog y buscador (datos y frases en inglés, `node herramientas/indice-blog.js`), imagen al compartir y sitemap.
5. Verificar una vez, commit en español y abrir la PR con la descripción en español. A Pablo se le da siempre el enlace.
6. Añadir a `translation-glossary.md` los términos nuevos que hayas decidido.

Como en la migración: en la página solo van el título, el subtítulo, el texto y los datos para Google. **Todo lo que los rodea, también en inglés, lo monta `node herramientas/lecturas.js`**: menú, serie, rótulos, botones y pie no se traducen a mano.
