/* Movimiento de «Cómo trabajo» y «Sobre mí» (ES y EN) — josejavieraznarez.com
   Los textos y los dibujos están en el HTML, y los estilos, en css/paginas.css.
   Aquí solo se decide cuándo entra cada pieza. Lo que se quiera hacer entrar
   lleva la clase «entra»; una foto que se asienta, «asienta» en su caja. */
(function () {
    function uno(s, c) { return (c || document).querySelector(s); }
    function todos(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

    /* 1. «En esta página» se queda justo debajo del menú, mida lo que mida */
    var menu = document.getElementById('navbar');
    if (menu && uno('.en-pagina')) {
        var medir = function () { document.documentElement.style.setProperty('--alto-menu', menu.offsetHeight - 1 + 'px'); };
        medir();
        if ('ResizeObserver' in window) new ResizeObserver(medir).observe(menu, { box: 'border-box' });
    }

    /* 2. Quien va a «Límites» lo encuentra abierto */
    function abrirDestino() {
        var d = location.hash === '#limites' && uno('#limites details');
        if (d) d.open = true;
    }
    window.addEventListener('hashchange', abrirDestino);
    todos('a[href="#limites"]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(abrirDestino, 0); }); });
    abrirDestino();

    if (!document.documentElement.classList.contains('mov')) return;

    /* 3. Lo que entra una sola vez, al llegar */
    function entra(el) {
        // Una foto que aún se está descargando espera a estar entera, y aparece sin salto
        var foto = el.classList.contains('asienta') && uno('img', el);
        if (foto && !foto.complete) {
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
    }, { rootMargin: '0px 0px -8% 0px' });
    // En pantalla ancha, las que comparten fila entran una detrás de otra
    if (window.innerWidth >= 860) {
        todos('.situaciones .entra').forEach(function (e, i) { if (i % 2) e.style.transitionDelay = '.12s'; });
        todos('.pasos .entra').forEach(function (e, i) { e.style.transitionDelay = i * 0.12 + 's'; });
    }
    todos('.entra, .asienta, .rama').forEach(function (e) { llega.observe(e); });

    /* 4. El tallo crece al bajar (al subir no encoge) y brota al alcanzar cada paso */
    todos('.tallo').forEach(function (t) {
        var nudos = todos('.nudo', t), crecido = 0, pendiente = false;
        function crecer() {
            pendiente = false;
            var r = t.getBoundingClientRect(), p = Math.min(1, (window.innerHeight * 0.7 - r.top) / r.height);
            if (p <= crecido) return;
            crecido = p;
            var punta = r.top + r.height * p, tops = nudos.map(function (n) { return n.getBoundingClientRect().top; });
            t.style.setProperty('--p', p.toFixed(4));
            nudos.forEach(function (n, i) { if (tops[i] + 12 < punta) n.classList.add('on'); });
            if (p === 1) window.removeEventListener('scroll', pedir);
        }
        function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(crecer); } }
        window.addEventListener('scroll', pedir, { passive: true });
        pedir();
    });
})();
