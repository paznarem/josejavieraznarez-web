/* Movimiento de la portada (ES y EN) — josejavieraznarez.com
   Los textos y los dibujos están en el HTML, y los estilos, en css/portada.css.
   Aquí solo se decide cuándo entra cada pieza y qué escena se ve.
   Para añadir una escena: copiar en el HTML un botón de «.fichas» y un bloque
   «.esc», con su nota final, la que evita el reproche. Aquí no hay que tocar nada. */
(function () {
    var mueve = document.documentElement.classList.contains('mov');
    function uno(s, c) { return (c || document).querySelector(s); }
    function todos(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

    /* 1. Las cinco escenas */
    var dos = uno('.dos');
    if (dos) escenas(dos);

    function escenas(dos) {
        var fichas = todos('.fichas button', dos), escs = todos('.esc', dos), pausa = uno('.pausa', dos), actual = 0;

        function ver(i) {
            actual = (i + escs.length) % escs.length;
            escs.forEach(function (e, n) { e.classList.toggle('act', n === actual); });
            fichas.forEach(function (f, n) {
                f.setAttribute('aria-selected', n === actual ? 'true' : 'false');
                f.tabIndex = n === actual ? 0 : -1;
            });
        }
        function solas(si) {
            dos.classList.toggle('auto', si);
            pausa.textContent = pausa.getAttribute(si ? 'data-pausar' : 'data-seguir');
        }
        // Cuando elige el lector, dejan de cambiar solas
        function elegir(i) { dos.classList.add('otra'); solas(false); ver(i); }

        fichas.forEach(function (f, i) {
            f.addEventListener('click', function () { elegir(i); });
            f.addEventListener('keydown', function (e) {
                var a = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: escs.length - 1 }[e.key];
                if (a === undefined) return;
                e.preventDefault();
                elegir(a);
                fichas[actual].focus();
            });
        });

        var x = null, y = 0;
        dos.addEventListener('touchstart', function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
        dos.addEventListener('touchend', function (e) {
            if (x === null) return;
            var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
            x = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) elegir(actual + (dx < 0 ? 1 : -1));
        }, { passive: true });

        ver(0);
        solas(mueve);
        pausa.hidden = !mueve;
        if (!mueve) return;

        // La barra de la ficha es el reloj: al llenarse, pasa a la siguiente
        dos.addEventListener('animationend', function (e) {
            if (e.animationName === 'llena') { dos.classList.add('otra'); ver(actual + 1); }
        });
        pausa.addEventListener('click', function () { solas(!dos.classList.contains('auto')); });

        // El reloj se detiene con el ratón encima o el teclado dentro de la escena, y solo corre a la vista
        var raton = false, foco = false;
        function quieta() { dos.classList.toggle('quieta', raton || foco); }
        if (window.matchMedia('(hover: hover)').matches) {
            dos.addEventListener('mouseenter', function () { raton = true; quieta(); });
            dos.addEventListener('mouseleave', function () { raton = false; quieta(); });
        }
        var caja = uno('.escenas', dos);
        caja.addEventListener('focusin', function () { foco = true; quieta(); });
        caja.addEventListener('focusout', function () { foco = false; quieta(); });
        new IntersectionObserver(function (e) {
            dos.classList.toggle('vista', e[e.length - 1].isIntersecting);
        }, { rootMargin: '-35% 0px -35% 0px' }).observe(dos);
    }

    /* 2. La foto de «Sobre mí» se descarga en cuanto la página ha terminado de abrirse:
          no retrasa la cabecera y está lista mucho antes de llegar a ella */
    var foto = uno('.about-photo img');
    function traer() { if (foto) foto.loading = 'eager'; }
    if (document.readyState === 'complete') traer(); else window.addEventListener('load', traer);

    if (!mueve) return;

    /* 3. Lo que entra una sola vez, al llegar */
    function entra(el) {
        // Con una conexión lenta, la foto espera a estar entera y aparece fundida, sin salto
        if (foto && el.contains(foto) && !foto.complete) {
            foto.addEventListener('load', function () { entra(el); }, { once: true });
            foto.addEventListener('error', function () { el.classList.add('on'); }, { once: true });
            return;
        }
        el.classList.add('on');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1500);
    }
    var llega = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting) return;
            llega.unobserve(e.target);
            entra(e.target);
        });
    }, { threshold: 0.18 });
    if (window.innerWidth > 900) todos('.identify-card, .service-card').forEach(function (c) {
        c.style.transitionDelay = Array.prototype.indexOf.call(c.parentNode.children, c) * 0.1 + 's';
    });
    todos('.rama, .dos, .identify-card, .service-card, .about-photo').forEach(function (e) { llega.observe(e); });

    /* 4. El tallo crece al bajar (al subir no encoge) y enciende cada paso al alcanzarlo */
    var pasos = uno('.method-grid'), items = todos('.method-item'), crecido = 0, pendiente = false;
    function tallo() {
        pendiente = false;
        var r = pasos.getBoundingClientRect(), p = Math.min(1, (window.innerHeight * 0.68 - r.top) / r.height);
        if (p <= crecido) return;
        crecido = p;
        var punta = r.top + r.height * p, tops = items.map(function (m) { return m.getBoundingClientRect().top; });
        pasos.style.setProperty('--p', p.toFixed(4));
        items.forEach(function (m, i) { if (tops[i] + 52 < punta) m.classList.add('on'); });
        if (p === 1) window.removeEventListener('scroll', pedir);
    }
    function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(tallo); } }
    if (pasos) {
        window.addEventListener('scroll', pedir, { passive: true });
        pedir();
    }
})();
