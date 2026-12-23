#!/usr/bin/env node
/**
 * update-nav.js — Escribe los enlaces del final de cada lectura del blog, en español y en inglés,
 * a partir de herramientas/blog/datos.json. No se editan a mano.
 *
 * Uso, desde cualquier carpeta:
 *     node update-nav.js               # escribe los cambios
 *     node update-nav.js --comprobar   # solo comprueba; sale con 1 si algo falla
 *
 * Qué enlaza cada lectura lo decide herramientas/navegacion.js:
 *     primera parte      Siguiente
 *     intermedia         Anterior y Siguiente
 *     última             Anterior, «Serie completa» y una serie relacionada
 *     artículo suelto    una serie relacionada
 * En inglés, solo páginas que existen en inglés: al publicar una traducción, basta con volver a ejecutarlo.
 */
const fs = require('fs'), path = require('path');
const { navegacion, DIR, RAIZ } = require('./herramientas/navegacion.js');
const comprobar = process.argv.includes('--comprobar');

const TXT = {
    es: { serie: 'SERIE', parte: (n, t) => `Artículo ${n} de ${t}`, completa: 'Serie completa', anterior: '← Anterior', siguiente: 'Siguiente →',
          relacionada: 'Serie relacionada →', relacionado: 'Artículo relacionado →' },
    en: { serie: 'SERIES', parte: (n, t) => `Article ${n} of ${t}`, completa: 'End of the series', sinTraducir: 'The rest is only in Spanish', anterior: '← Previous', siguiente: 'Next →',
          relacionada: 'Related series →', relacionado: 'Related article →' },
};

const tarjeta = (lectura, lado, rotulo, titulo) => `        <a href="${lectura}.html" class="series-card series-card-${lado}">
            <span class="series-card-direction">${rotulo}</span>
            <span class="series-card-title">${titulo}</span>
            <span class="series-card-summary"></span>
        </a>
`;

function bloque(x, nav, T) {
    const rel = x.relacionada, rotulo = rel && (rel.serie ? T.relacionada : T.relacionado);
    if (x.estado === 'suelto') return `<div class="article-nav">
        <div class="article-nav-inner">
            <a href="${rel.lectura}.html" class="article-nav-next">
                <span class="article-nav-label">${rotulo}</span>
                <span class="article-nav-title">${rel.titulo}</span>
            </a>
        </div>
    </div>`;
    const progreso = { sigue: T.parte(x.parte, x.partes), completa: T.completa, 'sin-traducir': T.sinTraducir }[x.estado];
    return `<div class="article-nav series-transition">
        <div class="series-transition-context">
            <span class="series-transition-label">${T.serie}: ${x.serie}</span>
            <span class="series-transition-progress">${progreso}</span>
        </div>
        <div class="series-transition-cards">
${x.anterior ? tarjeta(x.anterior, 'prev', T.anterior, nav[x.anterior].titulo) : ''}${x.siguiente ? tarjeta(x.siguiente, 'next', T.siguiente, nav[x.siguiente].titulo) : tarjeta(rel.lectura, 'next', rotulo, rel.titulo)}        </div>
    </div>`;
}

// Dónde empieza y dónde acaba el bloque de navegación, contando los <div> que lleva dentro
function sitio(html, ruta) {
    const inicios = [...html.matchAll(/<div class="article-nav(?: series-transition)?">/g)];
    if (inicios.length !== 1) throw new Error(`${ruta}: hay ${inicios.length} bloques «article-nav»; tiene que haber uno`);
    const a = inicios[0].index, re = /<(\/?)div\b[^>]*>/g;
    re.lastIndex = a;
    for (let n = 0, m; (m = re.exec(html));) if ((n += m[1] ? -1 : 1) === 0) return [a, re.lastIndex];
    throw new Error(`${ruta}: el bloque «article-nav» no se cierra`);
}

// Lecturas a las que ninguna otra lectura enlaza, en ninguna parte de la página
function sinEntradas(nav, paginas) {
    const entran = new Set();
    Object.entries(paginas).forEach(([l, h]) => {
        const visible = h.replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/g, '');
        for (const m of visible.matchAll(/<a [^>]*?href="([^"#/]+)\.html/g)) if (m[1] !== l) entran.add(m[1]);
    });
    return Object.keys(nav).filter(l => !entran.has(l));
}

let cambiadas = 0;
const fallos = [], avisos = [];
for (const idioma of ['es', 'en']) {
    try {
        const nav = navegacion(idioma), paginas = {}, nuevas = [];
        for (const [l, x] of Object.entries(nav)) {
            const ruta = `${DIR[idioma]}/${l}.html`, html = fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
            if (x.estado !== 'suelto' && !x.serie) throw new Error(`${ruta}: sin el nombre de su serie (series-badge)`);
            const [a, b] = sitio(html, ruta);
            paginas[l] = html.slice(0, a) + bloque(x, nav, TXT[idioma]) + html.slice(b);
            if (paginas[l] !== html) nuevas.push(ruta);
        }
        for (const ruta of nuevas) {
            if (comprobar) { fallos.push(`${ruta}: navegación sin poner al día (node update-nav.js)`); continue; }
            fs.writeFileSync(path.join(RAIZ, ruta), paginas[path.basename(ruta, '.html')]);
            console.log(`  ✓ ${ruta}`);
            cambiadas++;
        }
        sinEntradas(nav, paginas).forEach(l => avisos.push(`${DIR[idioma]}/${l}.html: ninguna otra lectura la enlaza`));
    } catch (e) { fallos.push(e.message); }
}
fallos.forEach(f => console.log('✗ ' + f));
avisos.forEach(a => console.log('! ' + a));
console.log(`\nNavegación actualizada en ${cambiadas} artículo(s), ${fallos.length} fallos.`);
process.exit(fallos.length ? 1 : 0);
