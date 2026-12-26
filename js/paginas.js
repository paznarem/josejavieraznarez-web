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

    /* 3. El hexaflex: al tocar un proceso se ven sus cinco líneas y la luz va y viene por ellas
       hasta que se toca otra vez, o fuera. Los dos rótulos de arriba cambian de cara
       (inflexibilidad y flexibilidad) sin perder el proceso elegido */
    var conMov = document.documentElement.classList.contains('mov');
    function parar(h) {
        todos('.va', h).forEach(function (l) { l.classList.remove('va', 'alreves'); l.style.removeProperty('--espera'); });
        todos('.late', h).forEach(function (p) { p.classList.remove('late'); });
    }
    todos('.hexaflex').forEach(function (h) {
        var procesos = todos('.hx-p', h), caras = todos('.hx-cara', h), textos = todos('.hx-t', h);
        function elegir(n) {
            parar(h);
            h.classList.toggle('elegido', n !== null);
            procesos.forEach(function (p, i) { p.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
            todos('.hx-l', h).forEach(function (l) { l.classList.toggle('suya', n !== null && (+l.dataset.a === n || +l.dataset.b === n)); });
            textos.forEach(function (t, i) { t.classList.toggle('ver', i === (n === null ? 0 : n + 1)); });
            if (n === null || !conMov) return;
            h.classList.add('on', 'tocado');
            void h.offsetWidth;      // para que la luz empiece de nuevo si se toca seguido
            todos('.hx-luz', h).forEach(function (l) {
                if (+l.dataset.a === n) l.classList.add('va');
                if (+l.dataset.b === n) l.classList.add('va', 'alreves');
            });
            procesos.forEach(function (p, i) { if (i !== n) p.classList.add('late'); });
        }
        procesos.forEach(function (p, i) {
            p.addEventListener('click', function () { elegir(p.getAttribute('aria-pressed') === 'true' ? null : i); });
        });
        caras.forEach(function (c) {
            c.addEventListener('click', function () {
                h.dataset.cara = c.dataset.cara;
                caras.forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
            });
        });
        document.addEventListener('click', function (e) { if (h.classList.contains('elegido') && !e.target.closest('.hx-p, .hx-caras, .hx-pista')) elegir(null); });
    });

    if (!conMov) return;

    var mirar = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (!e.isIntersecting) return;
            var h = e.target;
            mirar.unobserve(h);
            h.classList.add('on');
            setTimeout(function () {
                if (h.classList.contains('tocado')) return;
                todos('.hx-luz', h).forEach(function (l, i) {
                    l.style.setProperty('--espera', (i * 7 % 15) * 0.1 + 's');
                    l.classList.add('va');
                });
            }, 700);
        });
    }, { threshold: 0.45 });
    todos('.hexaflex').forEach(function (h) { mirar.observe(h); });

    /* 4. Lo que entra una sola vez, al llegar */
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

    /* 5. El tallo crece al bajar (al subir no encoge) y brota al alcanzar cada paso */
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
