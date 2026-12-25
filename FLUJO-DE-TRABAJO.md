# Flujo de trabajo — blog de psicología (José Javier)

Manual de referencia del pipeline. Vive en el repo. Lo consultáis tú, tu padre y Claude.

---

## El pipeline: tres skills encadenadas

El trabajo de un artículo pasa por tres etapas **separadas y en orden**. Cada una es una skill del repo (`.claude/skills/`), con su procedimiento dentro, y **pasa el testigo a la siguiente**:

1. **Adaptación** — *contenido*. Skill `divulgacion-psicologia`. Convierte el texto de tu padre en un artículo que entiende a la primera alguien sin formación clínica, sin quitar la terminología del enfoque. En español y en Markdown. Los párrafos salen ya cortados como se verán en la página. (Diagnóstico con la lista de cambios → respuesta de tu padre → aplicar → control de publicación → precedentes.) → con todo aprobado, sigue con la traducción sin cambiar de modelo.
2. **Traducción** — *idioma*. Skill `traduccion-articulo`, también con Opus · alto. Escribe la versión inglesa a partir del texto español aprobado. Después la releen enteras **lectores nuevos**: agentes que no han traducido y que solo ven el inglés, en una sola pasada. Quien ha traducido coteja sus cambios con el español. → al terminar, **Claude para y te avisa para cambiar de modelo**.
3. **Migración** — *presentación*. Skill `migracion-articulo`, con Sonnet · medio. Mete los textos de los dos idiomas en la web a partir de `blog-template.html`: artículo suelto, nuevo o reescrito, o serie. Después hace una sola vez lo de los dos: frases del buscador, navegación, imagen al compartir, sitemap, comprobación y PR.

Regla de oro: **contenido → idioma → presentación**. Se adapta primero (en limpio), con el visto bueno de tu padre se traduce, y se maqueta todo junto al final. El español no se toca después de traducir.

**Dónde se para:** dos veces. Dentro de la etapa 1, tras el diagnóstico (**tu padre aprueba los cambios** antes de aplicarlos; si pide rehacer algo, hay otra ronda), y entre la 2 y la 3 (**Claude te avisa para que cambies de modelo**, aunque ya hayas dicho «publícalo»). La etapa 3 es mecánica y corre seguida. Nada se publica hasta que se fusiona la PR.

---

## Dónde está cada cosa

```
.claude/skills/
├── divulgacion-psicologia/
│   ├── SKILL.md                      ← el método (antes, «adaptacion-maestro»)
│   └── references/
│       ├── reglas-vigentes.md       ← lo que tu padre ya ha decidido, por temas (se lee siempre)
│       ├── voz-del-autor.md          ← cómo escribe tu padre
│       ├── glosario-tecnico.md       ← cada término y las trampas CBS
│       └── correcciones-del-autor.md ← historial de precedentes (se consulta por número)
├── migracion-articulo/
│   ├── SKILL.md
│   └── references/
│       ├── procedimiento.md          ← los pasos y las reglas aprendidas
│       └── historial-aprendizajes.md ← de dónde salió cada regla (no se lee antes de trabajar)
└── traduccion-articulo/
    ├── SKILL.md
    └── references/
        ├── procedimiento.md
        └── historial-aprendizajes.md
```

- **Las skills se versionan** (ver `.claude/README.md`): se perdieron una vez por estar fuera de git. Si se cambian, se cambian aquí, por PR.
- Archivos del repo que las skills dan por hechos: `blog-template.html`, `translation-glossary.md`, los artículos de `blog/` y `en/blog/`, `css/articulo.css`, `js/articulo.js`, `generate_sitemap.py` y `herramientas/`.
- **El repo es público.** Los textos sin aprobar (el original de tu padre, las adaptaciones) van en `borradores/`, que está en `.gitignore` y no se sube. Claude te los entrega como archivo o documento para que los revise tu padre.
- Ya no hace falta guardar ni subir el archivo `adaptacion-maestro-AAAA-MM-DD.md`: su contenido es la skill `divulgacion-psicologia`, y la última versión es siempre la de `main`.

---

## Reglas transversales (valen para los dos escenarios)

- **El visto bueno de tu padre es el filtro de contenido**, y va siempre en la etapa 1 (texto adaptado en español), antes de migrar. Lo que viene después (inglés, HTML) es idioma y maquetación.
- **Rama y PR, siempre.** Nada se sube directo a `main`. La PR lleva la descripción en español; Claude te da siempre su enlace. Tú la fusionas y Claude comprueba después que GitHub Pages ha publicado y abre la página en directo (con Firecrawl).
- **Antes de migrar, el Markdown va limpio.** La skill de migración lo verifica: solo el artículo, sin notas de edición (los textos antiguos podían traer un **«Control de publicación»** o un **«Informe de cambios»**), y sin ningún **`[BLOQUE PARA JOSÉ JAVIER]`** (lo rellena tu padre; no se maqueta un hueco).
- **Modo oscuro:** lo hace `js/tema.js` en todas las páginas. Ningún artículo lleva su propio script ni su propio CSS.
- **Todo lo que rodea al texto de un artículo** (menú, tema, serie, minutos, índice, teléfonos, siguiente lectura, contacto, precio, compartir y pie) lo monta `node herramientas/lecturas.js`, igual en todos y en los dos idiomas. En la página solo se editan el título, el subtítulo, el texto y los datos para Google. Dónde se cambia cada cosa, en `herramientas/README-blog.md`.
- **Las series y los artículos sueltos se maquetan y se comprueban con dos scripts**: `herramientas/maquetar-serie.py` y `herramientas/comprobar-serie.py` (formato de los textos en `herramientas/README-series.md`). El segundo pulsa los botones en un navegador con pantalla de móvil y termina diciendo qué no ha comprobado.
- **La página del blog, el buscador y los temas de la portada** salen de `herramientas/blog/datos.json` y de las frases cotidianas de cada lectura. No se editan a mano: `node herramientas/indice-blog.js` (cómo, en `herramientas/README-blog.md`).
- **El orden de los pasos, con sus herramientas,** está en un solo sitio: `.claude/skills/migracion-articulo/references/procedimiento.md`.
- **Cierra el bucle de mejora.** Las skills aprenden de cada opinión y de cada cambio, de tu padre y tuyos:
  - Lo que tu padre corrige, matiza, rechaza o decide se guarda como precedente numerado en `correcciones-del-autor.md`, con su línea en `reglas-vigentes.md` (y, si toca un término, en el glosario técnico). Una ronda aceptada sin cambios no se guarda.
  - Si la da como norma («como norma», «para siempre», «en los siguientes»), además pasa a regla en la `SKILL.md` de la adaptación y a los criterios editoriales de `guia-del-proyecto.md` del proyecto, y se quitan las contradicciones que cree en las referencias.
  - Lo que corrijas en la maqueta o en la traducción cambia el paso o la regla del `procedimiento.md` de esa skill; cada término inglés nuevo, a `translation-glossary.md`.
  - Todo va en la misma PR que el artículo. Así las skills dejan de repetir los mismos fallos.
- **Las normas nuevas valen para los textos nuevos y los que se readapten.** Los artículos ya publicados no se cambian solo por una norma nueva; si hace falta, se hará aparte.

---

## Escenario A — Artículo NUEVO

Punto de partida: un texto de tu padre (Markdown, Word o texto plano).

1. **Adaptación.** *«Adapta este texto para el blog»* + el texto. Sale un documento con las preguntas y los cambios numerados (frase original y frase nueva), con los opcionales marcados.
2. **Respuesta de tu padre.** Se la pasas a Claude tal cual. Un cambio que no comenta queda aceptado; lo que tiene que decir expresamente es qué contesta a las preguntas y si le vale el texto nuevo escrito por Claude. Claude aplica los cambios y guarda los precedentes. Si pide rehacer algo, hay una segunda ronda corta.
3. **Traducción**, en la misma conversación y con el mismo modelo (Opus · alto). Con el sí de tu padre a todo, Claude escribe el inglés, lo hace releer por lectores nuevos, coteja los cambios y **para para que cambies de modelo**, con un resumen de lo que ha salido. Si no quieres traducir aún, díselo.
4. **Migración**, en la misma conversación y con el modelo cambiado (Sonnet · medio). *«Sigue»* o *«publícalo»*. Claude maqueta los dos idiomas, ejecuta las herramientas, los enlaza, lo comprueba y abre la PR.
5. **Revisas la PR** (tu padre también, si quiere) → la fusionas → avisas a Claude → comprueba el despliegue y la web en directo.

## Escenario B — Artículo YA PUBLICADO (revisión)

1. **Triaje** (barato, no toca nada). *«Usa `divulgacion-psicologia` en modo solo diagnóstico sobre los artículos de `blog/`. No reescribas nada. Para cada uno: nivel (limpieza menor / parcial / profunda), 2-3 problemas, y si detectas términos eliminados o contenido clínico que parezca inventado. Vuélcalo en `borradores/triaje-divulgacion.md`.»*
2. **Decide con la tabla:** «limpieza menor» → déjalo. «Parcial / profunda» → rehacer. Prioriza los más leídos, los más antiguos y los que más corrigió tu padre.
3. **Re-adaptación.** *Importante:* parte del **texto original de tu padre** si lo conservas. Así se recuperan los términos que una versión vieja pudo haber borrado. Si solo hay el HTML publicado, la skill mejora lo que hay, pero **no puede restaurar términos que nunca llega a ver**: si el triaje sospecha términos eliminados, esa es la señal para buscar el original.
4. **Revisión de tu padre** + precedentes (igual que A2).
5. **Traducción** con sus lectores (igual que A3) → cambio de modelo.
6. **Migración** sobre el archivo existente, en la rama `readaptacion-<slug>`: cambia el texto en los dos idiomas y conserva la dirección (`en/blog/<archivo>.html` se crea si no existe). PR.
7. **Revisas la PR** → fusionas.

---

## Resumen

- **Nuevo:** *«adapta este texto»* → lista de cambios → respuesta de tu padre + precedentes → traducción y lectores nuevos → cambio de modelo → *«sigue»* → migración → PR → fusionas.
- **Publicado:** *«diagnóstico de `blog/`»* → eliges los flojos → por cada uno: *«adapta»* → respuesta → traducción y lectores nuevos → cambio de modelo → *«sigue»* → migración → PR → fusionas.

No queda nada externo que pegar ni que guardar: los tres procedimientos viven dentro de sus skills, y el testigo pasa de una a otra salvo en las dos paradas: la aprobación de tu padre y el cambio de modelo antes de maquetar.

---

## Historia

- 31-5-2026: se crea este flujo con las tres skills en `.claude/skills/`, pero la carpeta estaba en `.gitignore` y nunca llegaron a GitHub.
- 1-6-2026: se prueba a llevar la adaptación a Claude web con un archivo único (`adaptacion-maestro-AAAA-MM-DD.md`), en la rama `prueba-skills`. No se fusionó.
- 4-7-2026: las skills se habían perdido al borrar el Codespace. Se decide versionarlas en el repo (`.gitignore`, `.claude/README.md`).
- 9-12-2026: se suben las tres.
- 9-12-2026 (serie «Autocompasión»): primeras normas de José Javier convertidas en reglas (precedentes 20 a 26: procesos nombrados en el cuerpo con la fuente «psicología contextual», terapias y autores solo en la nota final, cada concepto explicado una vez, nota final solo al final de la serie). El bucle de mejora se amplía a las decisiones sobre propuestas, a las normas y a la sección «Aprendizajes» de migración y traducción. La adaptación sale del maestro del 31-5-2026 y de sus tres referencias; la migración y la traducción se rehacen a partir de los prompts v4 y v2, puestos al día (modo oscuro en `tema.js`, archivos comunes, imagen al compartir, sitemap, canónica y hreflang, artículos nuevos y series, PR en español).
- 22-12-2026 (modelos 5.6): puesta al día de las tres skills. Los 104 precedentes se resumen por temas en `reglas-vigentes.md`, y el historial deja de leerse entero. Entran como reglas la seguridad de quien lee (teléfonos, rastro del 016), el repaso de coherencia, el formato de las rondas, la parada para cambiar de modelo, la prueba de botones en el móvil, la web en directo con Firecrawl y el enlace de la PR en cada mensaje. Los «Aprendizajes» de migración y traducción pasan a reglas; su texto literal queda en `historial-aprendizajes.md`.
- 22-12-2026: los scripts que se rehacían en cada serie pasan a `herramientas/` (`maquetar-serie.py`, `comprobar-serie.py`).
- 23-12-2026: página nueva del blog, con 13 temas y buscador. El orden, los temas y las relaciones pasan del HTML del índice a `herramientas/blog/datos.json`.
- 24-12-2026: página del artículo nueva, montada por `lecturas.js`. Repaso de las tres skills: los párrafos se parten antes de que lea el texto José Javier (`partir_parrafos.py`), los artículos sueltos van por los mismos scripts que las series, y el orden de los pasos queda en un solo sitio.
- 24-12-2026 (series de pareja): la relectura del inglés se saltó con el modelo de maquetar, y hubo que hacerla con la PR ya abierta. Pasa a ser una parada con cambio de modelo, entre traducir y maquetar.
- 25-12-2026: traduce Opus desde el principio y releen lectores nuevos, que no han traducido. Probado en «Timidez, introversión y vergüenza» (21 lecturas): cambió el 18 % de las frases, frente al 59-79 % de las once revisiones de textos traducidos con el flujo anterior. La traducción pasa delante de la maqueta y queda un solo cambio de modelo.
- 25-12-2026 (serie de comprobar): diez lectores leyeron cada uno el glosario entero, más largo que sus lecturas. Los reparte ahora `herramientas/preparar-lectores.py`, con solo lo que cada uno necesita y sin decirles cuántos cambios se esperan. Todas las lecturas se siguen leyendo enteras.
