#!/usr/bin/env node
/**
 * lecturas.js — Monta todas las lecturas del blog, en español y en inglés.
 *
 * Uso, desde cualquier carpeta:
 *     node herramientas/lecturas.js               # escribe los cambios
 *     node herramientas/lecturas.js --comprobar   # solo comprueba; sale con 1 si algo falla
 *
 * De cada página se conservan el título, el subtítulo, el texto y los datos para Google
 * (title, descripciones, imagen al compartir y JSON-LD). Todo lo demás lo escribe este script:
 * menú, tema, serie, autor, minutos, índice, siguiente lectura, contacto, otras series,
 * compartir, pie y cookies. **No se edita a mano en las páginas: se cambia aquí y se ejecuta.**
 *
 * De dónde sale cada cosa:
 *     herramientas/blog/datos.json       series, orden, temas, relacionadas, año de la revisión y
 *                                        «otras»: lecturas elegidas a mano para el final de una lectura
 *     herramientas/blog/contacto.json    las lecturas con su propia frase de contacto
 *     herramientas/navegacion.js         a dónde lleva cada lectura
 *     herramientas/lectura-cuerpo.js     cómo se prepara el texto, sin cambiar una palabra
 *     css/articulo.css y js/articulo.js  el aspecto y el comportamiento
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { navegacion, DIR, RAIZ } = require('./navegacion.js');
const { preparar, botones, plano } = require('./lectura-cuerpo.js');
const comprobar = process.argv.includes('--comprobar');
const SITIO = 'https://josejavieraznarez.com/';
const PALABRAS_POR_MINUTO = 200;      // la misma medida que indice-blog.js

const leer = r => fs.readFileSync(path.join(RAIZ, r), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const D = JSON.parse(leer('herramientas/blog/datos.json')), CONTACTO = JSON.parse(leer('herramientas/blog/contacto.json'));
const version = r => `/${r}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(RAIZ, r))).digest('hex').slice(0, 10)}`;
const REC = Object.fromEntries(['css/comun.css', 'css/articulo.css', 'js/tema.js', 'js/comun.js', 'js/articulo.js'].map(r => [r, version(r)]));

const TXT = {
    es: {
        raiz: '../', saltar: 'Saltar al contenido', volver: 'index.html', sesion: 'Cómo es una sesión',
        menu: [['como-trabajo.html', 'Cómo trabajo'], ['sobre-mi.html', 'Sobre mí'], ['index.html#servicios', 'Servicios'], ['', 'Blog']], contactar: 'Contactar', abrir: 'Abrir menú',
        instagram: 'https://www.instagram.com/jjaznarez.psicologo/', otro: ['EN', 'en', '../en/blog/', 'English version'],
        aa: 'Tamaño de letra, apariencia y lectura inmersiva', letra: 'Tamaño de la letra', letras: ['Normal', 'Grande', 'Mayor'], apariencia: 'Apariencia', modos: ['Auto', 'Claro', 'Oscuro'],
        inmersiva: 'Lectura inmersiva', salir: 'Salir de la lectura inmersiva',
        serie: n => `Serie «${n.replace(/^«(.*)»$/, '$1')}»`, de: (a, b) => `${a} de ${b}`, aqui: 'Estás aquí', lista: n => `Ver las ${n} lecturas de la serie`, laSerie: 'La serie',
        colegiado: 'Psicólogo colegiado', min: 'min de lectura', m: 'min', indice: 'En esta lectura',
        siguiente: 'Siguiente lectura', seguir: 'Seguir leyendo', completa: 'Serie completa', relacionada: 'Serie relacionada', relacionado: 'Artículo relacionado', empezar: 'Empezar a leer',
        contacto: ['¿Te ha resonado este artículo?', 'Si algo de lo que has leído conecta con lo que estás viviendo, puedes escribirme. Un mensaje corto es suficiente.'],
        cred: 'Soy José Javier Aznárez Barrio, psicólogo colegiado (COP-N-02089), con Máster en Terapias Contextuales y miembro de la ACBS.', conoceme: 'Conóceme',
        whatsapp: 'Escríbeme por WhatsApp', wa: 'https://wa.me/34628301511?text=Hola%20Jos%C3%A9%20Javier%2C%20vengo%20desde%20tu%20web%20y%20me%20gustar%C3%ADa%20hacerte%20una%20consulta.', flotante: 'Contactar por WhatsApp',
        // El precio está también en otras páginas: la lista de sitios, en la guía del proyecto
        precio: 'Escribir no implica iniciar terapia. Si decides empezar, la primera sesión es por videollamada: 60 minutos, 63€.', sinPrecio: 'Escribir no implica iniciar terapia.', trabajo: 'Cómo trabajo', foto: 'José Javier Aznárez, psicólogo contextual',
        otras: 'Si lo tuyo va por otro lado', compartir: '¿Le vendría bien a alguien que conoces?', enviar: 'Enviar por WhatsApp', copiar: 'Copiar enlace', copiado: 'Enlace copiado', pdf: 'Guardar en PDF',
        cole: 'Psicólogo colegiado · COP-N-02089', pie: [['aviso-legal.html', 'Aviso Legal'], ['aviso-legal.html#politica-privacidad', 'Política de Privacidad'], ['consentimiento-tarifas.html', 'Consentimiento y Tarifas']],
        legal: 'Mis servicios no constituyen atención clínica ni sanitaria, y no incluyen diagnóstico ni tratamiento de trastornos o patologías psicológicas, conforme a la Ley 44/2003 de Ordenación de las Profesiones Sanitarias y al Código Deontológico del Psicólogo en España.',
        cookies: ['Aviso de cookies', 'Uso cookies de análisis (Google Analytics) para entender qué contenidos resultan más útiles. Solo se activan si las aceptas; si las rechazas, la web funciona exactamente igual.', '/aviso-legal.html#cookies', 'Más información', 'Rechazar', 'Aceptar'],
        titulo: /^(«.+?»(?:, «.+?»)?)(\s*[:.]\s*)(.+)$/,
    },
    en: {
        raiz: '../', saltar: 'Skip to content', volver: 'index.html', sesion: 'What a session is like',
        menu: [['como-trabajo.html', 'How I work'], ['sobre-mi.html', 'About me'], ['index.html#servicios', 'Services'], ['', 'Blog']], contactar: 'Contact', abrir: 'Open menu',
        instagram: 'https://www.instagram.com/jjaznarez.psychologist/', otro: ['ES', 'es', '../../blog/', 'Versión en español'],
        aa: 'Text size, appearance and immersive reading', letra: 'Text size', letras: ['Normal', 'Large', 'Larger'], apariencia: 'Appearance', modos: ['Auto', 'Light', 'Dark'],
        inmersiva: 'Immersive reading', salir: 'Exit immersive reading',
        serie: n => `Series "${n.replace(/^"(.*)"$/, '$1')}"`, de: (a, b) => `${a} of ${b}`, aqui: 'You are here', lista: n => `See the ${n} readings in the series`, laSerie: 'The series',
        colegiado: 'Registered psychologist', min: 'min read', m: 'min', indice: 'In this reading',
        siguiente: 'Next reading', seguir: 'Keep reading', completa: 'End of the series', relacionada: 'Related series', relacionado: 'Related article', empezar: 'Start reading', soloEspanol: 'The rest of this series is only in Spanish.',
        contacto: ['Did this article resonate with you?', 'If something you have read connects with what you are going through, you can write to me. A short message is enough.'],
        cred: "I'm José Javier Aznárez Barrio, a registered psychologist in Spain (COP-N-02089), with a Master's in Contextual Therapies and a member of the ACBS.", conoceme: 'More about me',
        whatsapp: 'Message me on WhatsApp', wa: 'https://wa.me/34628301511?text=Hi%20Jos%C3%A9%20Javier%2C%20I%27m%20reaching%20out%20from%20your%20website%20and%20would%20like%20to%20ask%20you%20something.', flotante: 'Contact via WhatsApp',
        precio: "Writing to me doesn't mean starting therapy. If you decide to start, the first session is by video call, in Spanish: 60 minutes, €63.", sinPrecio: "Writing to me doesn't mean starting therapy. Sessions are in Spanish.", trabajo: 'How I work', foto: 'José Javier Aznárez, contextual psychologist',
        otras: "If you're going through something else", compartir: 'Do you know someone this could help?', enviar: 'Send on WhatsApp', copiar: 'Copy link', copiado: 'Link copied', pdf: 'Save as PDF',
        cole: 'Registered psychologist · COP-N-02089', pie: [['aviso-legal.html', 'Legal Notice'], ['aviso-legal.html#politica-privacidad', 'Privacy Policy'], ['consentimiento-tarifas.html', 'Consent and Fees']],
        legal: 'My services do not constitute clinical or healthcare services, and do not include diagnosis or treatment of psychological disorders or pathologies, in accordance with Spanish Law 44/2003 on the Regulation of Healthcare Professions and the Code of Ethics of the Psychologist in Spain.',
        cookies: ['Cookie notice', 'I use analytics cookies (Google Analytics) to understand which content is most helpful. They are only set if you accept; if you decline, the site works exactly the same.', '/en/aviso-legal.html#cookies', 'More information', 'Decline', 'Accept'],
        titulo: /^("[^"]+"(?:,? "[^"]+")?)(\s*[:.]\s*|\s+)(.+)$/,
    },
};

// «frase»: pregunta → [frase, separación, pregunta]. El h1 lleva los tres: el título no pierde ni una letra
function mitades(t, idioma) {
    const m = t.match(TXT[idioma].titulo) || t.match(/^([^:«»"]{8,})(: )(.+)$/);
    return m ? [m[1], m[2], m[3]] : [t, '', ''];
}
const corto = nombre => nombre.split(/:\s/)[0];
const inicial = s => s.replace(/^([¿¡"“«(]*)(\S)/, (_, a, b) => a + b.toUpperCase());

// ---------- lo que se conserva de la página
function partes(ruta) {
    const h = leer(ruta);
    const uno = (re, que) => {
        const r = [...h.matchAll(re)];
        if (r.length !== 1) throw new Error(`${ruta}: ${que} aparece ${r.length} veces; tiene que haber uno`);
        return r[0][1];
    };
    const sub = h.match(/<(p|h2) class="article-subtitle">([\s\S]*?)<\/\1>/), ahora = h.match(/<!-- ahora -->([\s\S]*?)<!-- \/ahora -->/);
    const h1 = uno(/<h1[^>]*>([\s\S]*?)<\/h1>/g, 'el título');
    if (/<(?!span|\/span)/.test(h1)) throw new Error(`${ruta}: el título lleva etiquetas dentro`);
    return {
        title: uno(/<title>([\s\S]*?)<\/title>/g, '<title>'),
        meta: Object.fromEntries([['description', 'name="description"'], ['ogTitulo', 'property="og:title"'], ['ogDescripcion', 'property="og:description"'], ['ogImagen', 'property="og:image"'], ['ogAlt', 'property="og:image:alt"']]
            .map(([k, a]) => [k, uno(new RegExp(`<meta ${a} content="([^"]*)"`, 'g'), a)])),
        ld: uno(/(<script type="application\/ld\+json">[\s\S]*?<\/script>)/g, 'el JSON-LD'),
        titulo: plano(h1), subtitulo: sub ? sub[2].trim() : '',
        cuerpo: (ahora ? '\n\n        ' + ahora[1] : '') + uno(/<article class="article-body">([\s\S]*?)<\/article>/g, 'el texto'),
    };
}

// Las tres fuentes de la primera pantalla. Van aquí, y no en el <head>, para que no le quiten sitio a los
// estilos: medido el 24-12-2026, así la página se ve tan pronto como antes. Los scripts, al final, por lo mismo.
const FUENTES = ['playfair-400-v40', 'lora-v37', 'work-sans-v24'].map(f => `    <link rel="preload" href="/fuentes/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
const icono = n => `<i class="ico ico-${n}" aria-hidden="true"></i>`;

function montar(idioma, slug, L, nav) {
    const T = TXT[idioma], a = L[slug], x = nav[slug], serie = D.series.find(s => s.lecturas.includes(slug)), dir = DIR[idioma];
    const botiquin = serie.tipo === 'botiquin', c = a.cuerpo, url = `${SITIO}${dir}/${slug}.html`;
    const tema = s => s.tipo === 'sesion' ? ['sesion', T.sesion] : [s.tema, D.temas.find(t => t.id === s.tema)[idioma].nombre];
    const [ancla, nombreTema] = tema(serie), [q, sep, p] = mitades(a.titulo, idioma);
    const hay = l => !!L[l], ls = serie.lecturas.filter(hay), enSerie = ls.length > 1;
    const total = serie.lecturas.length, k = x.parte;
    const lista = `<ol>${ls.map(l => l === slug ? `<li><b aria-current="page">${nav[l].parte}. ${T.aqui}</b></li>` : `<li><a href="${l}.html">${nav[l].parte}. ${esc(L[l].titulo)}</a></li>`).join('')}</ol>`;
    const barra = `<span class="barra" aria-hidden="true">${ls.map(l => l === slug ? '<i class="es"></i>' : nav[l].parte < k ? '<i class="ya"></i>' : '<i></i>').join('')}</span>`;
    const indice = c.indice.length > 1 ? `<ol>${c.indice.map(([i, t]) => `<li><a href="#${i}">${esc(t)}</a></li>`).join('')}</ol>` : '';
    const anio = Object.entries(D.revision.revisadas).filter(([, v]) => v.includes(slug)).map(([y]) => y).sort().pop() || D.revision.anio;
    const hreflang = fs.existsSync(path.join(RAIZ, 'en/blog', slug + '.html'));

    // Arriba del todo, solo en los botiquines
    const urgente = botiquin ? `        <div class="urgente">
            ${c.ahora ? `<!-- ahora -->${c.ahora}<!-- /ahora -->\n            ` : ''}${botones(c.ahora + c.html, idioma, '            ', undefined, 'corto016')}
        </div>\n` : '';

    // El final: la serie y la siguiente lectura
    const tarjeta = (l, rotulo, titulo, accion) => {
        const [t1, , t2] = mitades(titulo, idioma);
        return `            <a class="siguiente" href="${l}.html"><small>${rotulo}</small><span class="titulo">${esc(t1)}</span>${t2 ? `<span class="resto">${esc(inicial(t2))}</span>` : ''}<u>${accion}</u></a>`;
    };
    const rel = x.relacionada;
    const final = `    <section class="serie-final"${enSerie ? ` aria-label="${T.laSerie}"` : ''}>
${enSerie ? `            <div class="serie-linea"><span>${esc(T.serie(corto(serie[idioma].nombre)))}</span><b>${x.siguiente ? T.de(k, total) : T.completa}</b></div>\n            ${barra}\n` : ''}${x.estado === 'sin-traducir' ? `            <p>${T.soloEspanol}</p>\n` : ''}${x.siguiente
        ? tarjeta(x.siguiente, `${T.siguiente} · ${L[x.siguiente].minutos} ${T.m}`, L[x.siguiente].titulo, T.seguir)
        : tarjeta(rel.lectura, rel.serie ? T.relacionada : T.relacionado, rel.titulo.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), T.empezar)}
${enSerie ? `            <details><summary>${T.lista(ls.length)}<i class="mas"></i></summary>${lista}</details>\n` : ''}    </section>`;

    const suya = (CONTACTO[idioma] || {})[slug] || T.contacto;
    const autor = `    <aside class="autor" id="autor">
        <div>
            <img src="/autor.webp" alt="${T.foto}" width="200" height="200" loading="lazy">
            <h2>${esc(suya[0])}</h2>
${suya.slice(1).map(t => `            <p>${esc(t)}</p>`).join('\n')}
            <a class="btn-whatsapp" href="${T.wa}" target="_blank" rel="noopener">${icono('wa')}${T.whatsapp}</a>
            <p class="menor">${botiquin ? T.sinPrecio : T.precio} <a href="${T.raiz}como-trabajo.html">${T.trabajo}</a></p>
            <p class="cred">${T.cred} <a href="${T.raiz}sobre-mi.html">${T.conoceme}</a></p>
        </div>
    </aside>`;

    // Lecturas de otras series: las elegidas a mano o la primera de cada relacionada, sin repetir la que ya se propone
    const mano = (D.otras || {})[slug];
    const otras = (mano || (serie.relacionadas || []).map(r => D.series.find(s => s.id === r).lecturas.find(hay)))
        .filter(l => l && hay(l) && l !== (x.siguiente ? null : rel.lectura)).slice(0, 3);
    const bloqueOtras = otras.length ? `    <section class="otras">
        <h2>${T.otras}</h2>
        <div>
${otras.map(l => `            <a href="${l}.html"><small>${esc(tema(D.series.find(s => s.lecturas.includes(l)))[1])} · ${L[l].minutos} ${T.m}</small><span class="titulo">${esc(L[l].titulo)}</span></a>`).join('\n')}
        </div>
    </section>` : '';
    const compartir = `    <section class="compartir">
        <p>${T.compartir}</p>
        <div><a class="boton" id="share-whatsapp" href="https://wa.me/?text=${encodeURIComponent(a.titulo + ' ' + url)}" target="_blank" rel="noopener">${T.enviar}</a><button type="button" class="boton" id="share-copy" data-url="${url}" data-listo="${T.copiado}">${T.copiar}</button><button type="button" class="boton" id="share-pdf">${T.pdf}</button></div>
        <output aria-live="polite"></output>
    </section>`;

    const m = a.meta;
    return `<!DOCTYPE html>
<html lang="${idioma}">
<head>
    <!-- Esta página la monta herramientas/lecturas.js. A mano, solo el título, el subtítulo, el texto y los datos para Google. -->
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${a.title}</title>
    <meta name="description" content="${m.description}">
    <link rel="canonical" href="${url}">
${hreflang ? `    <link rel="alternate" hreflang="es" href="${SITIO}blog/${slug}.html">
    <link rel="alternate" hreflang="en" href="${SITIO}en/blog/${slug}.html">
    <link rel="alternate" hreflang="x-default" href="${SITIO}blog/${slug}.html">\n` : ''}    <meta property="og:title" content="${m.ogTitulo}">
    <meta property="og:description" content="${m.ogDescripcion}">
    <meta property="og:type" content="article">
    <meta name="twitter:card" content="summary_large_image">
    <meta property="og:image" content="${m.ogImagen}">
    <meta property="og:image:alt" content="${m.ogAlt}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    ${a.ld}
    <link rel="stylesheet" href="${REC['css/comun.css']}">
    <link rel="stylesheet" href="${REC['css/articulo.css']}">
    <script src="${REC['js/tema.js']}"></script>
    <link rel="icon" type="image/png" href="/favicon-32.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
</head>
<body class="lectura${botiquin ? ' botiquin' : ''}">
    <a class="skip-link" href="#contenido">${T.saltar}</a>
    <div class="avance" aria-hidden="true"></div>

    <nav id="navbar">
        <div class="nav-inner">
            <a href="${T.raiz}index.html" class="nav-brand"><img src="/logo-nav.png" alt="" width="32" height="32">José Javier Aznárez</a>
            <ul class="nav-links">
${T.menu.map(([u, t]) => `                <li><a href="${u ? T.raiz + u : 'index.html'}"${u ? '' : ' class="active"'}>${t}</a></li>`).join('\n')}
                <li><a class="red" href="${T.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icono('ig')}</a></li>
                <li><a class="red" href="https://www.tiktok.com/@jjaznarez.psicologo" target="_blank" rel="noopener" aria-label="TikTok">${icono('tt')}</a></li>
${hreflang ? `                <li><a class="idioma" href="${T.otro[2]}${slug}.html" hreflang="${T.otro[1]}" lang="${T.otro[1]}" aria-label="${T.otro[3]}">${T.otro[0]}</a></li>\n` : ''}                <li><a href="${T.raiz}index.html#contacto" class="nav-cta">${T.contactar}</a></li>
            </ul>
            <button type="button" class="hamburger" id="hamburger-btn" aria-label="${T.abrir}" aria-expanded="false"><span></span><span></span><span></span></button>
        </div>
    </nav>

${FUENTES}
    <header class="article-header">
        <div class="ancho">
${urgente}        <div class="miga">
            <a class="article-category" href="index.html#${ancla}">${esc(nombreTema)}</a>
            <button type="button" class="aa" id="aa" aria-expanded="false" aria-controls="ajustes" aria-label="${T.aa}">Aa</button>
        </div>
        <div class="ajustes" id="ajustes" hidden>
            <p>${T.letra}</p><div>${['1', '1.12', '1.25'].map((v, i) => `<button type="button" data-letra="${v}">${T.letras[i]}</button>`).join('')}</div>
            <p>${T.apariencia}</p><div>${['auto', 'claro', 'oscuro'].map((v, i) => `<button type="button" data-modo="${v}">${T.modos[i]}</button>`).join('')}</div>
            <button type="button" class="inmersiva" id="immersive-toggle" aria-pressed="false" data-salir="${T.salir}">${T.inmersiva}</button>
        </div>
${enSerie ? `        <details class="serie" id="indice-serie"><summary><span class="serie-linea"><span>${esc(T.serie(corto(serie[idioma].nombre)))}</span><b>${T.de(k, total)}</b><i class="mas"></i></span>${barra}</summary>${lista}</details>\n` : ''}        <h1 id="contenido"${q.length > 58 ? ' class="largo"' : ''}>${esc(q)}${p ? `<span class="sep">${sep}</span><span class="resto">${esc(p)}</span>` : ''}</h1>
${a.subtitulo ? `        <p class="article-subtitle">${a.subtitulo}</p>\n` : ''}        <div class="quien"><img src="/autor.webp" alt="" width="52" height="52" loading="lazy"><div><a href="${T.raiz}sobre-mi.html">José Javier Aznárez Barrio</a><span>${T.colegiado} · <span class="reading-time">${a.minutos} ${T.min}</span></span><span>${D.revision[idioma]}: ${anio}</span></div></div>
${indice ? `        <details class="indice-movil"><summary>${T.indice}<i class="mas"></i></summary>${indice}</details>\n` : ''}        </div>
    </header>

    <main>
    <div class="cuerpo">
${indice ? `    <nav class="indice" aria-label="${T.indice}"><div>${indice}</div></nav>\n` : ''}    <article class="article-body">${c.html}</article>
    </div>

${[final, ...(botiquin ? [bloqueOtras, compartir, autor] : [autor, bloqueOtras, compartir])].filter(Boolean).join('\n\n')}
    </main>

    <footer>
        <div class="footer-inner">
            <div class="footer-brand">José Javier Aznárez Barrio<span class="footer-colegiado">${T.cole}</span></div>
            <div class="footer-links">
${T.pie.map(([u, t]) => `                <a href="${T.raiz}${u}">${t}</a>`).join('\n')}
            </div>
            <div class="footer-legal">${T.legal}</div>
        </div>
    </footer>

    <a href="${T.wa}" class="whatsapp-float" target="_blank" rel="noopener" aria-label="${T.flotante}">${icono('wa')}</a>

    <div class="cookie-banner" id="cookie-banner" role="dialog" aria-live="polite" aria-label="${T.cookies[0]}">
        <div class="cookie-banner-inner">
            <p>${T.cookies[1]} <a href="${T.cookies[2]}">${T.cookies[3]}</a></p>
            <div class="cookie-banner-actions">
                <button type="button" class="cookie-reject" id="cookie-reject">${T.cookies[4]}</button>
                <button type="button" class="cookie-accept" id="cookie-accept">${T.cookies[5]}</button>
            </div>
        </div>
    </div>

    <script src="${REC['js/articulo.js']}" defer></script>
    <script src="${REC['js/comun.js']}" defer></script>
</body>
</html>
`;
}

// Lecturas a las que ninguna otra lectura enlaza
function sinEntradas(paginas) {
    const entran = new Set();
    Object.entries(paginas).forEach(([l, h]) => { for (const m of h.matchAll(/<a [^>]*?href="([^"#/]+)\.html/g)) if (m[1] !== l) entran.add(m[1]); });
    return Object.keys(paginas).filter(l => !entran.has(l));
}

let cambiadas = 0;
const fallos = [], avisos = [], escribir = {};
for (const idioma of ['es', 'en']) {
    try {
        const dir = DIR[idioma], nav = navegacion(idioma), L = {}, paginas = {};
        for (const l of Object.keys(nav)) {
            const p = partes(`${dir}/${l}.html`), serie = D.series.find(s => s.lecturas.includes(l));
            try { p.cuerpo = preparar(p.cuerpo, idioma, { botiquin: serie.tipo === 'botiquin' }); } catch (e) { throw new Error(`${dir}/${l}.html: ${e.message}`); }
            p.minutos = Math.max(1, Math.round(p.cuerpo.plano.split(' ').length / PALABRAS_POR_MINUTO));
            L[l] = p;
        }
        for (const l of Object.keys(nav)) escribir[`${dir}/${l}.html`] = paginas[l] = montar(idioma, l, L, nav);
        Object.entries(D.otras || {}).forEach(([l, v]) => [l, ...v].filter(y => idioma === 'es' && !nav[y]).forEach(y => fallos.push(`datos.json: «otras» nombra una lectura que no existe: ${y}`)));
        Object.keys(CONTACTO[idioma] || {}).filter(l => !nav[l]).forEach(l => fallos.push(`contacto.json (${idioma}): no existe la lectura ${l}`));
        sinEntradas(paginas).forEach(l => avisos.push(`${dir}/${l}.html: ninguna otra lectura la enlaza`));
    } catch (e) { fallos.push(e.message); }
}
if (!fallos.length) for (const [ruta, h] of Object.entries(escribir)) {
    if (leer(ruta) === h) continue;
    if (comprobar) fallos.push(`${ruta}: sin poner al día (node herramientas/lecturas.js)`);
    else { fs.writeFileSync(path.join(RAIZ, ruta), h); cambiadas++; }
}
fallos.forEach(f => console.log('✗ ' + f));
avisos.forEach(a => console.log('! ' + a));
if (fallos.length && !comprobar) console.log('No se ha escrito nada.');
console.log(`${Object.keys(escribir).length} lecturas, ${cambiadas} cambiadas, ${fallos.length} fallos`);
process.exit(fallos.length ? 1 : 0);
