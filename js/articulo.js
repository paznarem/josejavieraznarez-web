/* Artículos del blog (ES y EN) — josejavieraznarez.com
   Lo que hacen los botones y la barra de avance. El aspecto está en css/articulo.css y el HTML
   lo escribe herramientas/lecturas.js. Sin este archivo, el artículo se lee entero igual.
   Después de cambiarlo: node herramientas/lecturas.js */

/* 1. Google Analytics: solo se carga si el lector acepta las cookies de análisis */
window.dataLayer = window.dataLayer || [];
window.gtag = function () { window.dataLayer.push(arguments); };
window.loadGA = function () {
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-B6YNTT8HL4';
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', 'G-B6YNTT8HL4');
};

(function () {
    var d = document, raiz = d.documentElement, body = d.body, en = raiz.lang === 'en';
    function id(i) { return d.getElementById(i); }
    function uno(s, c) { return (c || d).querySelector(s); }
    function todos(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
    function guardado(k, v) {      // leer, guardar (v) o borrar (null)
        try {
            if (v === undefined) return localStorage.getItem(k);
            if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
        } catch (e) {}
        return null;
    }

    /* 2. Aviso de cookies */
    var aviso = id('cookie-banner'), eleccion = guardado('cookie-consent');
    if (eleccion === 'accepted') window.loadGA();
    if (aviso && eleccion !== 'accepted' && eleccion !== 'rejected') {
        aviso.classList.add('visible');
        var responder = function (v) { guardado('cookie-consent', v); aviso.classList.remove('visible'); if (v === 'accepted') window.loadGA(); };
        id('cookie-accept').addEventListener('click', function () { responder('accepted'); });
        id('cookie-reject').addEventListener('click', function () { responder('rejected'); });
    }

    /* 3. Lo que se abre y se cierra: el menú del móvil y los ajustes de «Aa» */
    function desplegable(boton, abierto, cambiar) {
        function pon(v) { cambiar(v); boton.setAttribute('aria-expanded', String(v)); }
        boton.addEventListener('click', function () { pon(!abierto()); });
        d.addEventListener('click', function (e) { if (abierto() && !boton.contains(e.target) && !boton.panel.contains(e.target)) pon(false); });
        d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierto()) { pon(false); boton.focus(); } });
        return pon;
    }
    var menu = id('hamburger-btn'), aa = id('aa'), ajustes = id('ajustes');
    menu.panel = uno('.nav-links');
    desplegable(menu, function () { return menu.panel.classList.contains('open'); }, function (v) { menu.panel.classList.toggle('open', v); });
    aa.panel = ajustes;
    var abrirAjustes = desplegable(aa, function () { return !ajustes.hidden; }, function (v) { ajustes.hidden = !v; });

    // Los enlaces del texto que llevan a la lista de la serie la abren
    todos('a[href="#indice-serie"]').forEach(function (a) { a.addEventListener('click', function () { id('indice-serie').open = true; }); });

    /* 4. Tamaño de la letra y apariencia (la regla del modo oscuro está en js/tema.js) */
    var letras = todos('[data-letra]', ajustes), modos = todos('[data-modo]', ajustes);
    function marcar(botones, cual) { botones.forEach(function (b) { b.setAttribute('aria-pressed', String(cual(b))); }); }
    function ponerLetra(v) {
        raiz.style.setProperty('--letra', v);
        marcar(letras, function (b) { return b.dataset.letra === v; });
    }
    ponerLetra((raiz.style.getPropertyValue('--letra') || '1').trim());
    letras.forEach(function (b) { b.addEventListener('click', function () { guardado('letra', b.dataset.letra === '1' ? null : b.dataset.letra); ponerLetra(b.dataset.letra); }); });
    if (window.apariencia) {
        window.apariencia.alCambiar(function (m) { marcar(modos, function (b) { return b.dataset.modo === m; }); });
        modos.forEach(function (b) { b.addEventListener('click', function () { window.apariencia.elegir(b.dataset.modo); }); });
    }

    /* 5. Lectura inmersiva: solo el texto. Dura mientras no se cierre la pestaña; acaba con su botón, con Escape o al terminar el texto */
    var inmersiva = id('immersive-toggle'), texto = uno('.article-body'), salir = d.createElement('button');
    salir.type = 'button';
    salir.className = 'salir-inmersiva';
    salir.textContent = '×';
    salir.setAttribute('aria-label', inmersiva.dataset.salir);
    body.appendChild(salir);
    function inmersa(v) {
        body.classList.toggle('immersive-mode', v);
        inmersiva.setAttribute('aria-pressed', String(v));
        try { if (v) sessionStorage.setItem('immersive-mode', '1'); else sessionStorage.removeItem('immersive-mode'); } catch (e) {}
    }
    inmersiva.addEventListener('click', function () { inmersa(!body.classList.contains('immersive-mode')); abrirAjustes(false); });
    salir.addEventListener('click', function () { inmersa(false); aa.focus({ preventScroll: true }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('immersive-mode')) inmersa(false); });
    try { if (sessionStorage.getItem('immersive-mode') === '1') inmersa(true); } catch (e) {}

    /* 6. Avance de la lectura, y en el índice de la izquierda, por dónde va */
    var apartados = todos('h2[id]', texto), entradas = todos('.indice li'), pendiente = false, clave = 'reading-pos-' + location.pathname;
    function avanzar() {
        pendiente = false;
        var r = texto.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * 0.55 - r.top) / r.height)), donde = -1;
        raiz.style.setProperty('--avance', p.toFixed(4));
        apartados.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * 0.4) donde = i; });
        entradas.forEach(function (li, i) { li.classList.toggle('ya', i === donde); });
        if (p >= 1 && body.classList.contains('immersive-mode')) inmersa(false);
        if (recordar) recordar(p, donde);
    }
    function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(avanzar); } }

    /* 7. «Retomar donde lo dejaste», durante 30 días. En los botiquines no: nada que tape la ayuda */
    var recordar = null;
    if (!body.classList.contains('botiquin')) {
        var guardada = null, ultima = -1;
        try { guardada = JSON.parse(guardado(clave) || 'null'); } catch (e) {}
        if (guardada && !(Date.now() - guardada.timestamp < 30 * 864e5)) { guardada = null; guardado(clave, null); }
        recordar = function (p, i) {
            if (p >= 1) { if (ultima !== -2) { ultima = -2; guardado(clave, null); } return; }
            if (p < 0.1 || i < 0 || i === ultima) return;
            ultima = i;
            guardado(clave, JSON.stringify({ sectionId: apartados[i].id, timestamp: Date.now() }));
        };
        var destino = guardada && id(guardada.sectionId), inicio = scrollY;
        if (destino && !location.hash) {
            var cinta = d.createElement('div'), quitar = function () { cinta.remove(); removeEventListener('scroll', alBajar); };
            var alBajar = function () { if (Math.abs(scrollY - inicio) > 400) quitar(); };
            cinta.className = 'retomar';
            cinta.setAttribute('role', 'region');
            cinta.setAttribute('aria-label', en ? 'Resume reading' : 'Retomar lectura');
            cinta.innerHTML = '<span>' + (en ? 'Resume where you left off' : 'Retomar donde lo dejaste') + '</span><button type="button" class="ir">' + (en ? 'Continue' : 'Continuar') + '</button><button type="button" class="no" aria-label="' + (en ? 'Close' : 'Cerrar') + '">×</button>';
            uno('.ir', cinta).addEventListener('click', function () { quitar(); destino.scrollIntoView(); });
            uno('.no', cinta).addEventListener('click', quitar);
            setTimeout(function () { if (Math.abs(scrollY - inicio) < 400) { body.appendChild(cinta); addEventListener('scroll', alBajar, { passive: true }); } }, 1000);
        }
    }
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    avanzar();

    /* 8. Compartir y guardar en PDF (el enlace de WhatsApp ya va en el HTML) */
    var copiar = id('share-copy'), dicho = uno('.compartir output');
    copiar.addEventListener('click', function () {
        var url = copiar.dataset.url, mostrar = function () { dicho.textContent = url; };
        if (!navigator.clipboard) return mostrar();
        navigator.clipboard.writeText(url).then(function () { dicho.textContent = copiar.dataset.listo; }, mostrar);
    });
    id('share-pdf').addEventListener('click', function () { window.print(); });
})();
