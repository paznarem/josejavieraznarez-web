---
name: migracion-articulo
description: Maqueta en HTML un artículo del blog de josejavieraznarez.com ya adaptado y aprobado por José Javier, a partir de blog-template.html. Úsala para reescribir el cuerpo de un artículo publicado, crear uno nuevo o publicar una serie en blog/. Es la etapa 3 del pipeline del blog, después de traduccion-articulo. Maqueta los dos idiomas, los comprueba y abre la PR.
---

# Migración de artículo al HTML del blog

Etapa 3 del pipeline (`FLUJO-DE-TRABAJO.md`): **contenido → idioma → presentación**. Recibe los textos de `borradores/<serie>/`: el español, aprobado por José Javier, y el inglés, ya releído por lectores nuevos (`traduccion-articulo`). Los mete en la web. No toca el contenido: si algo del texto parece mal, se avisa, no se corrige.

**Lee entero `references/procedimiento.md` antes de empezar** y sigue sus pasos en orden: van desde los textos terminados hasta la web publicada.

Resumen:
1. **Entrada y rama.** Textos comprobados, `MAQUETAR.md` leído y rama nueva. Nunca en `main`.
2. **Español:** `herramientas/maquetar-serie.py`, para una serie y para un artículo suelto.
3. **Inglés:** el mismo script, salvo que Pablo diga que todavía no. Si el inglés no está escrito o no ha pasado por un lector que no lo tradujo, se para: eso es de `traduccion-articulo`, con Opus.
4. **Lo que va a mano:** enlaces desde otros artículos, sustituciones, frase de contacto y frases del buscador.
5. **Herramientas**, una vez y con los dos idiomas ya puestos: `lecturas.js`, `indice-blog.js`, `probar-buscador.js`, `imagenes-compartir.py` y `datos_estructurados.py`.
6. **Commit, y después el sitemap.**
7. **Comprobar:** `herramientas/comprobar-serie.py`, hasta «Fallos (0)», y mirar las capturas.
8. **PR** con la descripción en español. A Pablo se le da siempre el enlace.
9. **Después de fusionar**, comprobar el despliegue y abrir la web en directo con Firecrawl.

**En una página del blog solo se escriben el título, el subtítulo, el texto y los datos para Google.** Lo demás lo monta `herramientas/lecturas.js`; el aspecto está en `css/articulo.css` y los botones, en `js/articulo.js`. No copies CSS ni scripts de artículos o prompts antiguos.
