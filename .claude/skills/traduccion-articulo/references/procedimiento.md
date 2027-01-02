# Procedimiento de traducción al inglés — v8 (25-12-2026)

Va entre la adaptación y la migración: se entra con el español aprobado y se sale con los textos ingleses releídos, listos para maquetar. La maqueta, las herramientas, el commit, el sitemap, la comprobación final y la PR están en `migracion-articulo/references/procedimiento.md` y se hacen una vez para los dos idiomas.

**Modelo: Opus · esfuerzo alto, de principio a fin.** Si estás en otro, para y pídelo. Hasta el 24-12-2026 traducía Sonnet y releía Opus, que cambiaba entre el 59 % y el 79 % de las frases: era traducir dos veces. Con Opus desde el principio y lectores nuevos, en «Timidez, introversión y vergüenza» cambió el 18 %.

---

## Paso 0 — Antes de empezar

- **El español está aprobado del todo:** José Javier ha dado el sí a las preguntas y al texto nuevo, y sus cambios están aplicados. Si falta algo, se dice y se espera: el español no se toca después de traducir.
- Estás en la rama de la serie, la de los precedentes, o en una nueva desde `main` actualizado (nombres, en el paso 0 de la migración). Nunca en `main`.
- `translation-glossary.md`: **terminología obligatoria**. Si un término, un rótulo o una frase fija aparece ahí, se usa exactamente esa traducción.
- Modelo del inglés: una lectura ya revisada, `en/blog/timidez-introversion-y-verguenza-17.html`, `en/blog/cuando-me-enfado-3.html` o `en/blog/hay-dolores-que-no-podemos-evitar-19.html`. Qué series están sin revisar, y por tanto no sirven de modelo, lo dice la tabla de `claude/prompt-revision-ingles.md`, en los documentos del proyecto.

## Paso 1 — Escribir los textos

El inglés se escribe en Markdown, en `borradores/<serie>/en/`, para una serie y para un artículo suelto (formato en `herramientas/README-series.md`).
- Primero `en/meta.json`: nombre y descripción de la serie, títulos, títulos para Google (`titulo_google`, máximo 60), subtítulos y metadescripciones (máximo 160 caracteres).
- Después, un `.md` por lectura, con **los mismos bloques, los mismos párrafos y las mismas marcas** que el español, en el mismo orden. Los párrafos no se vuelven a partir ni se juntan. Los enlaces, con la misma dirección que en español: el script pone la ruta.
- El nombre de la serie se entiende solo con lo que va antes de los dos puntos, que es lo que sale encima del título.

**Artículo español ya publicado, sin textos en `borradores/`:** se copia `blog/<archivo>.html` a `en/blog/<archivo>.html` y se traducen ahí el título, el subtítulo, el texto, `<title>`, las descripciones y `og:title`. Los enlaces a páginas sin versión inglesa pasan a `../../blog/<nombre>.html`, con `<!-- TODO: update link when EN version exists -->` detrás. En su entrada de `herramientas/blog/datos.json` se pone el campo `en`. Lo demás lo arregla `lecturas.js`. Los lectores (Paso 4) reciben el texto sacado de la página, no el HTML. Después se sigue en el paso 4 de la migración, no en el 0.

## Paso 2 — Qué se traduce

- El título, el subtítulo y todo el cuerpo: párrafos, `h2`, `h3`, rótulos de los bloques, diálogos, cierre. Las negritas y las cursivas, las mismas. La firma sigue siendo `José Javier`.
- `<title>`: es `titulo_google`, en `en/meta.json`: 60 caracteres como máximo, sin nombre ni sufijo, con las palabras que se buscan en inglés al principio y distinto de los demás. Se escribe a partir de la lectura inglesa, **no** traduciendo el `<title>` español. Lo decide Pablo. Si no hay textos en `borradores/`, se apunta en `herramientas/titulos-google.txt` (ruta `en/blog/…`) y se ejecuta `python3 herramientas/titulos_google.py`.
- **Lo que rodea al texto no se traduce:** menú, tema, serie, minutos, índice, teléfonos, siguiente lectura, contacto, compartir, pie, botones y cookies están en inglés en `herramientas/lecturas.js` y `lectura-cuerpo.js`.
- Dos títulos tienen que ir tal cual, porque de ellos salen el recuadro de los teléfonos y el destacado: «When to ask for help» y «Here you'll learn…», este en su propio párrafo.
- Si la lectura española tiene su propia frase de contacto (`herramientas/blog/contacto.json`, `es`), se traduce ahí mismo, en `en`.
- **Frases cotidianas** en `herramientas/blog/frases-en.json`, entre 10 y 20 por lectura. Se escriben en inglés, como lo diría alguien de allí; no se traducen las españolas.

## Paso 3 — Tono

- Inglés natural, claro y directo; no una traducción palabra por palabra ni frase a frase: cada lectura, como la escribiría en inglés americano un buen divulgador, con el mismo contenido.
- **Se traduce al nivel que se quiere publicar.** No se deja nada «para la relectura».
- Mismo registro clínico-divulgativo y misma voz: frases cortas, «Not X. But Y.», preguntas directas, condicionales («can», «tends to») intactos.
- **Términos técnicos: siempre del glosario.** Si un término no está, usa la traducción estándar de la literatura de CBS/ACT en inglés, apúntalo para el informe y añádelo al glosario (Paso 6).
- Nunca se simplifica la terminología técnica (*psychological flexibility*, *defusion*, *relational frames*…): se mantiene visible donde lo está en español, y las siglas (ACT, RFT, PBT…) solo donde el español las trae.

### Lo que suele fallar

Se lee antes de traducir, y es la lista que se da a los lectores (Paso 4):
- «Para qué te sirve lo que haces» calcado: «what what you do is for» → «what purpose the things you do serve», «what this does for you».
- Subordinadas en el orden del español: «the evening is when the empty house is felt most» → «evenings are when the house feels emptiest».
- «That…» como sujeto: «That it hurts again isn't going backwards» → «Hurting again isn't going backward».
- «Ella» por «la persona»: en inglés es «them», no «her», si no se sabe quién es.
- Infinitivo donde va gerundio: «accepting is to stop fighting» → «accepting means no longer fighting».
- Oficios y trámites sin equivalente («gestoría»): se dice para qué se va, no se traduce el nombre.
- Sin contracciones, el texto suena rígido: «do not», «it is», «you are» → «don't», «it's», «you're». Sin contraer, solo donde haya énfasis («I am responsible for what I do») y en las frases con teléfonos o riesgo. Se ponen leyendo, no con un reemplazo: a ciegas salen «how useless you're» o «added to it's called», y cambian los títulos citados («Some pains we cannot avoid»).
- «Recuperar» y «distinguir» calcados una y otra vez: «recover the words», «distinguish what is left» → «go back to the words», «think of a time when…», «separate», «tell … from …».
- «Lo que falta por hacer»: «pending» casi nunca es natural → «unresolved», «still needs to be dealt with», «hasn't been sorted out».
- Sustantivos abstractos donde el inglés usa un verbo: «the possibility of rehearsing another response depends on…» → «whether we can practice a different response depends on…».
- «Ensayar» una respuesta o una pausa es «practice»; «rehearse», para lo que se repite en la cabeza o de memoria.
- Británico sin querer: «timetable», «queue», «mobile», «programme», «centre», «towards», «have a shower» → «schedule», «line», «phone», «program», «center», «toward», «take a shower».
- Raya a la española (« —así— »): en inglés americano va pegada a las dos palabras, «feel—rage, sadness, nothing—doesn't», y sin coma detrás.
- El término inglés repetido entre paréntesis: «pliance (*pliance*)». El paréntesis del español sobra, porque la palabra ya es inglesa: se quita y la explicación va seguida.
- «Quien…» como sujeto: «whoever insists», «whoever resigns themself» → «people who insist», «a man who resigns himself», «if you never rest».
- Definir con el verbo «ser»: «accepting is stopping arguing» → «accepting means no longer having the same argument».
- «Here we look at… Here you'll learn to…» en la entradilla: sobra el primero. «Here you'll learn…» se queda tal cual, al principio de su propio párrafo: es lo que la página destaca.
- «Una herramienta: …», «Una frase: …» sin verbo → «Here's a tool: …», «Here's a sentence to take with you: …».
- «Reclamar» no es «claim» a secas: «pursue it», «press for an answer», «ask for». «Actuación» no es «action» suelta ni «actuation»: «something you can do».
- «What is missing», «what is there», «what is lost» seguidos: di el sujeto («what you've lost», «what you still need»).
- Palabras que en inglés dicen otra cosa: «the washing» es la colada; «cover» no es un relevo; «a post» no es una plaza.
- «Sentence» por «condena» se lee como «frase», más aún donde se pide escribir frases: «a verdict on the whole person».
- «Respondimos mirando…» en la entradilla: «We answered by looking at…» → «Our answer was to look at…».
- «It», «they», «that» o «her» al empezar un apartado, un punto de una lista o una fila, sin nadie delante a quien referirse: se dice el sujeto («This table…», «A woman…», «Exposure doesn't mean…»). Es lo que más paró a los lectores en la serie de comprobar.
- Frases sin verbo que en español se sostienen: «Aquí, a los hijos que preguntan», «Si lo necesario está hecho.» → «Here we look at children who ask», «This fits when what was needed is done».
- «What you've lived», «what you suffer», «has a doubt», «on the inside» por «en la cabeza» → «what you've lived through», «what you're going through», «a doubt comes up», «in your head».
- «Look» por «comprobar»: «looks less», «look at the gas» → «checks less», «make sure the gas is off».
- «Outside» a secas por «fuera»: se entiende «en la calle» → «someone you trust outside the situation».
- Un aviso de seguridad con «isn't for…» o en pasiva se lee dos veces: «do not use this to…», «talk to whoever prescribes it before you change anything».
- «Aquí no se recomienda…», «se busca protección», «se nota la pregunta»: la pasiva impersonal, una detrás de otra, deja el texto sin nadie. En inglés se dice quién: «you», «we», «someone».
- «Una persona…» al empezar una escena: «A person…» suena a caso clínico → «Someone…» o quien sea («A woman…»), con el mismo sujeto en toda la escena.
- «Tell X from Y» con X larga obliga a leer dos veces («tell privacy that someone wants from…») → «separate X from Y» o dos frases.
- «Lo que…» al principio, una y otra vez: «What was achieved…», «What decides…», «What there is, is…» → quién hace qué («She felt…», «There are two…»). Una de vez en cuando está bien; tres seguidas, no.
- La impersonal con «se» en una lista de pasos («The time is set», «It's written down», «It's agreed beforehand») → «set the time», «write it down», «agree on it beforehand».
- «Dejar» calcado: «leaves information», «leave prepared», «leave in writing» → «gives you information», «have it ready», «put it in writing».
- «Aparecer» y «llegar» para todo: «the fear appears», «the voice doesn't come» → «shows up», «comes up», «won't come out».
- «Concrete» por «concreto» casi siempre es «specific»; «orderly», «disordered story» → «the story comes out jumbled».
- «Está al día», «revisión al día» no es «daily» → «up to date». Conviene mirar el español en cada dato de una escena, aunque la frase inglesa suene bien.
- Británico también en los verbos: «he'd got on», «she's got by» → «gotten on», «gotten by»; «greengrocer», «told off», «weigh up» → «produce store», «scolded», «weigh».
- Los pisos no coinciden: «primer piso» es «second floor».
- Las edades: «A woman of forty-two», «a boy of nineteen» → «A 42-year-old woman», «a 19-year-old man» (a los 18 años ya no es «boy» ni «girl»).
- «It is not measured by…», «It is no promise that…; it is that…», «This is what she did»: calcos que se repiten en cada lectura. Las versiones buenas están en el glosario.
- Dos condiciones seguidas: «If there is violence at home, if you are in Spain…» → «If there is violence at home, in Spain…».
- «Socio» no es «partner» a secas, que se lee como la pareja: «business partner».
- «Tell yourself off», «go under», «put it right with her»: británico → «scold yourself», «fall apart», «make amends».
- Ejemplos sin verbo principal, uno detrás de otro («Una mujer de cuarenta años que no decide…»): «A forty-year-old woman who can't decide…» se queda a medias → «A 40-year-old woman can't decide…».
- «Te ayuda», «te encierra» con un «it» que no se sabe a qué se refiere: «It helps you. It shuts you in» → «This helps you», «"I'll do it myself" shuts you in».
- «Accompany» por «acompañar» casi nunca es natural → «support», «be there», «go with them to the appointment».
- «A real pain that appears in the face of…», «relieves» sin complemento → «shows up when…», «brings relief».
- «Lo hago todo» y «hago de todo» no son lo mismo: la segunda es «I'm trying everything».
- «Solo» con una condición puede acabar diciendo lo contrario: «you go alone only if someone accompanies you» → «you only go if someone comes with you».
- La misma palabra, otra cosa según la escena: «carrera» puede ser salir a correr («a run») o competir («a race»); «gesto», lo que haces («move») o una seña («sign»).
- «Fail» por «fallar» con el cuerpo: «when your legs fail» → «give way»; «your breath fails» → «you can't breathe».
- «Not» delante de lo que no se niega: «what if the problem were not feeling them?» se leía como que el problema es no sentirlos (era el nombre de la serie del estrés) → «what if feeling them weren't the problem?».
- Británico de diario: «switch off», «share out», «go red», «on form», «have a laugh», «at the wheel», «pavement» → «unwind», «divide up», «turn red», «playing your best», «laugh together», «behind the wheel», «sidewalk».
- «Sin ganas de nada» no es «I feel like nothing», que quiere decir «siento que no valgo nada» → «I don't feel like doing anything».
- «What fits you», «the plan that fits you» por «lo que te cabe» se lee como la talla de la ropa → «what you can manage».
- «Informar» y «el segundo dato»: «that also informs you», «that is also a fact» → «that tells you something too».
- «Costar» como si fuera dinero: «what it cost», «going out cost her less» → «how hard it was», «going out was easier».
- Los infinitivos que en español son una propuesta («Ensayar: …», «Suspender: …»), en imperativo: «practice», «pause».
- «En la parte anterior comprendimos…»: «we understood» → «we saw».
- «Vivir» algo: «how did you experience my leaving?», «how he lives it» → «how was it for you when I left?», «what it's like for him».
- «La tarde» que acaba a las once es «evening», no «afternoon». Y si una lectura lo cambia, cámbialo también donde otra lectura la cita.
- «Is what is called X», repetido en cada término («es lo que se llama…») → «is called X».
- El género que el inglés deja en el aire: «Sam's partner reminds Sam…», «his partner» y luego «they» para la misma persona. O el nombre, o un pronombre fijo; «they» solo si se entiende a la primera a quién se refiere.
- «Fail» y «failed» por un fallo concreto: «acknowledging that you failed» suena a fracaso → «acknowledging what you got wrong».
- El título, en una serie, lo citan otras lecturas y el diálogo de la escena: si cambia, se cambia también dentro del texto («It was a team effort», en humildad 2).
- «No se trata de X. Se trata de Y»: «It isn't about erasing… It's about noticing…», repetido en cada ejercicio → «The point isn't to erase… The point is to notice…».
- «So as not to» en cada frase («so as not to seem needy», «so as not to lose it») es correcto, pero suena a manual → «so you won't seem needy», «to avoid comparing yourself».
- «Is what is called X», «we speak of X» → «is called X», «it's called X».
- «Alguien que os compara» se pierde como «someone who compares you»: si son dos, «compares the two of you».
- «Expose yourself», por exponerse al hablar o al presentarse a algo, se lee como desnudarse → «put yourself out there», «put yourself on the line».
- El imperativo en las listas de cosas que observar («Notar lo que haces después») → «Notice what you do next», no «Noticing…».
- Un complemento de tiempo al final de una frase larga se une a lo que no es: «the document for a project she started for pleasure in months» → «who had gone months without opening the document».
- «Uno… el otro», en una pareja: «one insists and the other leaves» → «one of you pushes and the other leaves». Y «él» o «ella» por la pareja de quien lee, que en inglés es «they»; en una escena con nombre, el pronombre de la persona.
- La lista de etiquetas sin verbo («Qué haces: no la disfrutas»), traducida palabra por palabra → una frase con sujeto en cada punto.
- «No es X: es Y», una frase detrás de otra: «It's not a whim: it's…» → alguna sí; las demás, «You aren't being fussy. You…».
- «Cuándo no sirve: si…, si…, si…» necesita verbo: «When it doesn't work: if you use it to…».
- «Sostener», «cuidar» y «hacer sitio» para todo: «sustain the change», «care for the evening» → «keep it up», «protect the evening», «make room for».
- «Desbordarse»: la discusión, «boils over», «gets out of hand»; la persona, «I'm getting overwhelmed».
- «Circuito» (lo que se repite entre dos) es «loop», no «circuit». «Examen», cuando alguien pone a prueba a otro, es «test», no «exam».
- «Reproche» como sustantivo contable pesa: «the reproaches» → «blaming», «what they throw at you», según la frase.
- «Insistir» como «push» a secas, en un texto que habla de violencia, se lee como empujar → la primera vez, «push for an answer».
- En un ejemplo de pareja con dos voces, el español deja sin decir quién habla: en inglés se dice («your partner says…», «and you say…»).
- En una página de servicio, que las sesiones son en español se dice arriba, en el apartado de las sesiones y junto al botón de contacto.
- «Again», «yet» y «anymore» al final de una frase larga se unen a lo que no es: «choose what you do again», «explain what's happening to you yet» → «once again choose what you do», «you don't yet know how to explain…».
- «Sostener» y «dar forma a» sin complemento claro: «my capacity to hold», «which gave shape to…» → «to be there for others», «the inspiration for…».
- En páginas legales y tarifas, un «which» o un «they» que puede ir con dos cosas cambia una condición: se repite el sujeto. Cada condición se coteja con el español aunque el inglés publicado suene bien: en las tarifas faltaba «justificada» y en el aviso legal, parte del derecho de oposición.
- Un inciso entre rayas en casi cada párrafo, como en español, cansa en inglés: se deja la raya donde da énfasis; lo demás, con comas, entre paréntesis o en una frase aparte.
- La ristra de «No X. No Y. Solo Z» sin sujeto («Not getting rid of the activation. Not convincing yourself…») → «You don't get rid of… You don't convince yourself… You just notice».
- «What there is, is learning», «that shift is silent», «the change of criterion»: una abstracción como sujeto → quién hace qué («what you have is something you learned»).
- Una ley que «no se puede desobedecer» es, en inglés, «a law of nature»: las otras sí se desobedecen.
- Británico de casa: «sofa», «heating», «football», «a series» → «couch», «heater», «soccer», «a TV show».
- Preguntas en fila dentro de una frase, con «?,» («did it work?, and in the long run?»): en inglés, cada una es una frase con su mayúscula.
- «You have…» para señalar otra lectura («You have "Fear of competing"») suena a diagnóstico → «There's…», «See…».
- «Nobody must…» no es una prohibición natural → «nobody can ever…».
- Una pregunta entre comillas en mitad de la frase deja «?",»: «The question is no longer "How do I get out of this?", because…» → «…"How do I get out of this?" That question…».
- «Desde» por punto de vista: «from which framework are you reading», «from RFT», «evaluate from what they didn't receive» → «what framework are you using to read», «RFT explains», «evaluate only by what they didn't receive».
- «Llegar a consulta»: «arrive at consultation» → «come to sessions».
- Escenas de una consulta que empiezan con el sustantivo y un relativo sin verbo («A father who cannot watch his son cry without…») → «A father can't see his son cry without…».
- Un reemplazo automático deja restos que el comprobador no ve («pushd»). Después de cualquier reemplazo, se releen esas líneas.
- «Sirve para ver…» al presentar cada herramienta: «It's for seeing…» → «This tool helps you see…».
- La edad de hoy con un hecho de hace años: «Fifteen years ago, a 39-year-old driver…» se lee como que ya los tenía → «a driver who is now 39».
- «Tiene ganancias: …» y «Lo que se puede perder es…», con una ristra de sustantivos o infinitivos: «What you can lose is living a life…» → «There are also things you can lose: you may live…», con sujeto y verbo en cada uno.
- «Lo tuyo no cuenta», «lo mío»: «what matters to me doesn't count» cambia el sentido → «what's mine doesn't count».
- «Reproche», «sin reproche», «reprochar»: «without reproach» suena a otro siglo → «without blame», «without blaming them»; a uno mismo, «self-reproach», «beat yourself up».
- Un ejemplo que cambia de persona al traducir: «los sobrinos crecen» salió «the children grow up», y «un socio», «a partner». Se mira el español en cada parentesco y en cada oficio.
- «No se trata de X, sino de Y»: «It isn't about reason beating emotion» → «The point isn't for reason to beat emotion, but to…».
- «Pregúntale cómo está, a solas»: «ask them how they are when they're alone» dice otra cosa → «wait until you're alone with them, and ask them how they are».
- «Cómo lo viviste», «lo que viví»: «how you lived it» no es inglés → «how you experienced it», «what it was like for you», «what you lived through».
- «¿Qué es equivocarse?»: «what is making a mistake» se lee como «qué está causando un error» → «what counts as a mistake».
- El punto de vista de una lectura («desde quien cría», «desde lo que dolió»): «from the side of the person who raises» → «takes the point of view of someone raising a child», «starts from what hurt».
- «Conviene hacerlo si…», detrás de «puedes pedir ayuda»: «It's a good idea to do so if…» → «It's a good idea if…».
- «Delante de» y «a»: «contaste delante de mis hijos algo» salió «you told my children something». Quién lo dijo, a quién y quién estaba delante se mira en el español.
- Dos palabras españolas seguidas que dan la misma en inglés («maltrato, abuso» → «abuse»): se busca una para cada una, más aún en una frase de seguridad.
- «Que algo traiga alivio no prueba que…», «que alguien siga vivo no hace…»: «That something brings relief doesn't prove…» → «The fact that something brings relief doesn't prove…».
- «Preferir no hacerlo» detrás de una lista: «or choosing not to belong to another plane» se lee como que se elige no pertenecer → «or preferring not to, are on another plane».
- Al cambiar un subtítulo, el índice escrito en la lectura 1 no se actualiza solo: se copia de la página (en «Hay dolores…» se habían quedado atrás 19 de 30).
- Las palabras del oficio de quien lee. La frase es correcta y un músico, un actor o un deportista no la diría: «score» por lo que hay en el atril, «get the position», «go to an audition», «the sound was flatter» (para un músico, desafinado) → «the music», «win the job», «take an audition», «the sound had less life in it». Antes de traducir una serie para un oficio, se fijan sus términos en el glosario; los de los músicos están en «Términos musicales».
- «Más allá de» por «pase lo que pase con»: «beyond changes in the weather» → «whatever the weather». «Caminar conforme a tus valores»: «walk in line with» suena a obedecer → «live in line with».
- «Experimentar cómo…, cómo…, cómo…»: «experience how your leaves change» → «experience your leaves changing», y los demás, con su verbo.
- Lo que no es el texto de la lectura también se traduce y también se lee: la descripción de la serie en `datos.json`, la tarjeta de `contacto.json` y los textos fijos del índice. Se habían quedado en el inglés antiguo («with the attack on board», «sometimes torpedo you», y hasta un «Saltar al contenido» sin traducir).
- «Ese apego», «ese vínculo»: «that kind of attachment» dice que hay tipos de apego, y la norma es que está o no está → «when children have that attachment».
- «Y no era yo»: «it wasn't me» quiere decir «yo no lo hice» → «I didn't feel like myself».
- «Venir sin fuerzas»: «no strength», cerca de un aviso de salud, suena a síntoma → «low on energy», «tired».
- «Estar ya en lo que pasará»: «I'm in what might happen» → «I've jumped ahead to what might happen».
- Un párrafo nuevo metido en una página ya publicada deja sin nombre al «she», «it» o «they» que venía detrás: se relee el párrafo siguiente, en los dos idiomas, y se dice quién es.
- «And» donde el inglés pide «but»: «it works here and not there», «he understood it, and he couldn't do it» → «but». En la serie de competir pararon a los cinco lectores.
- «Oír» una frase que está en la cabeza: «shoot while hearing that you'll be benched» suena a que lo dice el entrenador → «while your mind tells you that…».
- En un texto de deporte, «the sentence plays» se lee como jugar, y «the lead» (el plomo de las piernas), como ir en cabeza → «is still running in your head», «the heaviness». Y «spot» no puede ser a la vez el punto de penalti y el sitio adonde se tira: «target».
- El marcador en contra va detrás del verbo: «at four–five down», «six down» → «down four–five», «down by six».
- «Company» por con quién estás se lee como una empresa → «someone else with you», «who you go with».
- «Make the list» es entrar en la lista, no hacerla → «decide the roster».
- «Needs to» en una regla de protección: «nobody who coaches needs to be alone with a minor» se lee como que es opcional → «no coach should ever…».
- Varias condiciones en un aviso, sin repetir el «if»: «if your chest hurts, you're having trouble breathing, you faint…» → «if…, if…, if… or if…».
- El paso de una lista de urgencia sin verbo: «A small mistake: the next thing», «give them the next thing» → «go on to the next thing», «help them on to the next thing».

`comprobar-serie.py` avisa de las palabras dobles («what what»); el resto solo se ve leyendo.

## Paso 4 — Lectores nuevos

**La relectura no la hace quien ha traducido.** En «Timidez», quien tradujo cambió el 3 % de las frases al releerse; un lector nuevo, con tres de esas lecturas delante, habría cambiado el 24 %. Lo mismo pasó en «No sé qué quiero hacer con mi vida» (4 %), que se publicó con calcos. Y el fallo más serio de «Timidez» lo vio un lector: detrás de un aviso de ictus, «It happens to almost everyone» parecía hablar de los síntomas.

**Cuándo.** Con todas las lecturas traducidas, no una a una. Hace falta en series, en artículos sueltos y en una lectura reescrita. Un cambio de unas frases en una página publicada no lo necesita: se relee la frase con las de alrededor.

**El criterio** (Pablo, 25-12-2026): el inglés no se tiene que notar traducido, y quien lo está pasando mal lo tiene que entender a la primera. **No se ahorra en leer:** cada lectura la lee entera alguien que no la ha traducido. Se ahorra en lo que no mejora el texto: instrucciones repetidas, pasadas de más y cambios por gusto.

**Cómo se lanzan**
1. `python3 herramientas/preparar-lectores.py borradores/<serie>`. Copia `en/` a `en-antes/`, reparte las lecturas (hasta 12.000 palabras y seis lecturas por lector) y deja un archivo por lector, `lectores/lector-N.md`, con el encargo, sus archivos, las filas del glosario que salen en sus textos y «Lo que suele fallar».
2. Por cada archivo, un agente nuevo con Opus, que empiece de cero (no una copia de esta conversación); como mucho cuatro a la vez. Se le dice solo: «Follow the instructions in <ruta de lector-N.md> exactly». Nada más: ni el glosario entero, ni el español, ni cuántos cambios se esperan. Con un porcentaje delante, se proponen cambios para llegar a él.
3. Si salen más de ocho lectores, el script avisa: se le dice a Pablo cuántos y por qué, y se espera su sí. No se le dan más lecturas a cada uno para que salgan menos.

**Una sola pasada.** Después de corregir, otro lector seguiría encontrando algo: no se repite hasta que no propongan nada. Para comparar, sin decírselo a ellos: en «Timidez» y en la serie de comprobar cambió entre el 18 y el 23 % de las frases.

**Qué hace quien ha traducido con las propuestas**
- Cada una se coteja con el español: mismo contenido, mismo matiz, misma prudencia, mismas negritas y términos. Si no dice lo mismo, se busca otra redacción.
- Se aplica lo necesario y lo que mejora claramente la frase. Se descarta lo que es solo gusto, rompe un rótulo fijo o quita algo del original.
- Después de aplicar, se lee en inglés cada párrafo cambiado, entero: una frase buena por separado puede no encajar con las de al lado.
- **Todas las frases con peligro, miedo, violencia, suicidio, crisis o teléfonos se cotejan una a una con el español,** en todas las lecturas, hayan cambiado o no, y con la frase de antes y la de después: conservan todas sus condiciones.
- Si el lector se para porque el español ya era ambiguo, se arregla el inglés y se apunta el español para que lo vea José Javier. No se cambia por cuenta propia.
- Si cambia un título o un subtítulo, se copia a `en/meta.json` y se cambia donde lo citen otras lecturas, «What comes next» y el índice de la lectura 1.
- Lo que falle varias veces se añade a «Lo que suele fallar», y los términos, al glosario.
- Si proponen cambiar más de la mitad de las frases, la traducción ha salido mal: se para y se le dice a Pablo antes de seguir.

**Si en la sesión no se pueden lanzar agentes,** no se da por releído: se le dice a Pablo y se le entregan los archivos ingleses, para que los adjunte en una conversación nueva con el mismo encargo.

## Paso 5 — Comprobar los textos

```bash
python3 herramientas/comprobar-serie.py borradores/<serie> --textos   # bloques, negritas, cursivas y enlaces, iguales en los dos idiomas
```

Y a mano, lo que no ve el comprobador:
- [ ] Todas las lecturas pasadas por un lector que no ha traducido, y sus cambios cotejados con el español (Paso 4).
- [ ] Términos, rótulos y frases fijas según el glosario.
- [ ] Teléfonos con «in Spain» y la alternativa para quien está fuera.

## Paso 6 — Glosario y parada

Cada término nuevo que hayas decidido se añade a `translation-glossary.md`, en su tabla, con el mismo formato. Así la próxima traducción usa el mismo.

**Parada obligatoria, aunque Pablo haya dicho «publícalo».** Se le dice en pocas líneas qué ha salido de la relectura (informe, abajo) y se pide el cambio: «El inglés está terminado. Para maquetar los dos idiomas conviene cambiar a Sonnet · esfuerzo medio». Que siga en la misma conversación, porque los textos solo están ahí. Después, `migracion-articulo` desde su paso 0.

## Informe final (para Pablo, breve)

Al parar, antes de maquetar, y otra vez en la PR, junto al de la migración:
- Enlaces que apuntan a la versión española (con TODO), uno por línea.
- Términos que no estaban en el glosario y la traducción elegida.
- Cualquier texto que no se haya podido traducir o que dependa de una decisión.
- Cuántas lecturas han pasado por un lector nuevo, cuántos cambios propusieron y cuántos se han aplicado, los errores de significado y los títulos que han cambiado. Si alguna no ha pasado, se dice con esas palabras y cuál es. Y que no lo ha revisado ninguna persona, mientras sea así.

---

## Reglas aprendidas

Lo que ha fallado alguna vez, ya convertido en regla. **Cuando Pablo o José Javier corrijan una traducción, se corrige el paso que toque o se añade aquí una línea**, en la misma PR: la regla, no la historia de la serie. Si es un término, va a `translation-glossary.md`. El relato de cada serie hasta el 22-12-2026 está en `historial-aprendizajes.md`.

**Contenido**
- En el cuerpo, «contextual psychology» y los procesos, sin nombres de terapias ni autores. La nota final lista las terapias, nunca autores.
- Los nombres de las series se traducen. Antes de enlazar una serie o un artículo ya publicado, se copia el título exacto de su `h1` inglés. Una serie sin publicar lleva el nombre inglés del glosario.
- **Teléfonos españoles** (112, 024, 016, ANAR): se mantienen, con «in Spain» y «elsewhere, your local emergency number». No se inventan equivalentes de otros países. El aviso del registro de llamadas del 016 se traduce siempre.
- «Conductas narcisistas» es «narcissistic behaviors»; nunca una etiqueta de la persona.
- Un refrán sin equivalente claro se traduce literal, con «As the Spanish saying goes».
- Si la traducción cambia las letras de una clave (P/T → P/R), se cambian en todo el texto.

**Tipografía**
- El punto y la coma van **dentro** de las comillas de cierre, como en inglés americano, también en títulos y dentro de un enlace: `"like this."`, `"like this," she said`. Los dos puntos y el punto y coma, fuera. Detrás de `?` o `!`, el punto sobra (`"What now?"`) y la coma, si hace falta, va fuera. Decidido por Pablo el 24-12-2026 para toda la web; `comprobar-serie.py` avisa.
- «» pasa a comillas dobles rectas, también en títulos. En el Markdown y en `meta.json` se escriben tal cual: el script las escapa donde hace falta.
- Inglés americano («recognize», «measures»).

**Estructura**
- Las escenas, los recuadros y los diálogos son los mismos que en español, con las mismas marcas (`:::escena`, `:::recuadro`…) y en el mismo orden.
- Si una diferencia es de la traducción (dos términos españoles que en inglés son uno), se apunta en `diferencias_aceptadas` de `serie.json`, con su motivo.
- Al corregir el inglés de páginas ya publicadas, `python3 herramientas/comparar-ingles.py` comprueba que solo cambia el texto; con `--seguridad` saca el antes y el ahora de las frases con teléfonos, riesgo o violencia, para enseñárselas a Pablo. Las frases que se repiten en muchas páginas están en el glosario y se cambian en todas a la vez.
- Al publicar una serie, se quitan los TODO de los artículos ingleses que apuntaban a la versión española.
