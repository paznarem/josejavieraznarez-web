/**
 * navegacion.js — De dónde viene y a dónde va cada lectura del blog.
 *
 * Todo sale de herramientas/blog/datos.json y de las páginas que existen en cada idioma:
 *   - anterior y siguiente, solo entre las partes de la misma serie;
 *   - la última parte (o la última que hay en ese idioma) y los artículos sueltos llevan a su
 *     serie relacionada: la primera de «relacionadas» que exista en ese idioma.
 *
 * Aquí está solo la lógica. El HTML lo escribe lecturas.js.
 */
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const DIR = { es: 'blog', en: 'en/blog' };

const datos = () => JSON.parse(fs.readFileSync(path.join(RAIZ, 'herramientas/blog/datos.json'), 'utf8'));
const limpio = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/**
 * { [lectura]: { serie, titulo, parte, partes, anterior, siguiente, estado, relacionada } }
 *   titulo      el h1, en HTML
 *   serie       el nombre de la serie, en HTML (datos.json); null en un artículo suelto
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
        const h1 = h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
        if (!h1) throw new Error(`${DIR[idioma]}/${l}.html: sin título`);
        return paginas[l] = { titulo: limpio(h1[1]) };
    };
    const html = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const nombre = s => {
        if (!s[idioma]) throw new Error(`datos.json: a «${s.id}» le falta el nombre en ${idioma.toUpperCase()}`);
        return html(s[idioma].nombre);
    };
    const porId = Object.fromEntries(D.series.map(s => [s.id, s]));
    const hay = s => s.lecturas.filter(existe);
    const relacionada = s => {
        const r = (s.relacionadas || []).map(x => porId[x]).find(x => x && hay(x).length);
        if (!r) throw new Error(`datos.json: «${s.id}» no tiene ninguna relacionada publicada en ${idioma.toUpperCase()}`);
        const l = hay(r)[0], serie = r.lecturas.length > 1;
        return { lectura: l, titulo: serie ? nombre(r) : pagina(l).titulo, serie };
    };

    const r = {};
    D.series.forEach(s => {
        const partes = s.lecturas.length, ls = hay(s);
        ls.forEach((l, i) => {
            const siguiente = ls[i + 1] || null;
            const estado = partes === 1 ? 'suelto' : siguiente ? 'sigue' : l === s.lecturas[partes - 1] && ls.length === partes ? 'completa' : 'sin-traducir';
            r[l] = {
                ...pagina(l), serie: partes > 1 ? nombre(s) : null, parte: s.lecturas.indexOf(l) + 1, partes, anterior: ls[i - 1] || null, siguiente, estado,
                relacionada: siguiente ? null : relacionada(s),
            };
        });
    });
    return r;
}

module.exports = { navegacion, DIR, RAIZ };
