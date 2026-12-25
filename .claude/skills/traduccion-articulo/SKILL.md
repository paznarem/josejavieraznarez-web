---
name: traduccion-articulo
description: Escribe la versión inglesa de un artículo del blog de josejavieraznarez.com, con el glosario obligatorio translation-glossary.md, y la hace releer por lectores nuevos que no han traducido. Úsala cuando el texto español esté aprobado, antes de maquetar (después va migracion-articulo), o cuando haya que traducir un artículo español ya publicado. Es la etapa 2 del pipeline del blog.
---

# Traducción de artículo al inglés

Etapa 2 del pipeline (`FLUJO-DE-TRABAJO.md`): **contenido → idioma → presentación**. Parte de los textos españoles aprobados (`borradores/<serie>/es/`) y deja los ingleses en `borradores/<serie>/en/`, releídos y listos para maquetar. **Se hace con Opus · esfuerzo alto**, el mismo modelo que adapta; después se para y la migración maqueta los dos idiomas con otro.

**Lee entero `references/procedimiento.md` antes de empezar** y síguelo paso a paso. Lee también `translation-glossary.md` (en la raíz del repo): si un término está ahí, se usa exactamente esa traducción.

Resumen:
1. **Entrada:** el español, aprobado del todo; rama de la serie (nunca `main`).
2. **Traducir** todas las lecturas en Markdown, con los mismos bloques y los mismos párrafos que el español, para una serie y para un artículo suelto. La terminología técnica (CBS, ACT, RFT…) se mantiene y sale del glosario. También los datos en inglés, la frase de contacto y las frases del buscador.
3. **Lectores nuevos:** agentes que no han traducido y que leen enteras las lecturas que les tocan, solo en inglés. Los reparte `herramientas/preparar-lectores.py`. Una sola pasada. Quien traduce no hace la relectura: no ve sus propios fallos.
4. **Cotejar** con el español cada cambio que proponen y todas las frases de peligro, crisis o teléfonos, y aplicar lo que toca.
5. Comprobar los textos de los dos idiomas (`comprobar-serie.py … --textos`) y añadir a `translation-glossary.md` los términos nuevos.
6. **Parar y pedir a Pablo el cambio de modelo** para maquetar (Sonnet · medio, según `guia-del-proyecto.md`), aunque haya dicho «publícalo». Sin los pasos 3 y 4 no se maqueta el inglés ni se abre la PR.

Como en la migración: en la página solo van el título, el subtítulo, el texto y los datos para Google. **Todo lo que los rodea, también en inglés, lo monta `node herramientas/lecturas.js`**: menú, serie, rótulos, botones y pie no se traducen a mano.
