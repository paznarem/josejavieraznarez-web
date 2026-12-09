# Flujo de trabajo — blog de psicología (José Javier)

Manual de referencia del pipeline. Vive en el repo. Lo consultáis tú, tu padre y Claude.

---

## El pipeline: tres skills encadenadas

El trabajo de un artículo pasa por tres etapas **separadas y en orden**. Cada una es una skill del repo (`.claude/skills/`), con su procedimiento dentro, y **pasa el testigo a la siguiente**:

1. **Adaptación** — *contenido*. Skill `divulgacion-psicologia`. Convierte el texto de tu padre en un artículo que entiende a la primera alguien sin formación clínica, sin quitar la terminología del enfoque. En español y en Markdown. (Diagnóstico → reescritura → control de publicación.) → al terminar, **pausa para la revisión del autor**.
2. **Migración** — *presentación*. Skill `migracion-articulo`. Mete el texto aprobado en la web a partir de `blog-template.html`: artículo reescrito, nuevo o serie, con su tarjeta en el índice, la navegación, la imagen al compartir y el sitemap. → al terminar, **encadena la traducción**.
3. **Traducción** — *idioma*. Skill `traduccion-articulo`. Crea o actualiza la versión inglesa (`en/blog/<archivo>.html`), enlaza las dos, la añade al índice del blog en inglés y abre la PR.

Regla de oro: **contenido → presentación → idioma**. Nunca al revés. Se adapta primero (en limpio), luego se maqueta, luego se traduce.

**Dónde está la única parada humana:** entre la etapa 1 y la 2. La adaptación termina y **tu padre aprueba el texto** antes de maquetar. Las etapas 2 y 3 son mecánicas y corren encadenadas. Nada se publica hasta que se fusiona la PR.

---

## Dónde está cada cosa

```
.claude/skills/
├── divulgacion-psicologia/
│   ├── SKILL.md                      ← el método (antes, «adaptacion-maestro»)
│   └── references/
│       ├── voz-del-autor.md          ← cómo escribe tu padre
│       ├── glosario-tecnico.md       ← cada término y las trampas CBS
│       └── correcciones-del-autor.md ← precedentes 1-19 y los nuevos
├── migracion-articulo/
│   ├── SKILL.md
│   └── references/procedimiento.md   ← el antiguo prompt de migración, al día
└── traduccion-articulo/
    ├── SKILL.md
    └── references/procedimiento.md   ← el antiguo prompt de traducción, al día
```

- **Las skills se versionan** (ver `.claude/README.md`): se perdieron una vez por estar fuera de git. Si se cambian, se cambian aquí, por PR.
- Archivos del repo que las skills dan por hechos: `blog-template.html`, `translation-glossary.md`, los artículos de `blog/` y `en/blog/`, `update-nav.js`, `generate_sitemap.py` y `herramientas/`.
- **El repo es público.** Los textos sin aprobar (el original de tu padre, las adaptaciones) van en `borradores/`, que está en `.gitignore` y no se sube. Claude te los entrega como archivo o documento para que los revise tu padre.
- Ya no hace falta guardar ni subir el archivo `adaptacion-maestro-AAAA-MM-DD.md`: su contenido es la skill `divulgacion-psicologia`, y la última versión es siempre la de `main`.

---

## Reglas transversales (valen para los dos escenarios)

- **El visto bueno de tu padre es el filtro de contenido**, y va siempre en la etapa 1 (texto adaptado en español), antes de migrar. Lo que viene después (HTML, inglés) es maquetación e idioma.
- **Rama y PR, siempre.** Nada se sube directo a `main`. La PR lleva la descripción en español; tú la fusionas y Claude comprueba después que GitHub Pages ha publicado y que la página en directo muestra el cambio.
- **Antes de migrar, el Markdown va limpio.** La skill de migración lo verifica: sin el bloque **«Control de publicación»** ni el **«Informe de cambios»** que añade la etapa 1 (son notas de edición, no el artículo), y sin ningún **`[BLOQUE PARA JOSÉ JAVIER]`** (lo rellena tu padre; no se maqueta un hueco).
- **Modo oscuro:** lo hace `js/tema.js` en todas las páginas. Ningún artículo lleva su propio script de modo oscuro.
- **Después de migrar o traducir** (lo hacen las skills): `node update-nav.js` (anterior y siguiente), `python3 herramientas/imagenes-compartir.py <archivos>` (la imagen que se ve al compartir el enlace en WhatsApp, Instagram, LinkedIn…; solo crea las que faltan, `--todas` las rehace) y `python3 generate_sitemap.py`.
- **Cierra el bucle de mejora.** Las skills aprenden de cada opinión y de cada cambio, de tu padre y tuyos:
  - Cada corrección de tu padre, y cada decisión suya sobre una propuesta (acepta, rechaza o matiza), se guarda como precedente numerado en `divulgacion-psicologia/references/correcciones-del-autor.md` (y, si toca un término, en el glosario técnico).
  - Si la da como norma («como norma», «para siempre», «en los siguientes»), además pasa a regla en la `SKILL.md` de la adaptación y a los criterios editoriales de `guia-del-proyecto.md` del proyecto, y se quitan las contradicciones que cree en las referencias.
  - Lo que corrijas en la maqueta o en la traducción va a la sección «Aprendizajes» de `migracion-articulo` o `traduccion-articulo`; cada término inglés nuevo, a `translation-glossary.md`.
  - Todo va en la misma PR que el artículo. Así las skills dejan de repetir los mismos fallos.
- **Las normas nuevas valen para los textos nuevos y los que se readapten.** Los artículos ya publicados no se cambian solo por una norma nueva; si hace falta, se hará aparte.

---

## Escenario A — Artículo NUEVO

Punto de partida: un texto de tu padre (Markdown, Word o texto plano).

1. **Adaptación.** *«Adapta este texto para el blog»* + el texto. Sale el diagnóstico; si hay una decisión grande (dividirlo en serie, recortes grandes…), Claude para y te propone un plan. Después, el texto adaptado en español con su control de publicación, guardado en `borradores/<slug>.md` y entregado para revisar.
2. **Revisión de tu padre** sobre el texto adaptado. Le pasas a Claude sus correcciones (su frase, la de Claude y la corregida): se aplican al texto y se guardan como precedentes.
3. **Migración + traducción (encadenadas).** *«Publica este artículo»* (o *«migra este artículo a `blog/<archivo>.html`»*). Claude crea la rama `nuevo-<slug>`, quita las notas de edición, maqueta, ejecuta las herramientas, hace la versión inglesa, enlaza las dos y abre la PR. Si solo quieres maquetar y no traducir aún, díselo.
4. **Revisas la PR** (tu padre también, si quiere) → la fusionas → publicado. Claude comprueba la web en directo.

## Escenario B — Artículo YA PUBLICADO (revisión)

1. **Triaje** (barato, no toca nada). *«Usa `divulgacion-psicologia` en modo solo diagnóstico sobre los artículos de `blog/`. No reescribas nada. Para cada uno: nivel (limpieza menor / parcial / profunda), 2-3 problemas, y si detectas términos eliminados o contenido clínico que parezca inventado. Vuélcalo en `borradores/triaje-divulgacion.md`.»*
2. **Decide con la tabla:** «limpieza menor» → déjalo. «Parcial / profunda» → rehacer. Prioriza los más leídos, los más antiguos y los que más corrigió tu padre.
3. **Re-adaptación.** *Importante:* parte del **texto original de tu padre** si lo conservas. Así se recuperan los términos que una versión vieja pudo haber borrado. Si solo hay el HTML publicado, la skill mejora lo que hay, pero **no puede restaurar términos que nunca llega a ver**: si el triaje sospecha términos eliminados, esa es la señal para buscar el original.
4. **Revisión de tu padre** + precedentes (igual que A2).
5. **Migración + traducción (encadenadas)** sobre el archivo existente, en la rama `readaptacion-<slug>`: la migración cambia el cuerpo y deja todo lo demás; la traducción actualiza `en/blog/<archivo>.html` (o la crea si no existe). PR.
6. **Revisas la PR** → fusionas.

---

## Resumen

- **Nuevo:** *«adapta este texto»* → revisión de tu padre + precedentes → *«publícalo»* → migración y traducción encadenadas → PR → fusionas.
- **Publicado:** *«diagnóstico de `blog/`»* → eliges los flojos → por cada uno: *«adapta»* → revisión → *«publícalo»* → PR → fusionas.

No queda nada externo que pegar ni que guardar: los tres procedimientos viven dentro de sus skills, y el testigo pasa de una a otra salvo en la única parada humana, la aprobación de tu padre.

---

## Historia

- 31-5-2026: se crea este flujo con las tres skills en `.claude/skills/`, pero la carpeta estaba en `.gitignore` y nunca llegaron a GitHub.
- 1-6-2026: se prueba a llevar la adaptación a Claude web con un archivo único (`adaptacion-maestro-AAAA-MM-DD.md`), en la rama `prueba-skills`. No se fusionó.
- 4-7-2026: las skills se habían perdido al borrar el Codespace. Se decide versionarlas en el repo (`.gitignore`, `.claude/README.md`).
- 9-12-2026: se suben las tres.
- 9-12-2026 (serie «Autocompasión»): primeras normas de José Javier convertidas en reglas (precedentes 20 a 26: procesos nombrados en el cuerpo con la fuente «psicología contextual», terapias y autores solo en la nota final, cada concepto explicado una vez, nota final solo al final de la serie). El bucle de mejora se amplía a las decisiones sobre propuestas, a las normas y a la sección «Aprendizajes» de migración y traducción. La adaptación sale del maestro del 31-5-2026 y de sus tres referencias; la migración y la traducción se rehacen a partir de los prompts v4 y v2, puestos al día (modo oscuro en `tema.js`, archivos comunes, imagen al compartir, sitemap, canónica y hreflang, artículos nuevos y series, PR en español).
