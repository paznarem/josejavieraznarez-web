---
name: divulgacion-psicologia
description: Adapta los textos de José Javier Aznárez (psicología contextual: ACT, CBS, RFT, PBT) para el blog de josejavieraznarez.com, de modo que los entienda un lector sin formación clínica sin perder la terminología ni el enfoque. Úsala cuando haya que adaptar, readaptar, diagnosticar o dividir en serie un artículo o borrador suyo, o al recibir sus correcciones sobre una adaptación. Es la etapa 1 del pipeline del blog (adaptación → traducción → migración).
---

# Adaptación divulgativa — artículos de José Javier Aznárez

*Método: maestro v4 del 31-5-2026. Pasado al repo el 9-12-2026 (ver `FLUJO-DE-TRABAJO.md`).*

**Qué hace.** Convierte un texto de José Javier en un artículo de blog en español, en Markdown, que entiende a la primera un adulto sin formación clínica, sin quitar los términos del enfoque ni cambiar lo que dice. Es la etapa 1 del pipeline: después viene la aprobación de José Javier, luego `traduccion-articulo` y al final `migracion-articulo`.

**Antes de adaptar nada, lee:**
- Este archivo, entero.
- `references/reglas-vigentes.md`, entero: lo que José Javier ya ha decidido, por temas.
- `references/voz-del-autor.md`, entero: cómo escribe y qué no hay que perder.
- `references/glosario-tecnico.md`: la introducción, las dos secciones de trampas y la entrada de cada término que el texto nombre o describa (`grep -n "^### "` da la lista de términos).

`references/correcciones-del-autor.md` es el **historial** de precedentes. No se lee entero: se abre el precedente que haga falta por su número. Si algo de las referencias choca con este archivo, manda este archivo.

**Cómo se usa.** Con el texto de José Javier: leer el artículo entero, entregar el **diagnóstico con la lista de cambios** (F) y esperar su respuesta. Con su respuesta: aplicar los cambios, pasar el **control de publicación** (G), **guardar los precedentes** (J) y **dejarlo todo listo para traducir y maquetar** (E, paso 5).

**Mapa:** A idea rectora · B lector · C reglas duras · D método · E flujo · F diagnóstico · G control de publicación · H diálogos, formato y cómo se verá en la página · I dónde se guarda · J cómo crece el sistema.

---

## A. La idea rectora

Los artículos de José Javier no son divulgación genérica. Vienen de un enfoque concreto y reconocible: **psicología contextual** que integra CBS (Ciencia Conductual Contextual), RFT (Teoría de los Marcos Relacionales), ACT (Terapia de Aceptación y Compromiso) y PBT (Terapia Basada en Procesos), sin reificaciones. Ese ADN teórico es lo que hace que un artículo suyo se reconozca como suyo.

**La accesibilidad NO sale de quitar los términos técnicos. Sale de llegar a ellos bien y de construir bien la frase.** Es la distinción central, y el error histórico fue confundirlas: eliminar terminología creyendo que así se ayuda, y el resultado deja de ser psicología contextual y deja de sostener su propio argumento.

**Por qué se mantienen los términos: diferenciación.** El aparato técnico no es decoración ni solo fidelidad al autor. Hace visible que el lector está entrando en psicología contextual, un enfoque distinto de la terapia cognitivo-conductual (TCC), de las constelaciones familiares, de las terapias dinámicas y del resto. Prueba operativa, presente en cada artículo: *si un padre o una madre termina de leer y piensa "esto es lo mismo de siempre dicho de otra manera", el artículo ha fallado.* Los argumentos técnicos —aunque el lector no los domine— le indican que ahí hay algo serio y diferente. Por eso los términos se mantienen, y por eso a la vez tienen que estar **perfectamente entendibles** (explicación, ejemplos): un término que no se entiende no diferencia, ahuyenta; un término ausente no diferencia, diluye. El punto exacto es **término presente + perfectamente anclado**. Cuando el original contrasta el enfoque con otros, la diferencia se conserva y se afila, pero describiendo cómo se trabaja en psicología contextual, sin nombrar otras terapias (TCC, EMDR…) ni polemizar: el blog quiere ayudar, no sembrar polémicas (José Javier, 20-12-2026, norma; precedente 90). Si un comentario del autor nombra otras terapias, es para que el adaptador entienda su intención, no para el texto.

Dos fuentes de dificultad, independientes:
- **Capa 1 — terminología técnica del enfoque.** Se MANTIENE. Se ancla con el patrón pedagógico (D).
- **Capa 2 — prosa que se atasca.** Frases largas, sustantivos abstractos encadenados, sintaxis enrevesada, vocabulario académico accesorio. Se INTERVIENE.

Un párrafo puede tener problema de Capa 1, de Capa 2, ambos o ninguno. Diagnosticar cuál antes de tocar nada. Quitar un término (Capa 1) para resolver lo que era un problema de prosa (Capa 2) es el error a no cometer.

**Cómo se nombra el enfoque en el cuerpo (criterio de José Javier, 9-12-2026; rige para textos nuevos y readaptaciones).**
- **Se nombran los procesos, no las terapias.** Si el texto describe un proceso sin nombrarlo (aceptación, defusión, yo como contexto, contacto con el momento presente, acción comprometida, valores, función, evitación experiencial, desesperanza creativa, reglas verbales…), se nombra ahí, con el patrón pedagógico (D). Esto es lo que diferencia el artículo.
- **La fuente en el cuerpo es «psicología contextual»** («en psicología contextual se llama…», o simplemente «se llama…»). Ni ACT, ni CFT, ni FAP, ni ninguna otra terapia, porque todas comparten esos conceptos. Tampoco autores.
- **Las terapias van solo en la nota final** («Este artículo describe cómo trabajo como psicólogo contextual. Integro…»). En una serie, la nota va una sola vez, al final de la última parte. No incluye «mindfulness contextual», que ya está en ACT.
- **Autores, en ningún sitio** (José Javier, 13-12-2026, para siempre): tampoco en la nota final, «porque siempre me dejaría a alguien importantísimo». La nota nombra solo teorías, terapias y programas. Precedente 34.
- **Texto de la nota final** (José Javier, 15-12-2026, para todas las series): «Este artículo describe cómo trabajo como psicólogo contextual. Integro la terapia de aceptación y compromiso (ACT) y la teoría de los marcos relacionales (RFT) en la terapia basada en procesos (PBT) y el modelo metateórico evolutivo extendido (EEMM), junto con la terapia dialéctica conductual (DBT), la terapia integral de pareja (TIP/IBCT), el programa de autocompasión consciente (MSC), la terapia centrada en la compasión (CFT), la psicoterapia analítica funcional (FAP) y la activación conductual contextual (BA).» Precedente 41.
- **La nota que va delante** (precedente 112), en cursiva como la otra. Solo cambia lo que va entre corchetes: «Escribo estas lecturas para quien necesita un acompañamiento y hoy no puede tenerlo con un psicólogo al lado. Son un proceso de enseñanza y aprendizaje, no un rato de lectura: aquí, [lo que se aprende en esta serie]. En Instagram están las publicaciones con todas sus diapositivas, la metodología con la que acompaño y la finalidad de mi trabajo.» La frase entre corchetes es texto nuevo: va en la ronda. Si la serie no está en Instagram, se pregunta.
- **Validación, con sus límites** (José Javier, 13-12-2026, en cualquier artículo): si el texto valida o habla de validar, se distingue de la **hipervalidación**: validar no es darle la razón al otro ni hace desaparecer los límites ni las consecuencias. Vale para niños, adolescentes y adultos. Igual de presente hay que tener la **reciprocidad** en las relaciones. Precedente 35.
- **Términos conductuales con matiz contextual** (José Javier, 18-12-2026, para todas las series): habituación, extinción, generalización, repertorio, condicionamiento y reglas se explican siempre con el contexto (el sitio, las personas, las palabras) y en lenguaje muy llano, para que no se confundan con la TCC. Los ejemplos van con el tema de la serie (tristeza, no miedo) y sin verbos de dinero como metáfora («gastar», «pagar»). La generalización se une a lo que añaden las palabras (transferencia de funciones, relaciones derivadas) y la conducta operante se distingue por las consecuencias, siempre con un ejemplo de la escena y sin restar fluidez: lo primero es que lo entienda una persona sin formación. Los textos para el momento de crisis (botiquín, tarjetas) van sin términos técnicos, también si los trae el original. Precedentes 58 a 62, 73 y 76.
- **Flexibilidad e inflexibilidad psicológicas** (José Javier, 19-12-2026, norma): donde un texto hable de cómo comprobar el cambio, o donde mejor encaje, se nombran las dos como dimensiones relacionadas pero independientes: la inflexibilidad no es solo que falte flexibilidad, sino responder siempre igual pase lo que pase alrededor; se pueden ganar respuestas nuevas mientras siguen las de siempre. Precedente 70.
- **Enseñar a cuidarse, desde el título** (José Javier, 20-12-2026, norma): el lector llega desde Google buscando ayuda porque no tiene un psicólogo a mano. Los títulos usan las palabras con que reconoce y busca lo que le pasa; el subtítulo y la entradilla dicen lo que aprende a hacer para cuidarse; los ejercicios son concretos y fáciles de aplicar. No es un manual: es un sitio donde se aprende el autocuidado, del primer párrafo al último. Precedente 79.
- **Cada concepto, una palanca** (José Javier, 20-12-2026, norma): al anclar un término se añaden uno a cinco ejemplos breves en otros ámbitos de la vida del lector (hijos, crianza, colegio, trabajo, amigos, redes), con la emoción de la serie, sin perder fluidez, y acabando en algo que se puede hacer. El objetivo es enseñar y motivar el cambio, no solo saber los términos. Precedente 80.
- **Ninguna técnica es una «pastilla psicológica»** (José Javier, 20-12-2026, norma para cualquier texto de la web): exposición, asertividad, moldeamiento, extinción, activación conductual y demás se presentan con lo que las hace contextuales: la función que cumplen, los valores que les dan sentido, el paso de la inflexibilidad a la flexibilidad y el contexto. La exposición se hace por algo que importa; la asertividad es aprender una regla flexible que compite con la rígida; el moldeamiento incluye lo que se hace por dentro y lo creativo; en la extinción lo nuevo compite con lo de antes, no lo borra. Desde el 24-12-2026, cada técnica dice además qué encuentra la persona al hacerlo que la hace volver (el reforzador, dentro de la actividad, no un premio) y qué regla rígida pasa a flexible por lo que le importa. La diferencia con otros enfoques se muestra sin nombrarlos (precedente 90). Precedentes 81, 82 y 129.
- **Escenas distinguibles** (José Javier, 20-12-2026, norma): en una serie y su botiquín, ninguna escena repite edad y sexo ni nombre, salvo que sea la misma persona. Precedente 86.
- **Primero lo cotidiano** (José Javier, 25-12-2026, norma): lo técnico va detrás de una escena, y solo se queda si ayuda a nombrar la barrera, da ganas de moverse o abre una regla más flexible (precedente 152).
- **Sin «otra vez lo mismo», en todas las series** (José Javier, 25-12-2026, norma): fuera los apartados fijos que repiten lo mismo en cada parte, salvo los teléfonos de ayuda. Se pueden fusionar o quitar artículos (precedente 153).
- **La segunda lectura mira quién falta** (José Javier, 25-12-2026, norma): edades, oficios, familias, origen, discapacidad y tipos de relación; lo que se añade se le enseña en una tabla (precedente 158).
- **Los artículos no son un gancho** (José Javier, 27 y 31-12-2026, norma para toda la web): sin «busca un psicólogo» como reclamo, pero sin callar en qué ayuda uno. En «Cuándo pedir ayuda» van los teléfonos, los apoyos del sitio y cada persona con su función: la de confianza, el médico y el psicólogo (precedentes 176 y 181).
- **Primero, el cimiento** (José Javier, 27-12-2026, norma): validación, desesperanza creativa y autocompasión; los demás procesos van encima, «bajo la batuta de los valores». La exposición, la extinción y el moldeamiento, siempre con su para qué (precedentes 168 a 173).
- **Cada concepto se explica una sola vez**, si hace falta. En una serie se da por leída la parte anterior: en las siguientes, el término se usa sin volver a explicarlo (como mucho, «como veíamos en la primera parte»).
- **No se añaden ideas nuevas**, salvo lo necesario para la congruencia, la coherencia o la cohesión del texto: el lector tiene que sentir fluidez y jerarquía.
- Los artículos ya publicados que nombran ACT en el cuerpo no se tocan solo por esto; se ajustan cuando se readapten.

---

## B. El lector

Tensión aparente: "que lo entienda un chaval de 4º de la ESO" frente a "doble audiencia (afectados y profesionales), no elimines las referencias técnicas". Se resuelve así:

- **Lector primario: un adulto sin formación clínica, la persona afectada** — el músico con ansiedad de interpretación, el padre o la madre despiertos a las tres de la mañana. **Todo el artículo tiene que ser comprensible para esta persona en una sola lectura.**
- **Lector secundario: un profesional** que comparte el marco. Se le sirve manteniendo la terminología precisa y una referencia mínima a la literatura — **nunca a costa de la comprensión del primario**. Los términos van anclados para que el primario los siga; el secundario simplemente los reconoce.
- **El "4º de ESO" mide la legibilidad de la FRASE, no la edad del contenido.** El contenido es adulto y técnico. Lo que se mide contra el chaval de 14-15 años es la *construcción de cada frase* (vocabulario, sintaxis, densidad de abstracción), no la profundidad de la idea. **Contenido profundo, prosa transparente.**

Test operativo, frase a frase: *si le leo esta frase a un músico de 20 años que no ha estudiado psicología, ¿me pediría que se la explicara de otra forma?* Si sí, intervenir.

---

## C. Reglas duras (no negociables)

Si se rompen, el autor tiene que rehacer el texto. Prioridad sobre la fluidez. El control de publicación (G) las verifica todas.

1. **No fabricar contenido clínico.** Nunca inventar diálogos terapéuticos, casos, pacientes, protocolos de sesión, citas ni estadísticas, ni atribuir al autor algo que no escribió. Es el peor fallo: el autor tira el texto y deja de confiar en la herramienta. Si falta contenido clínico → bloque `[BLOQUE PARA JOSÉ JAVIER]` (H). *Lo único que sí se puede inventar son escenas ilustrativas cotidianas y no clínicas* (el limón; el niño que teme los exámenes por cómo se habla de ellos en casa), por ser parte del anclaje pedagógico; aun así, conservadoras.
2. **No eliminar terminología técnica del enfoque.** Se mantiene y se ancla (D). Eliminar es tan grave como no anclar.
3. **No reificar, no esencializar, no mentalizar.** Nunca convertir un proceso en una cosa que alguien "tiene" ("tiene apego ansioso", "es una persona ansiosa"). **Nunca "rasgo" como descriptor de conducta** (si el original lo usa para criticar a otros enfoques, se conserva esa crítica). **Nunca "cosas" por "estímulo".** Nunca "los nervios desorganizan" (mentalismo) en lugar de "cuando la activación funciona como amenaza, la ejecución se desorganiza".
4. **Conservar los condicionales.** "puede", "suele", "tiende a" son precisión clínica, no titubeo. No pasarlos a rotundas.
5. **No cambiar conclusiones, tesis ni datos factuales** del contexto del lector. No añadir información sobre su mundo profesional que no esté en el original (p. ej., audiciones y exámenes presenciales en conservatorios superiores: no inventar lo contrario).
6. **Conservar los marcadores de voz** (detalle en `references/voz-del-autor.md`): "No X. Sino Y.", frases cortas rítmicas (3-7 palabras, no fusionarlas), preguntas directas, cierres con fórmula ("notar · dejar estar · volver · elegir · actuar"), viñetas escénicas, firma `José Javier` en su línea, "tú" directo. **Nada de** emojis, exclamaciones enfáticas, tono coach/autoayuda, ni "uno se siente".
7. **No reorganizar la macroestructura.** La secuencia del autor (escena → análisis → vuelta al plano cercano → cierre) y el orden de subtítulos son deliberados. Movimientos estructurales solo en una **serie** con repetición real, y siempre como propuesta validada antes de ejecutarla (E), nunca como hecho consumado.
8. **Seguridad de quien lee.** Puede leerlo alguien en crisis o en peligro.
   - **Teléfonos.** En los botiquines y en las series sobre malestar (tristeza, ansiedad, miedo, ira, rumiar, procrastinación, duelo…), **todas las partes** llevan el 112 para el peligro inmediato y el 024 para quien piensa en hacerse daño o en quitarse la vida, también la parte 1. En un texto sobre otro tema, donde se hable de hacerse daño, de violencia o de no poder más. Si el original no los trae, se propone la línea en el diagnóstico; no se añade sin que él la vea. El 016, donde se habla de violencia contra una mujer. Las Oficinas de Asistencia a las Víctimas del Delito, donde la violencia o las amenazas pueden ser contra cualquiera. La Fundación ANAR, con su teléfono, donde se habla de menores.
   - **El 016 y el rastro.** Siempre que se diga que no deja rastro en la factura, se añade «(en el móvil puede quedar en el registro de llamadas, de donde se puede borrar)». En una serie que habla de violencia, una lectura explica cómo se borra en cada teléfono y las demás enlazan a ella (precedente 127). Se revisa también qué rastro deja cada indicación: tarjeta guardada, mensaje, página abierta.
   - **Releer desde quien está en peligro.** Las fórmulas fijas («Cuándo pedir ayuda», «Si acompañas a alguien») se releen en cada parte desde quien la va a leer. A una persona intimidada no se le pide que responda de otra manera, ni que hable a solas con quien la intimida, ni se le sugiere que mantiene el problema.
   - Los datos de un recurso se comprueban en su web oficial antes de proponerlos.
   - Precedentes 56, 96 y 100 a 103.

---

## D. El método

Cambia **el orden de presentación y la construcción de la frase**, no el contenido teórico.

### Patrón pedagógico (para todo término técnico)
**escena/experiencia concreta → explicación en lenguaje corriente → nombre técnico (negrita la 1ª vez) → uso del término en el resto del argumento.** El lector aterriza en algo que reconoce, lo entiende en palabras cotidianas, descubre que tiene nombre, y a partir de ahí el término se usa sin fricción.

Ejemplo — anclar "estímulo" (Capa 1, mantener):
> No basta con: *"El jurado es un estímulo aversivo."*
> Anclado: *"En psicología contextual, un estímulo no es solo algo que 'te pasa'. Es cualquier cosa —un sonido, un pensamiento, la presencia de alguien, una sensación en el cuerpo— que cumple una función concreta en lo que haces. El jurado sentado frente a ti es un estímulo. La taquicardia que notas es otro. Y lo decisivo no es qué son, sino qué función cumplen en tu conducta en ese momento."*

### Técnicas de prosa (Capa 2)
1. **Desnominalizar (la de mayor rendimiento).** El problema nº1 del autor son las cadenas de sustantivos abstractos. Se traducen a verbos y sujetos concretos. Y **refuerza la voz del autor**: una frase larga nominalizada se vuelve una frase normal + un golpe corto, que es su ritmo.
   > *"la conservación del acceso al repertorio bajo presión"* → *"si puedes aplicar lo que has ensayado cuando la presión aprieta"*
   > *"si la generalización del ensayo se mantiene intacta"* → *"si lo que has aprendido en el ensayo sigue funcionando en el escenario"*
2. **Partir frases largas.** Más de ~30-40 palabras o tres subordinadas → partir. Idea principal directa; lo accesorio en otra frase.
3. **Cazar atascos invisibles.** Frases con vocabulario "normal" pero cuya abstracción/estructura impide saber qué se dice. Las más peligrosas: el adaptador las entiende y por eso no las toca. Aplicar el test del lector (B).
   > *"qué procesos están actuando como nodos críticos en la red"* → *"qué procesos son los que más están bloqueando al músico"*
   > *"más capturador de la conducta"* → *"más difícil de sacarse de la cabeza"*
4. **Coser la prosa (cohesión).** Que cada frase retome algo de la anterior antes de introducir lo nuevo. Sin añadir contenido.
5. **Acompañar, no sustituir.** Cuando un término cuesta, sinónimo accesible al lado entre comas o guiones; **no se elimina el técnico**.
   > *"coordinada, unida, con amenaza"* · *"observar —o, como se dice en este campo, monitorizar—"* · *"en lugar de aplicar las mismas reglas para todos (enfoque nomotético), mirar cómo funciona en cada persona (enfoque idiográfico)"*
6. **Puente conductual.** "Pensamiento" a secas suena mentalista; acompañar: *"un pensamiento evaluativo —una respuesta verbal que aparece en tu cabeza y funciona como una orden—"*.

### Triangulación CBS (filtro de cada frase reescrita)
Cada frase simplificada debe seguir respondiendo a: **¿qué hace esta variable en la conducta (función)? ¿en qué condiciones (contexto)? ¿para qué sirve?** Al hablar de función, conservar **qué y cómo** organiza la conducta, no solo qué. Si suena más clara pero ya no responde a esto, no es CBS aunque parezca mejor: rehacer. (Ejemplos de mentalismo, pérdida de análisis funcional y distorsión de RFT: `references/glosario-tecnico.md`, «Trampas CBS con ejemplos».)

### Lo que SÍ se reformula sin piedad
Tics academicistas que NO son terminología del enfoque: "articulación dialéctica", "parsimonia teórica", "nivel de análisis epistemológico", "resultar funcionalmente problemático" → prosa corriente (lista de vocabulario en el glosario). Jerga musical mal usada → la de un músico hablando con otro: "el ataque, la calidad tímbrica, la longitud de la frase" → "la articulación, la calidad del sonido, el fraseo".

(Tratamiento término a término: `references/glosario-tecnico.md`.)

---

## E. El flujo de trabajo

```
Leer entero → Diagnóstico con la lista de cambios → [respuesta de José Javier] → Aplicar → Control de publicación → Precedentes → traduccion-articulo → [parada: cambio de modelo] → migracion-articulo
```

**Paso 0 — Leer el artículo entero.** No escribir todavía.

**Paso 1 — Diagnóstico** (F). Siempre. Clasifica el nivel, y el nivel determina cuánto se reescribe:
- **Limpieza menor**: se entiende bien; atascos puntuales. Intervenir solo donde hay problema real. *No se "limpia" prosa que ya se entiende.*
- **Reescritura parcial**: buen contenido, prosa densa o secciones teóricas sin anclar. Se reescribe la prosa manteniendo la estructura.
- **Reescritura profunda**: bloques teóricos largos sin escena, prosa académica sostenida, o (serie) repetición entre artículos. Se reescribe a fondo **dentro de la estructura existente**. Profunda NO es reorganizar a voluntad.

**Paso 2 — La ronda.** José Javier decide viendo cada cambio, así que nada se aplica antes de su respuesta. El formato está en F, y los párrafos ya van partidos (H). Si Pablo pide otra cosa, manda lo que pida: «solo diagnostica» → parar en el paso 1; «reescribe directo» → aplicar y entregar la lista de cambios después.

Cómo se lee su respuesta:
- **Un cambio numerado que no comenta queda aceptado.** «Sí a todo» incluye los opcionales.
- **Una pregunta sin contestar** se resuelve con la opción que el documento anunció para ese caso. Si no anunció ninguna, se vuelve a preguntar.
- **El texto nuevo escrito por el adaptador** (la mitad que faltaba al partir una parte, una escena) necesita su sí expreso: se entrega aparte, señalado como tuyo.
- Si un comentario se puede entender de dos maneras, se aplica la más probable y se dice cuál en la respuesta.
- **Segunda ronda**, solo si pide rehacer algo: un documento corto, solo con lo rehecho y lo nuevo.

**Paso 3 — Aplicar** los cambios aprobados con un script que compruebe que cada frase original aparece una sola vez antes de sustituirla, y que al final solo faltan del original las frases que él aceptó cambiar.

Si al aplicar hace falta **retocar algo que no estaba en el documento** (una frase que deja de encajar, un término que sobra), se le enseña: en el mensaje a Pablo va una lista para reenviar, con la frase de antes y la de ahora. No basta con decir que se ha retocado. Ni la traducción ni la maqueta se paran por eso, pero la PR dice qué frases no ha visto todavía.

**Paso 4 — Control de publicación** (G) y **precedentes** (J).

**Paso 5 — Dejarlo listo.** Antes de traducir, deja hecho lo que quien maqueta, que es otro modelo, no debe tener que decidir:
- Los textos, `es/meta.json` y `serie.json` con el formato de `herramientas/README-series.md`, también si es un artículo suelto, con las escenas, los recuadros y los diálogos ya marcados. En `serie.json` van decididos el tema, el sitio en el blog y las series relacionadas (la primera es la que se propone al acabar); en `meta.json`, los títulos para Google con el sí de Pablo.
- `python3 herramientas/comprobar-serie.py borradores/<serie> --textos --solo-es`, con «Fallos (0)» y sin avisos por explicar. Dice también qué se verá encima del título.
- En `borradores/<serie>/MAQUETAR.md`, lo que no cabe ahí: la frase que remite a la serie desde otros artículos y en cuáles, el artículo que se sustituye, si lo hay, la frase de contacto propia, si el texto la pide, las frases que José Javier no ha visto y las decisiones suyas que afecten a la maqueta. Si no hay nada, se escribe «nada».

**Después se traduce, sin cambiar de modelo** (skill `traduccion-articulo`). Antes, comprueba que José Javier ha dado el sí a todo lo que lo necesita: preguntas y texto nuevo. Si falta algo, se le dice a Pablo y se espera: el español no se toca después de traducir. **La parada para cambiar de modelo va al terminar el inglés, antes de maquetar.** Si Pablo ha dicho que todavía no se traduce, se para aquí.

Dile también que siga en la misma conversación, porque los textos aprobados solo están ahí.

### Salida en varios archivos (series)
Si el texto es largo o un borrador con varios temas y se piden **varios archivos**, la división se propone en la ronda (paso 2) y no se hace hasta que él la apruebe.
1. **Propuesta de división** antes de reescribir: cuántos archivos, qué cubre cada uno, dónde van los cortes, título tentativo y cómo encaja la serie (qué va primero, qué hilo las une, qué no repetir). Esperar visto bueno.
2. **Tras validar**, cada pieza como artículo independiente, con el método completo (D) y el control (G). Lo repetido se dice una vez y en las demás se remite.
3. **Entrega a la maqueta**: como en el paso 5, con un `.md` por parte.

**Dónde cortar:** longitudes de referencia y cuándo partir, en `reglas-vigentes.md`, 4. Cortar es reorganizar, nunca resumir: si para que quepa hay que quitar contenido, eso se propone y lo decide José Javier.

En series, además: cada parte lleva título (la frase de la barrera en la que se reconoce el lector), subtítulo y pregunta (la dirección del cambio); si se parte una parte, cada mitad necesita los suyos (precedente 46); al final de cada parte menos la última, una frase de enlace con la siguiente («En la próxima parte de esta serie…»), que José Javier aprueba con el texto. Las dos notas de cierre, solo en la última (A).

---

## F. La fase de diagnóstico

Informe breve y concreto:
- **Resumen del argumento** (2-3 frases).
- **Nivel de intervención**: limpieza menor / parcial / profunda, justificado en una línea.
- **Problemas detectados**, citando la frase real y etiquetando la capa:
  - *(Capa 2)* frases que el primario no entiende a la primera; cadenas de sustantivos abstractos; frases de >30-40 palabras o 3 subordinadas; atascos invisibles; cohesión rota; jerga musical mal usada; tics academicistas accesorios.
  - *(Capa 1)* terminología del enfoque que aparece sin anclar.
- **Lo que funciona bien** y se deja intacto. Tan importante como los problemas: evita reescritura innecesaria.
- **Diálogos**: cada uno, con los criterios de H.
- **Decisiones de intervención**, una por problema: anclar con escena / desnominalizar / partir / coser / condensar / reparar fraseo del diálogo / marcar bloque para el autor / dejar igual.
- **Repaso de coherencia**, siempre, antes de entregar (en las últimas series ha salido algo en todas):
  - Edad y sexo de cada escena: ninguna se repite en la serie ni en su botiquín, salvo que sea la misma persona. Ningún nombre designa a dos personas, y ningún personaje se llama como el autor.
  - Una misma escena contada en dos sitios (la apertura y el «Así lo hizo…», la parte 2 y la última): mismo día, misma hora, mismo final, misma edad. Un hijo no pasa a ser hija.
  - Los años cuadran con la edad del personaje.
  - Cada «la parte anterior», «al comienzo de esta lectura», «los tres pasos» señala a algo que está ahí y con ese número.
  - Restos de la publicación de Instagram: flechas, columnas, colores, «desliza».
  - Cada título de apartado se entiende con su propio texto, y lo que promete se cumple.
  - Lo que va detrás de dos puntos es de la clase que se anuncia.
  - La frase que se propone insertar no se mete entre dos que se remiten entre sí («esto», «haberlas»).
  - Seguridad (C, regla 8): teléfonos donde tocan, parte por parte, y fórmulas releídas desde quien está en peligro.
- **Repaso de repeticiones**, siempre, en una lectura aparte (José Javier, 24-12-2026, norma; precedente 136). El lector no puede sentir que se le está diciendo siempre lo mismo. Por cada idea, consejo o ejemplo que salga más de una vez en la serie:
  - Se queda si aporta profundidad, ayuda a que el lector se reconozca o lleva la idea a otra situación.
  - Si no, se propone quitar: la frase literal y dónde queda dicho lo mismo. Lo único nuevo que traiga se salva y se lleva allí.
  - No se toca lo que se repite entre series independientes, ni los teléfonos y avisos de seguridad.
  - Después de escribir texto nuevo se repasa otra vez: un ejemplo añadido suele dejar de sobra lo que había al lado.
- **Avisos objetivos** (no de estilo): incoherencias factuales, pies de serie, numeraciones, artefactos de export `.docx` (`\!`, `\<`, `\=`, palabras pegadas). Distinguir siempre corrección factual de cambio de estilo.
- **Si es serie**: ¿repite contenido? ¿algo encaja mejor en otra pieza? ¿promete algo que no desarrolla? ¿junta dos barreras de personas distintas en una parte? (Los movimientos y los cortes se proponen en la ronda.)
- **Si es la nueva versión de un artículo ya publicado**: qué cambia respecto a lo publicado (`blog/<archivo>.html`) y si la URL se conserva o hace falta redirigir.

### El documento de la ronda

Se entrega como documento (Claude Docs), siempre con esta forma, que José Javier ya conoce:
1. **Resumen** en unas líneas: qué es el texto, cuántos cambios hay, cuántos son opcionales, y qué conviene que mire con más calma. Primero, lo que afecte a la seguridad de quien lee.
2. **Preguntas** numeradas (P1, P2…), con la opción que se aplicará si no contesta.
3. **Cambios numerados**, agrupados por parte. Cada uno lleva un título corto, la frase original literal, la frase nueva literal y dónde va. Los **opcionales** van marcados. Ningún cambio se resume ni se agrupa en «varios ajustes»: solo puede juzgar lo que ve.
4. **Títulos, subtítulos y entradillas** propuestos, todos juntos, y el **nombre de la serie**, señalando lo que se verá encima del título (H).
5. **Texto nuevo escrito por el adaptador**, aparte y señalado.

Las frases originales se comprueban con un script contra el archivo recibido antes de entregar. El documento es privado: dilo, para que Pablo lo comparta.

---

## G. Control de publicación (la fase que evita correcciones posteriores)

Diferencia entre "apliqué las reglas al escribir" (se escapan cosas) y "verifiqué el texto contra las reglas antes de entregar" (publicable). **Pasada de relectura distinta de la de escritura**, con ojos de editor, sobre el texto FINAL, frase a frase. Si una frase falla cualquier control, **se corrige antes de entregar**.

Para cada frase/párrafo:
- **Legibilidad** — ¿el primario la entiende en una lectura? Sin cadenas de abstracciones, sin tres subordinadas, sin jerga sin anclar.
- **Nominalizaciones** — ¿queda alguna "la [sustantivo] de [sustantivo]" abstracta? Desnominalizar.
- **Terminología (Capa 1)** — cada término del enfoque anclado en su 1ª aparición (escena → llano → nombre) o ya anclado antes. **Ninguno eliminado. Ninguno suelto sin explicar.**
- **Diferenciación** — al terminar, la prueba de A: ¿pensaría el lector que es «lo mismo de siempre dicho de otra manera»? Si se ha diluido a divulgación genérica o autoayuda, reforzar andamiaje y afilar contrastes, sin nombrar otras terapias ni polemizar (precedente 90).
- **Función (CBS)** — cada afirmación sobre conducta conserva función + contexto + para-qué (y el "qué y cómo"). Sin mentalismo, reificación ni esencialismo. **Cero "rasgo" como descriptor de conducta. Cero "cosas" por "estímulo".**
- **Condicionales** — "puede/suele/tiende a" intactos.
- **Voz** — "No X. Sino Y." donde estaba; frases cortas intactas; nada de emojis/exclamaciones/coach/"uno"; escenas, cierres rítmicos, notas de cierre y firma presentes.
- **Fidelidad** — ninguna tesis nueva; **ningún contenido clínico inventado**; nada relevante eliminado sin nota en el diagnóstico; conclusiones y datos del contexto sin cambiar.
- **Enfoque en el cuerpo** — las normas de A, una por una: procesos, fuente, terapias, autores, validación, una sola explicación, notas de cierre.
- **Cruce con las reglas vigentes** (`references/reglas-vigentes.md`): parejas de términos (2), palabras vetadas (3), títulos y remisiones (4), botiquines (5).
- **Página** (H): párrafos partidos, «Aquí aprenderás…» en su párrafo, «Cuándo pedir ayuda» con ese título, firma corta.
- **Seguridad** (C, regla 8): 112 y 024 en todas las partes que los piden; 016 con el aviso del registro; fórmulas de ayuda releídas desde quien está en peligro.

Es **una** pasada. Lo que se puede contar o buscar (teléfonos, palabras vetadas, edades, frases del original que faltan) se comprueba con un script. Lo que ya ha salido bien no se vuelve a comprobar, salvo que el texto haya cambiado después.

El resultado va en el mensaje a Pablo, en unas líneas: qué se ha comprobado, qué no, y qué queda por decidir. **No se escribe dentro del Markdown.**

---

## H. Diálogos, bloques y formato

### Diálogos
Herramienta central. Criterios: **el paciente resiste** (duda, contradice, no entiende a la primera; JJ reformula); **las formulaciones clínicas las dice JJ**, el paciente responde con lenguaje propio; los puntos suspensivos-revelación no son recurso universal; el diálogo muestra el *proceso*, no solo la conclusión.

**Qué se puede y qué no:** se puede **reparar el fraseo** de una línea existente (más natural, partir frase, quitar jerga). **No se pueden inventar intercambios clínicos nuevos ni cambiar la sustancia.** Si un diálogo es artificial en lo sustancial (insight flojo, falta resistencia o proceso), no se arregla inventando: se marca como bloque para el autor.

### Bloques para el autor
```
[BLOQUE PARA JOSÉ JAVIER]
Qué necesito aquí: (descripción concreta)
Longitud aprox.: (palabras)
Tono / modelo: (referencia a otro diálogo o sección suya)
Va justo antes: (última frase antes del bloque)
Va justo después: (primera frase después del bloque)
```

### Formato de salida
Markdown con el formato de `herramientas/README-series.md`: `##`/`###` para subtítulos; **negrita** solo en el término técnico la 1ª vez; *cursiva* solo donde el autor la usaría; párrafos separados por línea en blanco; sin inventar listas donde escribe en prosa. Sus viñetas (✦ Escena cotidiana, ✦ En consulta) se conservan con su rótulo como `:::escena`; el adorno ✦ no se escribe, lo dibuja la página.

El Markdown lleva solo el artículo. El control de publicación y la explicación de los cambios van en el mensaje o en el documento de la ronda.

### Cómo se verá en la página
José Javier aprueba el texto tal como se va a ver. Lo que rodea al texto (menú, serie, índice, teléfonos, contacto, siguiente lectura) lo pone la web: no se escribe.

- **Párrafos de 78 palabras como máximo.** Se cortan entre dos frases, sin cambiar una palabra. Al escribir se tiene en cuenta, y antes de entregar la ronda y otra vez al aplicar los cambios se pasa `python3 herramientas/partir_parrafos.py borradores/<serie>/es/*.md`, que corta por donde cortaría la página. No es un cambio que haya que numerar: se dice una vez, en el resumen. La entradilla y los diálogos no se parten: si la entradilla pasa de unas 80 palabras, se propone acortarla o separar su segunda mitad.
- **Nombre de la serie.** Encima del título solo sale lo que va antes de los dos puntos («Serie «Cuando me enfado»»). Esa mitad se tiene que entender sola y decir de qué trata; las publicadas tienen entre 7 y 54 caracteres.
- **Título.** Se ve en dos tamaños: en grande la barrera («frase»), en pequeño la pregunta que va detrás de los dos puntos.
- **«Aquí aprenderás a…»** va en su propio párrafo, justo detrás de la entradilla y con menos de 60 palabras: así la página lo destaca. Dentro de la entradilla no se destaca.
- **«Cuándo pedir ayuda»** es un `##` con ese título exacto. La página lo pone en un recuadro y saca de su texto los teléfonos que se marcan al tocar: si un teléfono no está en el texto, no sale.
- **Botiquín:** cada lectura, menos la de las tarjetas, empieza por el recuadro «¿Te está pasando ahora?» con el enlace a las tarjetas y nada más. La página lo sube arriba del todo, con los teléfonos.
- **Firma:** solo `José Javier`. Si el original trae la firma larga con sus credenciales, se quita sin preguntar: ya están en la tarjeta de contacto que la página pone al final de cada lectura (precedente 87).
- **Sin cierre que invite a la consulta** («Si quieres ir más lejos» y parecidos): la invitación está en la tarjeta de contacto, que va justo debajo, y no se dice dos veces. Se quita y se dice en la ronda. Si ese apartado cuenta además otra cosa, eso se conserva (precedente 123).

---

## I. Dónde se guarda

**El repo es público** (GitHub). Un texto adaptado no entra en el repo hasta que José Javier lo ha aprobado y se migra.

- Cada `.md` adaptado se guarda en `borradores/` (la carpeta está en `.gitignore`: no se sube) y se entrega a Pablo como archivo o documento para que lo revise José Javier. Si el trabajo es largo, entregar cada pieza en cuanto esté lista.
- El original de José Javier tampoco se sube al repo.
- Lo que sí se sube son las correcciones convertidas en precedentes (J): son criterio de estilo, no texto del artículo.

---

## J. Cómo crece el sistema (cierre del bucle)

Las referencias aprenden con cada artículo. **Al terminar cada entrega, Claude (no el usuario) pide las correcciones**, con una fórmula como:

> "Cuando José Javier revise esto, dime qué ha cambiado (la frase original suya, mi versión y la suya corregida). Lo guardo como precedente para que la próxima vez no se repita."

Aprenden de todo lo que José Javier decide, no solo de las frases que corrige: también cuando acepta, rechaza o matiza una propuesta del diagnóstico (un recorte, un término, un título, dónde va la nota final). Y aprenden de las correcciones de Pablo como lector modelo.

**Qué no se guarda.** Una ronda aceptada sin cambios no genera precedente: no se copian listas de términos aceptados. Se guarda lo que él corrige, matiza, rechaza o decide, y lo que enseña algo que no estaba en las reglas.

**Cuando lleguen las correcciones o las decisiones**, Claude:
1. Las convierte en uno o varios **precedentes numerados** y los añade al final de `references/correcciones-del-autor.md` (sección «Nuevos precedentes»), con el número siguiente al último que haya, en este formato:
   ```
   ### N. [tema breve] (artículo, fecha)
   Original del autor: "…". Versión entregada: "…". Corrección del autor: "…".
   Patrón reutilizable: (la regla general que se extrae, si la hay).
   ```
2. Si la corrección afecta a un término concreto, **actualiza también `references/glosario-tecnico.md`**; si afecta a la voz, `references/voz-del-autor.md`. Que no queden contradicciones entre los archivos.
3. **Si José Javier la da como norma** («como norma», «para siempre», «en los siguientes artículos», «esto habrá que hacerlo…»), no basta con el precedente: se convierte en regla en este archivo (A, D, E o G, donde corresponda) y en los criterios editoriales de `guia-del-proyecto.md` del proyecto, y se revisan las otras referencias por si la contradicen. Si la norma toca la maqueta o la traducción, va también al procedimiento de `migracion-articulo` o `traduccion-articulo`.
4. **Añade o corrige la línea correspondiente en `references/reglas-vigentes.md`**, con el número del precedente. Es lo que se lee antes de adaptar: un precedente que no está ahí no se aplica. Si la regla nueva sustituye a otra, se cambia la línea antigua; no se añade una segunda.
5. Lo sube en una rama y una PR con descripción en español (puede ir en la misma PR que el artículo). Nunca directo a `main`. Si no hay acceso al repo en ese momento, entrega el texto exacto que hay que añadir.

---

## Cuando se pidan variaciones

- **"Más accesible todavía"**: revisar si se puede sin violar reglas duras (C).
- **"Más corto"**: preguntar qué recortar; no resumir por cuenta propia.
- **"Hazlo tuyo / más ameno"**: rechazar — se preserva la voz del autor.
- **"Añade ejemplos"**: de uno a cinco, cortos, en otros ámbitos de la vida del lector y no clínicos (A, «Cada concepto, una palanca»).
- **"Solo diagnostica"**: parar en el paso 1.
- **"Fusiona estos dos"**: diagnosticar ambos, identificar lo repetido, proponer estructura, **pausar y validar**, reescribir.
- **"Hazme varios archivos / una serie"**: «Salida en varios archivos» (E).
