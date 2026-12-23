/**
 * navegacion.js — De dónde viene y a dónde va cada lectura del blog.
 *
 * Todo sale de herramientas/blog/datos.json y de las páginas que existen en cada idioma:
 *   - anterior y siguiente, solo entre las partes de la misma serie;
 *   - la última parte (o la última que hay en ese idioma) y los artículos sueltos llevan a su
 *     serie relacionada: la primera de «relacionadas» que exista en ese idioma.
 *
 * Aquí está solo la lógica. El HTML lo escribe update-nav.js.
 */
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const DIR = { es: 'blog', en: 'en/blog' };

const datos = () => JSON.parse(fs.readFileSync(path.join(RAIZ, 'herramientas/blog/datos.json'), 'utf8'));
const limpio = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/**
 * { [lectura]: { serie, titulo, parte, partes, anterior, siguiente, estado, relacionada } }
 *   titulo      el h1, en HTML
 *   serie       el nombre que la serie lleva en sus páginas; null en un artículo suelto
 *   anterior, siguiente   una lectura, o null
 *   estado      'sigue' · 'completa' (última parte) · 'sin-traducir' (faltan partes en este idioma) · 'suelto'
 *   relacionada { lectura, titulo, serie: true|false }, solo si no hay siguiente
 */
function navegacion(idioma) {
    const D = datos(), dir = path.join(RAIZ, DIR[idioma]), paginas = {};
    const existe = l => fs.existsSync(path.join(dir, l + '.html'));
    const pagina = l => {
        if (paginas[l]) return paginas[l];
        const h = fs.readFileSync(path.join(dir, l + '.html'), 'utf8');
        const h1 = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/), insignia = h.match(/<span class="series-badge">(?:Serie|Series): ([\s\S]*?) (?:·|&middot;) (?:Artículo|Article) \d+/);
        if (!h1) throw new Error(`${DIR[idioma]}/${l}.html: sin título`);
        return paginas[l] = { titulo: limpio(h1[1]), serie: insignia ? limpio(insignia[1]) : null };
    };
    const porId = Object.fromEntries(D.series.map(s => [s.id, s]));
    const hay = s => s.lecturas.filter(existe);
    const relacionada = s => {
        const r = (s.relacionadas || []).map(x => porId[x]).find(x => x && hay(x).length);
        if (!r) throw new Error(`datos.json: «${s.id}» no tiene ninguna relacionada publicada en ${idioma.toUpperCase()}`);
        const l = hay(r)[0], serie = r.lecturas.length > 1;
        if (serie && !pagina(l).serie) throw new Error(`${DIR[idioma]}/${l}.html: sin el nombre de su serie (series-badge)`);
        return { lectura: l, titulo: serie ? pagina(l).serie : pagina(l).titulo, serie };
    };

    // Una serie se llama igual en la página del blog (datos.json) y en sus artículos (la insignia)
    const html = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    D.series.filter(s => s.lecturas.length > 1).forEach(s => hay(s).forEach(l => {
        const n = (s[idioma] || {}).nombre || '';
        if (pagina(l).serie !== html(n)) throw new Error(`${DIR[idioma]}/${l}.html: la serie se llama «${pagina(l).serie}» y en datos.json, «${n}»`);
    }));

    const r = {};
    D.series.forEach(s => {
        const partes = s.lecturas.length, ls = hay(s);
        ls.forEach((l, i) => {
            const siguiente = ls[i + 1] || null;
            const estado = partes === 1 ? 'suelto' : siguiente ? 'sigue' : l === s.lecturas[partes - 1] && ls.length === partes ? 'completa' : 'sin-traducir';
            r[l] = {
                ...pagina(l), parte: s.lecturas.indexOf(l) + 1, partes, anterior: ls[i - 1] || null, siguiente, estado,
                relacionada: siguiente ? null : relacionada(s),
            };
        });
    });
    return r;
}

module.exports = { navegacion, DIR, RAIZ };
