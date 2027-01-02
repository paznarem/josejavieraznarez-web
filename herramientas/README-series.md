# Maquetar y comprobar una serie o un artículo suelto

Aquí está el formato de los textos y qué hace cada script. **El orden de los pasos, de principio a fin, está en un solo sitio:** `.claude/skills/migracion-articulo/references/procedimiento.md`.

```bash
python3 herramientas/partir_parrafos.py borradores/<serie>/es/*.md             # corta los párrafos largos, antes de que lea el texto José Javier
python3 herramientas/comprobar-serie.py borradores/<serie> --textos --solo-es  # solo los textos, solo en español
python3 herramientas/comprobar-serie.py borradores/<serie> --textos            # los textos de los dos idiomas: misma estructura, teléfonos
python3 herramientas/preparar-lectores.py borradores/<serie>                   # reparte el inglés entre lectores nuevos, antes de maquetar
python3 herramientas/maquetar-serie.py  borradores/<serie> es                  # crea las páginas; después, con en
python3 herramientas/comprobar-serie.py borradores/<serie> --capturas          # todo, también los botones en el móvil; con capturas en borradores/<serie>/capturas/
```

**Un artículo suelto es una serie de una parte** (`"n": 1`): mismos archivos y mismos pasos. No lleva línea de serie, y el subtítulo se puede dejar fuera de `meta.json` y del texto.

`maquetar-serie.py` se puede repetir: rehace las páginas a partir de `blog-template.html`, solo con los datos para Google, el título, el subtítulo y el texto. **Después hay que ejecutar siempre `lecturas.js`,** que pone lo demás. **Una errata se corrige en el Markdown y se vuelve a maquetar**, no en el HTML. Si algo del texto no se sabe maquetar, se para sin escribir nada y dice qué es.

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
  "indice_despues_de": "botiquin-de-la-ira-3",
  "tema": "enfado",
  "relacionadas": ["rumiacion", "miedo"],
  "malestar": true
}
```

- `indice_despues_de`: una lectura de la serie tras la que va en el orden del blog. Hace falta la primera vez; no crea ningún enlace entre las dos. Si nadie ha dicho otra cosa, detrás de la última publicada (la última de `series` en `datos.json` que no sea «sesion» ni un artículo suelto).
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

**`titulo_google`** (en `es/meta.json` y en `en/meta.json`, obligatorio en series nuevas) es el `<title>`: lo que sale en Google. Máximo 60 caracteres, con las palabras que se buscan al principio, sin nombre ni sufijo, sin prometer resultados y distinto de todos los demás. Lo decide Pablo, no hace falta el sí de José Javier. El `h1`, `og:title` y la imagen siguen con `titulo`. Opcional, `descripcion_google` (máximo 150) si la meta descripción debe ser distinta de `descripcion`. El script los apunta en `herramientas/titulos-google.txt`; las series antiguas, sin estos campos, los toman de ahí.

El inglés se escribe en inglés natural, a partir de la lectura inglesa y de lo que se busca en inglés, no traduciendo el español.

Si una serie y su botiquín se publican juntos, van los dos en `series`, en su orden.

**`nombre`**: encima del título de cada lectura solo sale lo que va antes de los dos puntos. El comprobador lo enseña en «Así se verá». En un artículo suelto es su título.

## El formato del texto

```markdown
# Título, igual que en meta.json

*Subtítulo, igual que en meta.json*

Primer párrafo: va solo como entradilla.

## Apartado {#ancla-opcional}

Un párrafo con **término**, *cursiva* y [un enlace](otra-pagina.html#ancla).

:::escena El lunes, en la oficina
Un párrafo que cuenta una escena. Si no se pone rótulo, sale «Escena cotidiana». El adorno ✦ no se escribe.
:::

:::recuadro#ancla-opcional Prueba esto
Uno o varios bloques: párrafos, listas…
:::

:::dialogo
M: No puedo parar de pensar.
JJ: ¿Qué haces cuando aparece?
(Se queda en silencio.)
*Una acotación sin paréntesis, entre asteriscos.*
:::

:::nota Nota técnica | Título de la nota plegada
Uno o varios párrafos.
:::

> Una cita destacada.

| Antes | Ahora |
|---|---|
| … | … |

José Javier
```

- También: `:::practica`, `:::sintesis`, `:::cierre`, listas con `- ` o `1. `, y `### `.
- En un diálogo vale «JJ: texto» y también «JJ— texto», como lo traiga el original.
- `:::entradilla`: si la entradilla no es el primer párrafo, se marca así la que sea.
- Dos líneas seguidas sin línea en blanco se ven en dos renglones del mismo párrafo.
- La última línea es la firma.
- «Cuándo pedir ayuda» («When to ask for help») va como `## `, tal cual: `lecturas.js` le pone su recuadro y los teléfonos que se marcan al tocar.
- **Los párrafos llegan ya partidos,** de 78 palabras como máximo, para que José Javier apruebe el texto como se va a ver: lo hace `partir_parrafos.py`, sin cambiar una palabra. La página conserva el mismo corte automático como red, para los textos antiguos y para el inglés.
- «Aquí aprenderás…» («Here you'll learn…») va en su propio párrafo, detrás de la entradilla: así la página lo destaca.
- Cada lectura de un botiquín, menos la de las tarjetas, empieza así, y la página lo sube arriba del todo:

  ```markdown
  :::recuadro ¿Te está pasando ahora?
  **[Abrir las tarjetas](direccion-de-las-tarjetas.html)**
  :::
  ```
- Los enlaces van siempre a la dirección española (`otra-pagina.html`), también en el texto inglés: si esa página no tiene versión inglesa, el script la enlaza en español y deja el `TODO`.
- Los enlaces a las páginas principales, `../como-trabajo.html`, `../sobre-mi.html`…, iguales en los dos idiomas.
- El inglés lleva los mismos bloques y los mismos párrafos, en el mismo orden.
- Lo que el script no sabe hacer todavía: fotos y el recuadro de caso clínico (`case-box`). Si un texto los pide, se amplía el script.

### Qué bloque lleva cada cosa

Se decide al adaptar. Muchos párrafos no piden ninguno.

| Marca | Para qué |
|---|---|
| Primer párrafo, sin marca | La entradilla |
| `:::escena` | Escenas cotidianas o de consulta, también con diálogo entre personajes (los nombres, en negrita) |
| `:::dialogo` | Diálogos con José Javier (JJ) |
| `:::recuadro` | Pausas («Para reflexionar» o el subtítulo del autor, «Prueba esto»…), definiciones e ideas centrales. Sin `##` dentro |
| `:::practica` | Ejercicios con instrucciones |
| `:::sintesis` | Una síntesis dirigida al lector |
| `:::cierre` | El cierre, si tiene tono solemne |
| `:::nota` | Una ampliación técnica que se puede saltar |
| `> ` | Una frase destacada |

## Lo que no hacen

- **Lo que rodea al texto:** lo pone `node herramientas/lecturas.js`. Las series se enlazan por sus `relacionadas`, no por su orden: para que otra serie lleve a la nueva, se pone la primera en las de aquella, en `datos.json`.
- **Enlaces dentro del texto:** la frase que remite a la serie nueva desde otros artículos se añade a mano, en ES y EN.
- **Las frases cotidianas** de cada lectura, para el buscador: el script dice cuáles faltan, y cómo se escriben está en `README-blog.md`.
- **Redirecciones** de los artículos que la serie sustituye, y quitarlos de `herramientas/blog/datos.json` (`indice-blog.js` avisa si siguen).
- **Releer el inglés:** lo hacen lectores que no lo han traducido, antes de maquetar (`traduccion-articulo`, paso 4). `preparar-lectores.py` solo reparte el trabajo. El comprobador solo avisa de las palabras dobles («what what»).
- Que el inglés suene natural y que los teléfonos y recursos estén al día: lo mira una persona.

## Cómo se probó

El 24-12-2026, con los artículos sueltos, las notas, las citas y el corte de párrafos: «Botiquín de la ira» y «La clave de una crianza saludable», ES y EN, salieron iguales que las publicadas; y en total, 380 páginas de 20 series y ese artículo, con el mismo texto y los mismos enlaces. Antes, el 22-12-2026 y el 24-12-2026, se rehicieron «Cuando me enfado» y «Botiquín de la ira» (30 páginas, ES y EN), las series del miedo (44, con tablas y tarjetas) y la comparación social (14, con diálogos) a partir de sus textos: salieron como las publicadas. Se provocaron fallos (una palabra de más, un enlace roto, un botón que no abre) y el comprobador los detectó.
