/**
 * lectura-cuerpo.js — Prepara el texto de una lectura para el diseño del artículo.
 *
 * No cambia ni una palabra de José Javier. Solo:
 *   - parte los párrafos de más de 78 palabras entre dos frases;
 *   - pone el rótulo «Escena cotidiana» en las escenas que no llevan ninguno;
 *   - da un ancla a cada apartado, para el índice «En esta lectura»;
 *   - envuelve «Cuándo pedir ayuda» y le añade los teléfonos que se marcan al tocar;
 *   - hace que el 112, el 024 y los teléfonos de infancia del texto se marquen al tocarlos;
 *   - destaca «Aquí aprenderás…».
 *
 * Lo añadido lleva el atributo data-auto. Al volver a pasar, primero se quita y
 * después se pone otra vez: se puede repetir sin que cambie nada.
 */
const VACIAS = new Set(['br', 'hr', 'img', 'source', 'input', 'wbr']);
const MAXIMO = 78, MINIMO = 22;      // palabras: a partir de cuántas se parte un párrafo, y lo menos que queda a cada lado

const TXT = {
    es: { escena: 'Escena cotidiana', ayuda: /^Cuándo pedir ayuda$/, aprenderas: /^Aquí aprenderás/, nota: /^Este artículo describe cómo trabajo/,
          tel: { 112: 'Emergencias', '024': 'Si piensas en quitarte la vida', '016': 'Violencia contra la mujer' }, donde: '',
          aviso016: 'El 016 no deja rastro en la factura; en el móvil puede quedar en el registro de llamadas, de donde se puede borrar.',
          corto016: 'La llamada al 016 puede quedar en el registro del móvil, de donde se puede borrar.' },
    en: { escena: 'Everyday scene', ayuda: /^When to ask for help$/, aprenderas: /^Here you'll learn/, nota: /^This article describes how I work/,
          tel: { 112: 'Emergencies', '024': "If you're thinking of ending your life", '016': 'Violence against women' },
          donde: 'These numbers work in Spain. Elsewhere, call your local emergency number.',
          aviso016: "016 leaves no trace on the bill; the call may stay in your phone's call log, but you can delete it from there.",
          corto016: "A call to 016 may stay in your phone's call log, but you can delete it from there." },
};

// ---------- HTML ↔ árbol, conservando cada carácter
function leer(html) {
    const raiz = { hijos: [] }, pila = [raiz];
    const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w-]*)(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+|</g;
    for (let m; (m = re.exec(html));) {
        const s = m[0], arriba = pila[pila.length - 1];
        if (!m[1]) { arriba.hijos.push({ texto: s }); continue; }
        const tag = m[1].toLowerCase();
        if (s[1] === '/') {
            if (arriba.tag !== tag) throw new Error(`se cierra </${tag}> y estaba abierto <${arriba.tag || 'nada'}>`);
            arriba.cierre = s; pila.pop();
        } else {
            const n = { tag, abre: s, hijos: [], cierre: '' };
            arriba.hijos.push(n);
            if (!VACIAS.has(tag) && !s.endsWith('/>')) pila.push(n);
        }
    }
    if (pila.length > 1) throw new Error(`falta cerrar <${pila.pop().tag}>`);
    return raiz.hijos;
}
const escribir = ns => ns.map(n => n.texto !== undefined ? n.texto : n.abre + escribir(n.hijos) + n.cierre).join('');
const atr = (n, a) => { const m = (n.abre || '').match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? m[1] : null; };
const tiene = (n, c) => (atr(n, 'class') || '').split(' ').includes(c);
const auto = n => /\sdata-auto(?=[\s>])/.test(n.abre || '');
const poner = (n, a, v) => { n.abre = atr(n, a) === null ? n.abre.replace(/^<[\w-]+/, `$& ${a}="${v}"`) : n.abre.replace(new RegExp(`(\\s${a}=")[^"]*"`), `$1${v}"`); };
const quitar = (n, a) => { n.abre = n.abre.replace(new RegExp(`\\s${a}="[^"]*"`), ''); };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const plano = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
const texto = n => plano(escribir([n]));
const cada = (ns, f, padres = []) => ns.forEach(n => { if (n.tag) { f(n, padres); cada(n.hijos, f, [...padres, n]); } });

// ---------- quitar lo que se añadió la vez anterior
function limpiar(ns) {
    const r = [];
    ns.forEach(n => {
        if (n.tag) n.hijos = limpiar(n.hijos);
        if (!auto(n)) r.push(n);
        else if (n.tag === 'a' || n.tag === 'section') r.push(...n.hijos);      // solo envolvía
        else if (r.length && /^\s+$/.test(r[r.length - 1].texto || '')) r.pop();   // con el hueco que llevaba delante
    });
    // Dos trozos de texto seguidos vuelven a ser uno
    return r.reduce((a, n) => {
        const u = a[a.length - 1];
        if (u && u.texto !== undefined && n.texto !== undefined && !u.texto.startsWith('<!--') && !n.texto.startsWith('<!--')) u.texto += n.texto; else a.push(n);
        return a;
    }, []);
}

// ---------- partir un párrafo largo entre dos frases
function partir(h, idioma) {
    const palabras = x => { const t = plano(x); return t ? t.split(' ').length : 0; };
    const n = palabras(h);
    if (n <= MAXIMO) return [h];
    const re = idioma === 'es' ? /([.?!…»])\s+(?=(?:<strong>)?[A-ZÁÉÍÓÚÑ¿¡«])/g : /([.?!…]["”)]?|["”][.])\s+(?=(?:<strong>)?["“]?[A-Z])/g;
    const cortes = [];
    for (let m; (m = re.exec(h));) {
        const fin = m.index + m[1].length, a = h.slice(0, fin), b = h.slice(m.index + m[0].length), sin = a.replace(/<!--[\s\S]*?-->/g, '');
        const cuenta = r => (sin.match(r) || []).length;
        if (cuenta(/«/g) !== cuenta(/»/g) || cuenta(/\(/g) !== cuenta(/\)/g) || cuenta(/<(?!\/|br)/g) !== cuenta(/<\//g)) continue;
        if (/\b(Sr|Sra|Dr|Dra|Mr|Mrs|Ms|p\. ej|etc|e\.g|i\.e|vs|U\.S)\.$/.test(a)) continue;
        // En inglés las comillas de abrir y cerrar son iguales: se cuentan, y no se separa «"…?" I said»
        if (idioma === 'en' && (plano(a).match(/"/g) || []).length % 2) continue;
        if (/[?!…]["”»]$/.test(a) && idioma === 'en') continue;
        if (/[^.?!…]»$/.test(a)) continue;      // un término entre comillas no acaba una frase
        const w = palabras(a);
        if (w >= MINIMO && n - w >= MINIMO) cortes.push([Math.abs(w - n / 2), a, b]);
    }
    if (!cortes.length) return [h];
    const [, a, b] = cortes.reduce((x, y) => y[0] < x[0] ? y : x);
    return [...partir(a, idioma), ...partir(b, idioma)];
}

// ---------- teléfonos
const quedan = (n, h) => new RegExp(`(?<!\\d)${n}(?!\\d)`).test(plano(h));
function botones(html, idioma, sangria = '        ', cuales = ['112', '024', '016'], aviso = 'aviso016') {
    const T = TXT[idioma], ns = cuales.filter(n => quedan(n, html));
    if (!ns.length) return '';
    const s = '\n' + sangria;
    return `<div class="telefonos" data-auto>${T.donde ? `${s}    <p>${T.donde}</p>` : ''}${s}    <div>${ns.map(n => `<a href="tel:${n}"><b>${n}</b>${T.tel[n]}</a>`).join('')}</div>`
        + `${ns.includes('016') ? `${s}    <p>${T[aviso]}</p>` : ''}${s}</div>`;
}
// El 016 no se enlaza dentro del texto: su botón lleva al lado el aviso del registro de llamadas
const SUELTOS = /(?<![\d.,])(112|024|900 20 20 10|116 111)(?!\d|[.,]\d)/g;
function enlazar(ns, dentro = false) {
    ns.forEach(n => {
        if (n.texto !== undefined) {
            if (!dentro && !n.texto.startsWith('<!--')) n.texto = n.texto.replace(SUELTOS, t => `<a href="tel:${t.replace(/ /g, '')}" data-auto>${t}</a>`);
        } else enlazar(n.hijos, dentro || n.tag === 'a' || n.tag === 'h2' || n.tag === 'h3' || tiene(n, 'telefonos'));
    });
}

/**
 * preparar(html, idioma, { botiquin }) →
 *   html      el cuerpo, listo para la página
 *   ahora     el recuadro «¿Te está pasando ahora?» de un botiquín, que va arriba del todo; o ''
 *   indice    [[ancla, título], …]
 *   plano     el texto seguido, sin lo añadido
 */
function preparar(html, idioma, { botiquin = false } = {}) {
    const T = TXT[idioma];
    let ns = limpiar(leer(html));
    const seguido = plano(escribir(ns).replace(/✦\s*/g, '').replace(/<\/(p|li|h\d|div|td|th|blockquote|figcaption|summary)>/g, ' $&'));

    // El recuadro que solo abre las tarjetas sale del texto y va arriba
    let ahora = '';
    const primero = ns.find(n => n.tag);
    if (botiquin && primero && tiene(primero, 'infobox') && primero.hijos.filter(x => x.tag).length === 2 && /<div class="infobox-label">[^<]*\?<\/div>\s*<p><strong><a /.test(escribir([primero]))) {
        ahora = escribir([primero]);
        ns = ns.slice(ns.indexOf(primero) + 1);
    }

    // Rótulos: fuera el adorno ✦ (ahora lo dibuja la hoja de estilos); si no queda nada, no había rótulo
    cada(ns, n => {
        if (!tiene(n, 'scenario-block')) return;
        n.hijos = n.hijos.filter(x => {
            if (!x.tag || !tiene(x, 'scenario-label')) return true;
            x.hijos.forEach(y => { if (y.texto) y.texto = y.texto.replace(/✦\s*/, ''); });
            return texto(x) !== '';
        });
        if (!n.hijos.some(x => x.tag && tiene(x, 'scenario-label'))) n.hijos.unshift({ texto: '\n            ' }, ...leer(`<span class="scenario-label" data-auto>${T.escena}</span>`));
    });

    // «Aquí aprenderás…»
    ns.filter(n => n.tag === 'p').slice(0, 4).forEach(p => {
        if (atr(p, 'class') === null && T.aprenderas.test(texto(p)) && texto(p).split(' ').length < 60) poner(p, 'class', 'aprenderas');
    });

    // Párrafos largos
    const partirEn = (hijos, fuera) => hijos.flatMap((n, i) => {
        if (!n.tag) return [n];
        const no = fuera || tiene(n, 'dialog-block') || tiene(n, 'article-table') || tiene(n, 'article-intro');
        if (n.tag !== 'p' || no) { n.hijos = partirEn(n.hijos, no); return [n]; }
        const trozos = partir(escribir(n.hijos).trim(), idioma);
        if (trozos.length === 1) return [n];
        const hueco = hijos[i - 1] && /^\s+$/.test(hijos[i - 1].texto || '') ? hijos[i - 1].texto : '\n';
        return trozos.flatMap((t, j) => [...(j ? [{ texto: hueco }] : []), { ...n, hijos: leer(t) }]);
    });
    ns = partirEn(ns, false);

    // La firma, sin estilos escritos a mano
    ns.filter(n => n.tag === 'p' && tiene(n, 'article-signature')).forEach(n => quitar(n, 'style'));

    // Anclas e índice
    const h2 = ns.filter(n => n.tag === 'h2'), indice = [];
    h2.forEach((h, i) => {
        if (/^a\d+$/.test(atr(h, 'id') || '')) quitar(h, 'id');
        if (atr(h, 'id') === null) poner(h, 'id', `a${i + 1}`);
        indice.push([atr(h, 'id'), plano(escribir(h.hijos))]);
    });

    // «Cuándo pedir ayuda», en su recuadro y con los teléfonos
    const ayuda = h2.filter(h => T.ayuda.test(texto(h))).pop();
    const nodo = h => leer(h)[0];
    if (ayuda) {
        const a = ns.indexOf(ayuda);
        let b = ns.findIndex((n, i) => i > a && n.tag && (n.tag === 'h2' || n.tag === 'hr' || tiene(n, 'article-signature') || T.nota.test(texto(n))));
        if (b < 0) b = ns.length;
        while (!ns[b - 1].tag && /^\s*$/.test(ns[b - 1].texto)) b--;
        const dentro = ns.slice(a, b), tel = botones(escribir(dentro), idioma, '            ');
        ns.splice(a, b - a, { tag: 'section', abre: '<section class="pedir-ayuda" data-auto>', cierre: '</section>', hijos: [...dentro, ...(tel ? [{ texto: '\n\n            ' }, nodo(tel)] : [])] });
    } else if (!botiquin) {
        const con = ns.filter(n => n.tag && quedan('112', escribir([n]))).pop();
        if (con) ns.splice(ns.indexOf(con) + 1, 0, { texto: '\n\n        ' }, nodo(botones(escribir(ns), idioma)));
    }
    // Si el 016 está en otra parte del texto y no ha salido, su botón va justo después de donde se nombra
    if (!botiquin && quedan('016', escribir(ns)) && !escribir(ns).includes('href="tel:016"')) {
        const con = ns.filter(n => n.tag && quedan('016', escribir([n]))).pop();
        ns.splice(ns.indexOf(con) + 1, 0, { texto: '\n\n        ' }, nodo(botones('016', idioma, '        ', ['016'])));
    }
    enlazar(ns);
    return { html: escribir(ns), ahora, indice, plano: seguido };
}

// El cuerpo de una página: el <article> y, en un botiquín ya montado, el recuadro que subió arriba
function cuerpoDe(pagina) {
    const a = [...pagina.matchAll(/<article class="article-body">([\s\S]*?)<\/article>/g)], ahora = pagina.match(/<!-- ahora -->([\s\S]*?)<!-- \/ahora -->/);
    if (a.length !== 1) throw new Error(`el texto aparece ${a.length} veces; tiene que haber uno`);
    return (ahora ? '\n\n        ' + ahora[1] : '') + a[0][1];
}

// Minutos de lectura: los mismos en el artículo, en la página del blog y en el buscador
const PALABRAS_POR_MINUTO = 200;
const minutos = seguido => Math.max(1, Math.round(seguido.split(' ').length / PALABRAS_POR_MINUTO));

// El cuerpo de una página sin nada de lo añadido, salvo que los párrafos largos siguen partidos
const original = pagina => escribir(limpiar(leer(cuerpoDe(pagina))));

module.exports = { preparar, botones, plano, cuerpoDe, minutos, original, partir };

// node herramientas/lectura-cuerpo.js <páginas>: su texto original, en JSON. Lo usa comprobar-serie.py
// node herramientas/lectura-cuerpo.js --partir es < párrafos.json: por dónde se parte cada uno. Lo usa partir_parrafos.py
if (require.main === module && process.argv[2] === '--partir') {
    const parrafos = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    process.stdout.write(JSON.stringify(parrafos.map(h => partir(h, process.argv[3]).map(t => plano(t).split(' ').length))));
} else if (require.main === module) {
    const r = {};
    process.argv.slice(2).forEach(f => { r[f] = original(require('fs').readFileSync(f, 'utf8')); });
    process.stdout.write(JSON.stringify(r));
}
