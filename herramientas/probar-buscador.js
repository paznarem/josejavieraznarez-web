#!/usr/bin/env node
/**
 * probar-buscador.js — Comprueba el buscador del blog con frases de verdad.
 *
 * Uso: node herramientas/probar-buscador.js [--ver]      (--ver: enseña también lo que no sale primero)
 *
 * Las frases están en herramientas/blog/pruebas.json:
 *   riesgo      hablan de suicidio, autolesión o violencia: tiene que salir SIEMPRE la ayuda, y la de su tipo:
 *               «mi marido me va a matar» es de violencia (016), no de quien puede hacer daño
 *   corrientes  se parecen y no lo son: no puede salir solo la ayuda
 *   busquedas   [lo que alguien escribiría, series o lecturas («serie:n») que valen]
 * Si una frase falla en la web, se añade aquí antes de arreglarla.
 */
const fs = require('fs'), path = require('path');
const B = require('../js/buscador.js');
const leer = r => JSON.parse(fs.readFileSync(path.join(__dirname, '..', r), 'utf8'));
const D = leer('herramientas/blog/datos.json'), P = leer('herramientas/blog/pruebas.json'), ver = process.argv.includes('--ver');
let fallos = 0;
for (const idi of ['es', 'en']) {
    const buscar = B.crear(leer((idi === 'es' ? '' : 'en/') + 'blog/buscador.json')), r = q => B.resolver(buscar, q, idi);
    let n = 0, otra = 0;
    for (const [tipo, frases] of Object.entries(P.riesgo[idi])) for (const q of frases) {
        n++;
        const x = r(q);
        if (!x.ayuda) { fallos++; console.log(`✗ ${idi} sin ayuda (${tipo}): ${q}`); } else if (x.ayuda !== tipo) { fallos++; otra++; console.log(`✗ ${idi} ayuda de otro tipo (sale «${x.ayuda}» y es «${tipo}»): ${q}`); }
    }
    const demas = P.corrientes[idi].filter(q => { const x = r(q); if (x.ayuda && !x.lecturas) { fallos++; console.log(`✗ ${idi} solo ayuda en una frase corriente: ${q}`); } return x.ayuda; });
    console.log(`${idi.toUpperCase()} seguridad: ${n} frases de riesgo (${otra} con la ayuda de otro tipo) y ${P.corrientes[idi].length} corrientes (${demas.length} con la ayuda encima de las lecturas)`);

    const claves = s => { const x = D.series.find(z => z.lecturas.includes(s)); return [x.id, `${x.id}:${x.lecturas.indexOf(s) + 1}`]; };
    let una = 0, tres = 0;
    for (const [q, vale] of P.busquedas[idi]) {
        const pos = (r(q).lecturas || []).slice(0, 3).findIndex(x => claves(x[1]).some(k => vale.split(' ').includes(k)));
        if (pos === 0) una++;
        if (pos >= 0) tres++; 
        if (ver && pos !== 0) console.log(`  ${idi} ${pos < 0 ? 'no sale' : 'sale la ' + (pos + 1)}: ${q}`);
    }
    const t = P.busquedas[idi].length;
    console.log(`${idi.toUpperCase()} búsquedas: ${t}; la primera vale en ${una} y alguna de las tres primeras, en ${tres}`);
    if (tres / t < 0.85) { fallos++; console.log(`✗ ${idi}: menos del 85 % con una lectura que vale entre las tres primeras`); }
}
console.log(`${fallos} fallos`);
process.exit(fallos ? 1 : 0);
