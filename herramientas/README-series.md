# Maquetar y comprobar una serie

Dos scripts. El primero crea las páginas de una serie a partir de los textos aprobados; el segundo comprueba que todo está bien, sin cambiar nada.

```bash
python3 herramientas/comprobar-serie.py borradores/<serie> --textos   # antes de maquetar: ES y EN iguales, teléfonos
python3 herramientas/maquetar-serie.py  borradores/<serie> es
python3 herramientas/maquetar-serie.py  borradores/<serie> en
node herramientas/indice-blog.js       # la página del blog, el buscador, la portada y los minutos de cada lectura; antes hay que escribir las frases (README-blog.md)
node update-nav.js                     # anterior, siguiente y serie relacionada de cada lectura; después de los dos idiomas
python3 herramientas/imagenes-compartir.py blog/<…>.html en/blog/<…>.html
python3 herramientas/datos_estructurados.py   # pone al día el ld+json (las imágenes)
python3 generate_sitemap.py            # después del commit; necesita el historial (git fetch --unshallow origin main)
python3 herramientas/comprobar-serie.py borradores/<serie>            # todo, también los botones en el móvil
```

`maquetar-serie.py` se puede repetir: rehace las páginas enteras. **Una errata se corrige en el Markdown y se vuelve a maquetar**, no en el HTML. Si algo del texto no se sabe maquetar, se para sin escribir nada y dice qué es.

## Los archivos

```
borradores/<serie>/          (no se sube al repo)
├── serie.json
├── es/  meta.json  y un .md por parte, con el nombre de su dirección
└── en/  lo mismo
```

**`serie.json`**

```json
{
  "pagina_base": "botiquin-de-la-ira-3",
  "indice_despues_de": "botiquin-de-la-ira-3",
  "tema": "enfado",
  "relacionadas": ["rumiacion", "miedo"],
  "malestar": true
}
```

- `pagina_base`: la última parte de la serie publicada más recientemente. De ella sale todo lo que no es el texto.
- `indice_despues_de`: una lectura de la serie tras la que va en el orden del blog. Hace falta la primera vez; no crea ningún enlace entre las dos.
- `tema`: el tema del blog, con su `id` de `herramientas/blog/datos.json`. Es el de la etiqueta de cada lectura y el de su imagen al compartir. Si se publican juntas dos series de temas distintos, va dentro de cada una, en `series` de `meta.json`.
- `relacionadas`: dos o tres series del blog, con su `id`. **La primera es la que se propone al acabar la serie.** Si se publican juntas una serie y su botiquín, se remiten la una a la otra sin apuntarlo.
- `malestar`: `true` si todas las partes deben llevar el 112 y el 024; `false` si no.
- Opcional, `diferencias_aceptadas`: `{"<dirección>": "motivo"}`, si una parte tiene a propósito distinta estructura en inglés.

**`meta.json`**, uno por idioma

```json
{
  "series": [
    {"nombre": "Nombre completo de la serie", "base": "direccion-de-la-parte-1", "n": 12, "desc": "Descripción para la página del blog"}
  ],
  "paginas": {
    "direccion-de-la-parte-1": {"titulo": "…", "titulo_google": "hasta 60 caracteres", "subtitulo": "…", "descripcion": "hasta 160 caracteres"},
    "direccion-de-la-parte-1-2": {"titulo": "…", "titulo_google": "…", "subtitulo": "…", "descripcion": "…"}
  }
}
```

**`titulo_google`** (solo en `es/meta.json`, obligatorio en series nuevas) es el `<title>`: lo que sale en Google. Máximo 60 caracteres, con las palabras que se buscan al principio, sin nombre ni sufijo, sin prometer resultados y distinto de todos los demás. Lo decide Pablo, no hace falta el sí de José Javier. El `h1`, `og:title` y la imagen siguen con `titulo`. Opcional, `descripcion_google` (máximo 150) si la meta descripción debe ser distinta de `descripcion`. El script los apunta en `herramientas/titulos-google.txt`; las series antiguas, sin estos campos, los toman de ahí.

El inglés sigue con `<title>` = «título — José Javier Aznárez | Contextual Psychologist».

Si una serie y su botiquín se publican juntos, van los dos en `series`, en su orden.

## El formato del texto

```markdown
# Título, igual que en meta.json

*Subtítulo, igual que en meta.json*

Primer párrafo: va solo como entradilla.

## Apartado {#ancla-opcional}

Un párrafo con **término**, *cursiva* y [un enlace](otra-pagina.html#ancla).

:::escena ✦ Escena cotidiana
Un párrafo que cuenta una escena. El rótulo es opcional.
:::

:::recuadro#ancla-opcional Prueba esto
Uno o varios bloques: párrafos, listas…
:::

:::dialogo
M: No puedo parar de pensar.
JJ: ¿Qué haces cuando aparece?
(Se queda en silencio.)
:::

| Antes | Ahora |
|---|---|
| … | … |

José Javier
```

- También: `:::practica` (ejercicio), `:::sintesis`, `:::cierre`, listas con `- ` o `1. `, y `### `.
- `:::entradilla`: si la entradilla no es el primer párrafo, se marca así la que sea.
- Dos líneas seguidas sin línea en blanco se ven en dos renglones del mismo párrafo.
- La última línea es la firma.
- Los enlaces van siempre a la dirección española (`otra-pagina.html`), también en el texto inglés: si esa página no tiene versión inglesa, el script la enlaza en español y deja el `TODO`.
- El inglés lleva los mismos bloques, en el mismo orden.

## Lo que no hacen

- **Los enlaces del final de cada lectura:** los pone `node update-nav.js`. Las series se enlazan por sus `relacionadas`, no por su orden: para que otra serie lleve a la nueva, se pone la primera en las de aquella, en `datos.json`.
- **Enlaces dentro del texto:** la frase que remite a la serie nueva desde otros artículos se añade a mano, en ES y EN.
- **Las frases cotidianas** de cada lectura, para el buscador: el script dice cuáles faltan, y cómo se escriben está en `README-blog.md`.
- **Redirecciones** de los artículos que la serie sustituye, y quitarlos de `herramientas/blog/datos.json` (`indice-blog.js` avisa si siguen).
- **Releer el inglés sin el español delante:** el comprobador solo avisa de las palabras dobles («what what»).
- Que el inglés suene natural y que los teléfonos y recursos estén al día: lo mira una persona.

## Cómo se probó (22-12-2026)

Se rehízo «Cuando me enfado» y «Botiquín de la ira» (30 páginas, ES y EN) a partir de sus textos: salieron idénticas, byte a byte, a las publicadas. También las series del miedo (44 páginas, con tablas y tarjetas) y de la comparación social (14, con diálogos): el texto salió igual. Se provocaron 16 fallos y el comprobador los detectó todos.
