---
name: migracion-articulo
description: Maqueta en HTML un artículo del blog de josejavieraznarez.com ya adaptado y aprobado por José Javier, a partir de blog-template.html. Úsala para reescribir el cuerpo de un artículo publicado, crear uno nuevo o publicar una serie en blog/. Es la etapa 2 del pipeline del blog; al terminar encadena traduccion-articulo.
---

# Migración de artículo al HTML del blog

Etapa 2 del pipeline (`FLUJO-DE-TRABAJO.md`): **contenido → presentación → idioma**. Recibe el Markdown que ha salido de `divulgacion-psicologia` y que José Javier ha aprobado, y lo mete en la web. No toca el contenido: si algo del texto parece mal, se avisa, no se corrige.

**Lee entero `references/procedimiento.md` antes de empezar** y síguelo paso a paso.

Resumen:
1. **Comprobar la entrada.** Markdown limpio y aprobado: sin «Control de publicación», sin «Informe de cambios» y sin ningún `[BLOQUE PARA JOSÉ JAVIER]`. Si queda alguno, parar y avisar.
2. **Rama.** Nunca en `main`: `nuevo-<slug>`, `readaptacion-<slug>` o la que diga Pablo.
3. **Maquetar.** Artículo existente (se cambia solo el cuerpo), artículo nuevo (desde `blog-template.html`) o serie (con `herramientas/maquetar-serie.py`; formato en `herramientas/README-series.md`).
4. **Herramientas del repo:** `node update-nav.js`, `python3 herramientas/imagenes-compartir.py <archivos>`, `python3 herramientas/datos_estructurados.py` y `python3 generate_sitemap.py`.
5. **Verificar** una vez: las series, con `herramientas/comprobar-serie.py`; un artículo suelto, con la lista del procedimiento. Botones del móvil incluidos.
6. **Encadenar `traduccion-articulo`**, salvo que Pablo diga que todavía no.
7. **PR** con la descripción en español (la abre la traducción si va encadenada). Nunca se sube nada directo a `main`. A Pablo se le da siempre el enlace.
8. **Después de fusionar**, comprobar el despliegue y abrir la web en directo con Firecrawl.

El modo oscuro lo hace `js/tema.js`. **No copies scripts de modo oscuro de artículos antiguos ni de prompts antiguos**: rompen el menú Automático/Claro/Oscuro.
