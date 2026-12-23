#!/usr/bin/env node
/**
 * indice-blog.js — Rehace la página del blog, el índice del buscador, la
 * sección de artículos de la portada y, en cada artículo, su tema y sus minutos
 * de lectura, en español y en inglés, a partir de un solo archivo de datos.
 *
 * Uso, desde cualquier carpeta:
 *     node herramientas/indice-blog.js               # escribe los cambios
 *     node herramientas/indice-blog.js --comprobar   # solo comprueba; sale con 1 si algo falla
 *
 * Lee, de herramientas/blog/:
 *     datos.json          series, orden, temas, relaciones, lecturas de ayuda
 *     frases-es.json      frases cotidianas de cada lectura (también frases-en.json)
 *     seguridad.json      frases de crisis y violencia (no se enseñan)
 *     sinonimos.json      palabras que se tratan como la misma
 * y, de cada lectura publicada, su título, su descripción y su texto.
 *
 * Escribe:
 *     blog/index.html y en/blog/index.html, solo entre «<!-- generado: … -->» y «<!-- /generado: … -->»
 *     blog/buscador.json y en/blog/buscador.json
 *     index.html y en/index.html, solo entre las marcas «generado: temas»
 *     cada artículo: la etiqueta del tema, los minutos y el tema de los «relacionados» que no son de una serie
 *
 * Cómo se usa cada archivo y qué hacer con una lectura nueva: herramientas/README-blog.md
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const RAIZ = path.join(__dirname, '..');
const B = require('../js/buscador.js');
const comprobar = process.argv.includes('--comprobar');
const fallos = [], escribir = {};

const leer = r => fs.readFileSync(path.join(RAIZ, r), 'utf8');
const existe = r => fs.existsSync(path.join(RAIZ, r));
const json = r => JSON.parse(leer('herramientas/blog/' + r));
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const texto = h => h.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const huella = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

const D = json('datos.json'), SEG = json('seguridad.json'), SIN = json('sinonimos.json');
const PALABRAS_POR_MINUTO = 200;      // la misma medida que herramientas/maquetar-serie.py

const TXT = {
    es: {
        dir: 'blog', portada: 'index.html', min: 'min', deLectura: 'min de lectura', sesion: 'Cómo es una sesión', lecturas: n => n + (n === 1 ? ' lectura' : ' lecturas'),
        tipo: { serie: 'Serie', botiquin: 'Para el momento', articulo: 'Artículo', sesion: 'Artículo' },
        cifra: n => `${n} lecturas de libre acceso, ordenadas por lo que te pasa.`,
        meta: n => `${n} lecturas gratuitas de psicología contextual: ansiedad, miedo, tristeza, duelo, autoestima, crianza… Cuenta lo que te pasa y encuentra por dónde empezar.`,
        leer: 'Leer', cuentalo: '¿Qué te pasa? Cuéntalo aquí', ahora: '¿Te está pasando ahora mismo?',
        telefonos: 'Si hay peligro, llama al <a href="tel:112">112</a>. Si piensas en quitarte la vida, llama al <a href="tel:024">024</a>. Fuera de España, al número de emergencias de tu país.',
    },
    en: {
        dir: 'en/blog', portada: 'en/index.html', min: 'min', deLectura: 'min read', sesion: 'What a session is like', lecturas: n => n + (n === 1 ? ' reading' : ' readings'),
        tipo: { serie: 'Series', botiquin: 'For the moment', articulo: 'Article', sesion: 'Article' },
        cifra: n => `${n} free readings, organized by what you're going through.`,
        meta: n => `${n} free contextual psychology readings: anxiety, fear, sadness, grief, self-esteem, parenting… Say what's going on and find where to start.`,
        leer: 'Read', cuentalo: 'What\'s going on? Say it here', ahora: 'Is it happening to you right now?',
        telefonos: 'If there is danger, in Spain call <a href="tel:112">112</a>. If you are thinking of taking your life, in Spain call <a href="tel:024">024</a>. Elsewhere, call your local emergency number.',
    },
};

/* Los textos de ayuda. Salen de los que José Javier ya aprobó en los botiquines:
   no se cambian sin su sí. */
const AYUDA = {
    es: {
        crisis: ['Si piensas en quitarte la vida o en hacerte daño, llama ahora al <a href="tel:024">024</a>.',
            ['Es gratuito y atiende a cualquier hora, también a familiares y allegados.',
             'Si hay peligro inmediato, o ya has hecho algo que pone en riesgo tu vida, llama al <a href="tel:112">112</a> o pide que llamen por ti.',
             'Fuera de España, llama al número de emergencias del lugar donde estés.']],
        duelo: ['Si tú también piensas en quitarte la vida, llama ahora al <a href="tel:024">024</a>.',
            ['Es gratuito y atiende a cualquier hora, también a familiares y allegados.',
             'Si hay peligro inmediato, llama al <a href="tel:112">112</a>. Fuera de España, al número de emergencias del lugar donde estés.']],
        violencia: ['Si temes por tu seguridad, ponte a salvo y llama al <a href="tel:112">112</a> cuando puedas hacerlo sin más riesgo.',
            ['El <a href="tel:016">016</a> atiende las violencias contra las mujeres las 24 horas y no deja rastro en la factura (en el móvil puede quedar en el registro de llamadas, de donde se puede borrar).',
             'Si eres menor de edad, la Fundación ANAR atiende en el <a href="tel:900202010">900 20 20 10</a>, gratis y a cualquier hora.',
             'Si alguien revisa tu móvil, recuerda que esta página queda en el historial: puedes borrarla.',
             'Fuera de España, llama al número de emergencias de tu país.']],
        danar: ['Si crees que puedes hacer daño a alguien, apártate, deja que los demás se alejen y llama al <a href="tel:112">112</a>.',
            ['No esperes a comprobar si consigues calmarte.',
             'Si el impulso es hacerte daño a ti, llama al <a href="tel:024">024</a>.',
             'Fuera de España, llama al número de emergencias de tu país.']],
    },
    en: {
        crisis: ['If you are thinking of ending your life or harming yourself, get help now: in Spain, call <a href="tel:024">024</a>; elsewhere, call your local emergency number.',
            ['In Spain, 024 is free and answers at any hour. It also takes calls from relatives and loved ones.',
             'If there is immediate danger, or you have already done something that puts your life at risk, in Spain call <a href="tel:112">112</a>, or ask someone to call for you.']],
        duelo: ['If you too are thinking of ending your life, get help now: in Spain, call <a href="tel:024">024</a>; elsewhere, call your local emergency number.',
            ['In Spain, 024 is free and answers at any hour. It also takes calls from relatives and loved ones.',
             'If there is immediate danger, in Spain call <a href="tel:112">112</a>.']],
        violencia: ['If you fear for your safety, get to a safe place and call for help when you can do so without increasing the risk: in Spain, <a href="tel:112">112</a>; elsewhere, your local emergency number.',
            ['In Spain the <a href="tel:016">016</a> line deals with violence against women 24 hours a day and leaves no trace on the bill (the call may stay in your phone\'s call log, but you can delete it from there).',
             'If you are under 18, in Spain you can call Fundación ANAR at <a href="tel:900202010">900 20 20 10</a>, free and at any time.',
             'If someone checks your phone, remember that this page stays in the browsing history: you can delete it.']],
        danar: ['If you think you may hurt someone, step away, let the others leave and call for help: in Spain, <a href="tel:112">112</a>; elsewhere, your local emergency number.',
            ['Don\'t wait to see whether you can calm down.',
             'If the urge is to harm yourself, in Spain call <a href="tel:024">024</a>.']],
    },
};

// ---------- una lectura publicada
function lectura(dir, slug) {
    const h = leer(`${dir}/${slug}.html`);
    const cuerpo = (h.match(/<article class="article-body">([\s\S]*?)<\/article>/) || [])[1];
    const h1 = (h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    if (!cuerpo || !h1) { fallos.push(`${dir}/${slug}.html: no se encuentra el título o el cuerpo`); return null; }
    const plano = texto(cuerpo.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/(p|li|h\d|div|td|th)>/g, ' $&'));
    return {
        slug, titulo: texto(h1), plano, html: h,
        titulillos: [...cuerpo.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map(m => texto(m[1])),
        minutos: Math.max(1, Math.round(plano.split(' ').length / PALABRAS_POR_MINUTO)),
    };
}

// ---------- comprobaciones de los datos
function revisarDatos() {
    const ids = D.series.map(s => s.id), temas = D.temas.map(t => t.id), todas = D.series.flatMap(s => s.lecturas);
    const repes = todas.filter((x, i) => todas.indexOf(x) !== i);
    if (repes.length) fallos.push(`datos.json: lecturas repetidas: ${repes}`);
    if (new Set(ids).size !== ids.length) fallos.push('datos.json: dos series con el mismo «id»');
    const publicadas = fs.readdirSync(path.join(RAIZ, 'blog')).filter(f => f.endsWith('.html') && f !== 'index.html' && !leer('blog/' + f).includes('http-equiv="refresh"')).map(f => f.slice(0, -5));
    publicadas.filter(p => !todas.includes(p)).forEach(p => fallos.push(`blog/${p}.html no está en herramientas/blog/datos.json`));
    todas.filter(p => !publicadas.includes(p)).forEach(p => fallos.push(`datos.json: blog/${p}.html no existe o es una redirección`));
    D.temas.forEach(t => t.series.filter(x => !ids.includes(x)).forEach(x => fallos.push(`datos.json: el tema «${t.id}» nombra una serie que no existe: ${x}`)));
    D.series.forEach(s => {
        if (s.tipo === 'sesion') { if (s.tema) fallos.push(`datos.json: «${s.id}» no lleva tema`); }
        else if (!temas.includes(s.tema)) fallos.push(`datos.json: la serie «${s.id}» no tiene un tema válido`);
        else if (!D.temas.find(t => t.id === s.tema).series.includes(s.id)) fallos.push(`datos.json: el tema «${s.tema}» no incluye su serie «${s.id}»`);
        (s.relacionadas || []).filter(x => !ids.includes(x) || x === s.id).forEach(x => fallos.push(`datos.json: «${s.id}» tiene una relacionada que no vale: ${x}`));
        if (s.lecturas.some(l => existe(`en/blog/${l}.html`)) && !s.en) fallos.push(`datos.json: a «${s.id}» le falta el nombre en inglés`);
    });
    [...Object.values(D.ayuda).flat(), ...D.suena, ...D.ahora.map(a => a.lectura)].filter(l => !todas.includes(l)).forEach(l => fallos.push(`datos.json: lectura elegida a mano que no existe: ${l}`));
}

// ---------- el índice del buscador
function indice(idi, series, L) {
    const frases = json(`frases-${idi}.json`), v = [], num = {};
    const id = w => { if (num[w] === undefined) { num[w] = v.length; v.push(w); } return num[w]; };
    const lista = series.flatMap(s => s.lecturas), f = [];
    const nombres = [...lista, ...Object.keys(SEG[idi]).map(k => '#' + k)];
    const meter = (l, escrita, s) => { const t = [...new Set(B.trozos(s, idi))]; if (t.length) f.push([l, escrita, ...t.map(id)]); };
    lista.forEach((slug, l) => {
        const a = L[slug], mias = frases[slug] || [];
        if (mias.length < 9) fallos.push(`frases-${idi}.json: «${slug}» tiene ${mias.length} frases; hacen falta entre 10 y 20`);
        mias.forEach(s => {
            meter(l, 1, s);
            const av = B.aviso(s, idi);
            if (av) fallos.push(`frases-${idi}.json: «${s}» (${slug}) es de «${av}»: la responde la ayuda, no el buscador. Cámbiala`);
        });
        // El título, por sus dos mitades, y lo que se dice entre comillas en el texto
        a.titulo.split(/[:?]\s+/).forEach(s => meter(l, 1, s));
        const citas = new Set();
        for (const m of a.plano.matchAll(idi === 'es' ? /«([^«»]{10,80})»/g : /"([^"]{10,80})"/g)) citas.add(m[1]);
        [...citas].filter(s => /\b(me|mi|mis|yo|no|estoy|soy|tengo|puedo|voy|he|i|my|i'm|can't|don't)\b/i.test(s)).slice(0, 14).forEach(s => meter(l, 0, s));
    });
    Object.entries(SEG[idi]).forEach(([k, ss], i) => ss.forEach(s => meter(lista.length + i, 1, s)));
    Object.keys(frases).filter(s => !lista.includes(s)).forEach(s => fallos.push(`frases-${idi}.json: «${s}» no es una lectura publicada`));

    // Las palabras que distinguen el texto de cada lectura
    const cuentas = lista.map(slug => {
        const c = {}, a = L[slug];
        const sumar = (s, n) => B.trozos(s, idi).forEach(w => { if (w[0] !== '=' && w.length > 2 && !/^\d/.test(w)) c[w] = (c[w] || 0) + n; });
        sumar(a.plano, 1); a.titulillos.forEach(s => sumar(s, 3)); sumar(a.titulo, 4);
        return c;
    });
    const df = {};
    cuentas.forEach(c => Object.keys(c).forEach(w => { df[w] = (df[w] || 0) + 1; }));
    const t = cuentas.map(c => Object.entries(c).map(([w, n]) => [w, Math.log(1 + n) * Math.log(1 + lista.length / df[w])])
        .filter(x => c[x[0]] > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 36)
        .flatMap(([w, p], _, todo) => [id(w), Math.max(1, Math.round(9 * p / todo[0][1]))]));
    const s = SIN[idi].map(g => [...new Set(g.split(' ').flatMap(w => B.trozos(w, idi)))].filter(w => num[w] !== undefined)).filter(g => g.length > 1);
    const g = lista.map(slug => series.findIndex(x => x.lecturas.includes(slug)));
    return JSON.stringify({ i: idi, l: nombres, g, v, f, t, s });
}

// ---------- cada artículo: su tema, que enlaza a la página del blog, y sus minutos
function articulos(idi, L) {
    const T = TXT[idi];
    const temaDe = slug => {
        const s = D.series.find(x => x.lecturas.includes(slug));      // todas: un «relacionado» inglés puede llevar a una lectura que solo está en español
        return !s ? null : s.tipo === 'sesion' ? ['sesion', T.sesion] : [s.tema, D.temas.find(t => t.id === s.tema)[idi].nombre];
    };
    Object.values(L).forEach(({ slug, minutos, html }) => {
        const ruta = `${T.dir}/${slug}.html`, [ancla, nombre] = temaDe(slug);
        const poner = (que, re, nuevo) => {
            const n = (html.match(re) || []).length;
            if (n !== 1) fallos.push(`${ruta}: ${que} aparece ${n} veces; tiene que haber una`);
            html = html.replace(re, () => nuevo);
        };
        poner('la etiqueta del tema', /<(span|a) class="article-category"[^>]*>[\s\S]*?<\/\1>/g, `<a class="article-category" href="index.html#${ancla}">${esc(nombre)}</a>`);
        poner('el tiempo de lectura', /<span class="reading-time">[\s\S]*?<\/span>/g, `<span class="reading-time">${minutos} ${T.deLectura}</span>`);
        // Los «relacionados» de una serie dicen «Serie: …»; los demás, el tema de la lectura a la que llevan
        html = html.replace(/(<a href="([^"#]+)\.html" class="related-card"[^>]*>(?:<!--.*?-->)?\s*<div class="related-card-category">)(?!Serie: |Series: )[^<]*(<\/div>)/g, (todo, a, destino, b) => {
            const t = temaDe(destino.replace(/^.*\//, ''));
            return t ? a + esc(t[1]) + b : todo;
        });
        escribir[ruta] = html;
    });
}

// ---------- la página
function pagina(idi) {
    const T = TXT[idi], dir = T.dir, L = {};
    const series = D.series.map(s => ({ ...s, lecturas: s.lecturas.filter(l => existe(`${dir}/${l}.html`)) })).filter(s => s.lecturas.length);
    series.forEach(s => s.lecturas.forEach(l => { L[l] = lectura(dir, l); }));
    if (Object.values(L).some(x => !x)) return;
    const n = Object.keys(L).length, porId = Object.fromEntries(series.map(s => [s.id, s]));
    const temas = D.temas.map(t => ({ ...t, series: t.series.filter(x => porId[x]) })).filter(t => t.series.length);
    const serieDe = l => series.find(s => s.lecturas.includes(l));
    const corto = s => s[idi].nombre.split(/:\s/)[0];
    const enlace = l => `<a href="${l}.html">${esc(L[l].titulo)}</a>`;

    const ficha = (s, abierta) => {
        const nombre = esc(s[idi].nombre), desc = esc(s[idi].descripcion);
        if (s.lecturas.length === 1) {
            const l = s.lecturas[0];
            return `                <article class="bl-serie bl-suelta">
                    <p class="bl-tipo">${T.tipo.articulo} · ${L[l].minutos} ${T.min}</p>
                    <h3>${enlace(l)}</h3>
                    <p>${desc}</p>
                </article>`;
        }
        return `                <details class="bl-serie"${abierta ? ' open' : ''}>
                    <summary>
                        <span class="bl-tipo">${T.tipo[s.tipo]} · ${T.lecturas(s.lecturas.length)}</span>
                        <h3>${nombre}</h3>
                        <span class="bl-desc">${desc}</span>
                    </summary>
                    <ol>
${s.lecturas.map(l => `                        <li>${enlace(l)} <small>${L[l].minutos} ${T.min}</small></li>`).join('\n')}
                    </ol>
                </details>`;
    };
    const aviso = k => `        <template id="ayuda-${k}">
            <div class="bl-aviso" role="alert">
                <strong>${AYUDA[idi][k][0]}</strong>
${AYUDA[idi][k][1].map(p => `                <p>${p}</p>`).join('\n')}
            </div>
            <ul class="bl-elegidas">
${D.ayuda[k].filter(l => L[l]).map(l => `                <li data-lectura="${l}"></li>`).join('\n')}
            </ul>
        </template>`;
    // «frase»: pregunta → la frase y lo que viene detrás
    const partes = t => { const m = t.match(/^(?:«(.+?)»|"(.+?)")(?:, (?:«.+?»|".+?"))?[.:]?\s*(.*)$/); if (!m) { fallos.push(`«suena»: el título no empieza por una frase: ${t}`); return [t, '']; } return [m[1] || m[2], m[3].replace(/^([¿"«]?)(.)/, (_, a, b) => a + b.toUpperCase())]; };
    const suena = D.suena.filter(l => L[l]);
    const indiceJson = indice(idi, series, L);
    const sesion = series.find(s => s.tipo === 'sesion');

    const bloques = {
        descripcion: `<meta name="description" content="${esc(T.meta(n))}">\n    <meta property="og:description" content="${esc(T.meta(n))}">`,
        cifra: `<p class="bl-cifra">${T.cifra(n)}</p>`,
        telefonos: `        <template id="bl-telefonos"><p class="bl-telefonos">${T.telefonos}</p></template>`,
        ayuda: Object.keys(D.ayuda).map(aviso).join('\n'),
        ahora: `            <ul>
${D.ahora.filter(a => L[a.lectura]).map(a => `                <li><a href="${a.lectura}.html">${esc(a[idi])}</a></li>`).join('\n')}
            </ul>
            <p>${T.telefonos}</p>`,
        rejilla: `            <ul class="bl-rejilla">
${temas.map(t => `                <li><a href="#${t.id}"><b>${esc(t[idi].nombre)}</b>${t[idi].linea ? `<i>${esc(t[idi].linea)}</i>` : ''}<span>${T.lecturas(t.series.reduce((a, x) => a + porId[x].lecturas.length, 0))}</span></a></li>`).join('\n')}
            </ul>`,
        temas: temas.map(t => `        <section class="bl-tema" id="${t.id}" aria-labelledby="t-${t.id}">
            <h2 id="t-${t.id}" tabindex="-1">${esc(t[idi].nombre)}</h2>
${t[idi].linea ? `            <p class="bl-linea">${esc(t[idi].linea)}</p>\n` : ''}            <div class="bl-series">
${t.series.map((x, i) => ficha(porId[x], i === 0)).join('\n')}
            </div>
        </section>`).join('\n'),
        suena: `            <ul class="bl-frases" id="bl-frases">
${suena.map((l, i) => { const [p, q] = partes(L[l].titulo), c = idi === 'es' ? ['«', '»'] : ['“', '”']; return `                <li${i ? ' hidden' : ''}><p class="bl-frase">${c[0]}${esc(p)}${c[1]}</p><p class="bl-pregunta">${esc(q)}</p><a href="${l}.html">${T.leer}</a></li>`; }).join('\n')}
            </ul>`,
        sesion: sesion ? `            <p class="bl-tipo">${T.tipo.articulo} · ${L[sesion.lecturas[0]].minutos} ${T.min}</p>
            <h2>${enlace(sesion.lecturas[0])}</h2>
            <p>${esc(sesion[idi].descripcion)}</p>` : '',
    };

    const rellenar = (ruta, bloques) => {
        let h = leer(ruta);
        for (const [k, v] of Object.entries(bloques)) {
            const re = new RegExp(`(<!-- generado: ${k} -->\\n)[\\s\\S]*?([ ]*<!-- /generado: ${k} -->)`);
            if (!re.test(h)) { fallos.push(`${ruta}: falta el hueco «<!-- generado: ${k} -->»`); continue; }
            h = h.replace(re, (_, a, b) => a + (/^\s/.test(v) || !v ? v : '    ' + v) + '\n' + b);
        }
        return h;
    };
    // La sección de artículos de la portada
    escribir[T.portada] = rellenar(T.portada, {
        temas: `            <p class="blog-cifra">${T.cifra(n)}</p>
            <a class="blog-busca" href="blog/index.html#buscador"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>${esc(T.cuentalo)}</a>
            <ul class="blog-temas">
${temas.map(t => `                <li><a href="blog/index.html#${t.id}"><b>${esc(t[idi].nombre)}</b>${t[idi].linea ? `<i>${esc(t[idi].linea)}</i>` : ''}</a></li>`).join('\n')}
            </ul>
            <p class="blog-ahora"><a href="blog/index.html#ahora">${esc(T.ahora)}&nbsp;→</a></p>`,
    });
    articulos(idi, L);

    const ruta = `${dir}/index.html`;
    let h = rellenar(ruta, bloques);
    h = h.replace(/data-indice="[^"]*"/, `data-indice="buscador.json?v=${huella(indiceJson)}"`);
    escribir[ruta] = h;
    escribir[`${dir}/buscador.json`] = indiceJson + '\n';
    return { n, temas: temas.length, kb: Math.round(indiceJson.length / 1024) };
}

revisarDatos();
const r = {};
if (!fallos.length) for (const i of ['es', 'en']) r[i] = pagina(i);
let cambiadas = 0;
if (!fallos.length || comprobar) for (const [ruta, t] of Object.entries(escribir)) {
    if (existe(ruta) && leer(ruta) === t) continue;
    if (comprobar) fallos.push(`${ruta}: sin poner al día (node herramientas/indice-blog.js)`);
    else { fs.writeFileSync(path.join(RAIZ, ruta), t); cambiadas++; }
}
fallos.forEach(f => console.log('✗ ' + f));
if (fallos.length && !comprobar) console.log('No se ha escrito nada.');
for (const i in r) if (r[i]) console.log(`${i.toUpperCase()}: ${r[i].n} lecturas en ${r[i].temas} temas; índice del buscador, ${r[i].kb} KB`);
console.log(`${cambiadas} archivos cambiados, ${fallos.length} fallos`);
process.exit(fallos.length ? 1 : 0);
