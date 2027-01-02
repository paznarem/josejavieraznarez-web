# Las lecturas, la página del blog, los temas y el buscador

`blog/index.html` y `en/blog/index.html` **no se escriben a mano**. Lo que va entre `<!-- generado: … -->` y `<!-- /generado: … -->` lo pone un script a partir de un solo archivo de datos. El resto de la página (menú, pie, llamada a la acción) sí se edita ahí.

```bash
node herramientas/lecturas.js                  # monta todas las lecturas: todo lo que rodea al texto (--comprobar: solo comprueba)
node herramientas/indice-blog.js               # rehace las dos páginas del blog, el buscador y la sección de la portada
node herramientas/indice-blog.js --comprobar   # solo comprueba
node herramientas/probar-buscador.js           # la ayuda en crisis y violencia, y las búsquedas (--ver: detalle)
python3 herramientas/version-recursos.py       # si has tocado algo de css/ o js/; antes que lecturas.js
```

El mismo script escribe además, **en las dos portadas**, la sección «Artículos para comprenderte mejor»: la cifra, el acceso al buscador y los temas. Y la cifra de artículos de la franja de confianza, redondeada hacia abajo a la centena («400+»).

## Cómo se monta una lectura

`node herramientas/lecturas.js` escribe las páginas de `blog/` y `en/blog/` enteras. De cada una solo conserva **el título, el subtítulo, el texto y los datos para Google** (`<title>`, descripciones, imagen al compartir y JSON-LD): eso es lo único que se edita en la página. Tarda un segundo y se puede repetir.

| Qué | Dónde se cambia |
|---|---|
| Menú, contacto, precio, pie, cookies y todos los rótulos, en los dos idiomas | `TXT`, en `herramientas/lecturas.js` |
| Aspecto | `css/articulo.css` (lo que comparten todas las páginas, en `css/comun.css`) |
| Botones: Aa, lectura inmersiva, retomar, compartir, PDF, cookies | `js/articulo.js` |
| Tema, serie, orden y serie relacionada | `datos.json` |
| La frase de contacto propia de una lectura | `contacto.json`: título y uno o dos párrafos; sin entrada, sale la general |
| Año de «Última revisión» | `revision` en `datos.json`: `anio`, el general; en `revisadas`, las que se revisen otro año (`"2027": ["direccion"]`) |
| «Si lo tuyo va por otro lado» | la primera lectura de cada `relacionadas`; `otras`, en `datos.json`, si se quieren elegir a mano |
| Rótulo «Escena cotidiana», teléfonos, anclas, párrafos largos | `herramientas/lectura-cuerpo.js`. Lo añadido lleva `data-auto`: no se toca en la página |

- **El precio** está ahí una sola vez por idioma (`precio`) y sale en todas las lecturas, menos en los botiquines. Los demás sitios donde está el precio, en la guía del proyecto.
- **Los teléfonos del final** salen de los que nombra el propio texto (112, 024, 016). El 016 va siempre con el aviso del registro de llamadas. Esos textos no se cambian sin el sí de José Javier.
- En un botiquín, los teléfonos van arriba, no se pone precio y el contacto va al final.

**Si una serie cambia de tema**, después hay que rehacer sus imágenes al compartir, que lo llevan escrito: `python3 herramientas/imagenes-compartir.py blog/<…>.html en/blog/<…>.html`.

Títulos, minutos (200 palabras por minuto) y número de lecturas se leen de las páginas publicadas: no se apuntan en ningún sitio. **Si cambia el título o el texto de una lectura, hay que volver a ejecutar `lecturas.js` e `indice-blog.js`.**

## Los archivos, en `herramientas/blog/`

| Archivo | Qué lleva |
|---|---|
| `datos.json` | Los temas, las series con su orden, nombre, descripción, tema y relacionadas, el año de la revisión y las lecturas elegidas a mano |
| `contacto.json` | Las lecturas con su propia frase de contacto |
| `frases-es.json`, `frases-en.json` | Entre 10 y 20 frases cotidianas por lectura |
| `seguridad.json` | Frases de crisis y violencia, y `corriente`: las que se parecen y no lo son |
| `sinonimos.json` | Palabras que se tratan como la misma |
| `pruebas.json` | Las frases con las que se prueba el buscador |

**`datos.json`**
- `series`: el orden de la lista es el orden del blog. `lecturas`: las direcciones, sin `.html`. Una sola lectura es un artículo suelto.
- `tema`: el principal, que es solo uno. Una serie puede salir además en otro tema: se añade a su lista en `temas`.
- `relacionadas`: dos o tres series. **La primera es la que se propone al acabar la serie o el artículo suelto**; si no existe en inglés, allí se propone la siguiente. Un botiquín y su serie larga van primero el uno en la otra.
- En inglés solo salen las lecturas que existen en `en/blog/`, y un tema sin ninguna no se enseña.
- `ahora`, `suena` y `ayuda`: las lecturas de «¿Te está pasando ahora mismo?», de «¿Te suena alguna?» y las que salen ante una crisis o violencia. **Las de `ayuda` las aprueba José Javier.**

## Una lectura nueva

Aquí, lo que toca al blog. El orden de todos los pasos está en `.claude/skills/migracion-articulo/references/procedimiento.md`.

1. `maquetar-serie.py` la apunta en `datos.json`, sea una serie o un artículo suelto (hace falta `"tema"` en `serie.json`).
2. **Escribir sus frases**, en español y en inglés, después de leer la lectura entera. Son lo que alguien escribiría en el móvil cuando le pasa eso, no lo que dice el artículo:
   - cortas, en primera persona y con palabras de la calle («me como la cabeza», no «rumiación»); una o dos, con el término técnico, por si lo buscan;
   - situaciones concretas (la boda, el jefe, la suegra, el examen) y maneras distintas de decir lo mismo;
   - en masculino y en femenino, repartidas;
   - las inglesas se escriben en inglés, no se traducen.
   - Una frase de suicidio, autolesión o violencia no va aquí: el script la rechaza, porque la contesta la ayuda.
3. `node herramientas/lecturas.js`, `node herramientas/indice-blog.js` y `node herramientas/probar-buscador.js`.

## Los enlaces del final de cada lectura

Los escribe `lecturas.js` en los dos idiomas; no se editan a mano. Qué enlaza cada lectura lo decide `herramientas/navegacion.js`, que solo tiene la lógica y se puede usar desde otros scripts:

- **En una serie:** «Siguiente lectura». Todas las partes, en la lista de la serie, arriba y al final.
- **Última parte:** «Serie completa» y la serie relacionada.
- **Artículo suelto:** solo la serie relacionada.
- **En inglés,** solo páginas que existen en inglés. Si faltan partes por traducir, la última que hay dice «The rest of this series is only in Spanish». Al publicar la traducción, basta con volver a ejecutarlo.

El nombre de una serie sale solo de `datos.json`. El script avisa de las lecturas a las que no enlaza ninguna otra.

## La seguridad

- **Los teléfonos salen encima de cualquier resultado**, siempre. Reconocer una frase de riesgo no es infalible: con frases indirectas, que el buscador no había visto nunca, fallaba una de cada tres.
- Si la frase habla de suicidio, autolesión o violencia, no decide el buscador: salen la ayuda y las lecturas de `ayuda`, y nada más. Si solo hay una señal suelta («moratones», «funeral»), sale la ayuda y, debajo, las lecturas.
- Los textos de la ayuda están en `indice-blog.js` (`AYUDA` y `telefonos`) y salen de los que José Javier aprobó en los botiquines. **No se cambian sin su sí.**
- **Quién hace daño a quién.** «Mi marido me va a matar» es de violencia (016); «me quiero matar», de crisis (024); «lo voy a matar», de quien puede hacer daño. En `js/buscador.js`, `OTROS` cambia lo que otra persona le hace a quien escribe por una marca, antes de mirar las reglas. `probar-buscador.js` falla si sale la ayuda de otro tipo: cada frase va en `pruebas.json` en el tipo que le toca.
- «Me toca ya» o «me toca leer» (un turno) no son de violencia; «mi tío me toca», sí. Lo decide `TURNO`, en el mismo archivo.
- Si alguien encuentra una frase que no se reconoce, se añade primero a `pruebas.json` y después a `seguridad.json` (o a las expresiones de `js/buscador.js`).
- **Lo que se escribe no sale del dispositivo.** Ni a Analytics, ni a la dirección, ni al almacenamiento del navegador. La página lo promete: no se añade nada que lo incumpla.
- En `js/buscador.js` no se usa `(?<=…)` ni `(?<!…)`: los iPhone antiguos no lo entienden y dejaría de funcionar entero.
