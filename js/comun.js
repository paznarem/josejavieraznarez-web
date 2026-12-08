/* Comportamiento común — josejavieraznarez.com (revisión de diseño, fase 1b) */
(function () {
    // El modo oscuro (automático, claro u oscuro) está en js/tema.js.

    // Botón flotante de WhatsApp: aparece al pasar la cabecera y se oculta
    // cuando hay otro botón de WhatsApp a la vista o el aviso de cookies está abierto.
    var fl = document.querySelector('.whatsapp-float');
    if (!fl) return;
    var others = Array.prototype.filter.call(document.querySelectorAll('a[href*="wa.me"]'), function (a) { return a !== fl; });
    var onScreen = 0;
    var banner = document.getElementById('cookie-banner');
    function bannerOpen() { return !!banner && window.getComputedStyle(banner).display !== 'none'; }
    function update() {
        var hide = window.scrollY < 120 || onScreen > 0 || bannerOpen();
        fl.classList.toggle('flotante-oculto', hide);
    }
    if ('IntersectionObserver' in window && others.length) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { onScreen += en.isIntersecting ? 1 : (en.target._visto ? -1 : 0); en.target._visto = en.isIntersecting; });
            update();
        });
        others.forEach(function (a) { a._visto = false; io.observe(a); });
    }
    if (banner && 'MutationObserver' in window) new MutationObserver(update).observe(banner, { attributes: true, attributeFilter: ['style', 'class'] });
    window.addEventListener('scroll', update, { passive: true });
    update();
})();

/* Medición de contactos y elección de cookies (revisión de presencia, 9.1 y 9.2) */
(function () {
    var KEY = 'cookie-consent';
    function eleccion() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

    // 1. Contactos: un evento por cada pulsación en WhatsApp, mensaje de Instagram o correo.
    //    Solo se envía si Analytics está cargado, es decir, si la persona aceptó las cookies.
    function tipoContacto(href) {
        // Solo los enlaces al número de José Javier; los de «Compartir» (wa.me/?text=…) no cuentan.
        if (/^https?:\/\/wa\.me\/\d/i.test(href)) return 'contacto_whatsapp';
        if (/^https?:\/\/ig\.me\//i.test(href)) return 'contacto_instagram';
        if (/^mailto:/i.test(href) || href.indexOf('/cdn-cgi/l/email-protection') !== -1) return 'contacto_correo';
        return null;
    }
    document.addEventListener('click', function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
        if (!a || !window.__gaLoaded || typeof window.gtag !== 'function') return;
        var evento = tipoContacto(a.href || '');
        if (!evento) return;
        var zona = a.classList.contains('whatsapp-float') ? 'boton-flotante' : '';
        if (!zona) { var sec = a.closest('[id]'); zona = sec ? sec.id : 'pagina'; }
        window.gtag('event', evento, { ubicacion: zona, transport_type: 'beacon' });
    }, true);

    // 2. Enlace «Cookies» en el pie: vuelve a mostrar el aviso para cambiar la elección.
    var pie = document.querySelector('.footer-links');
    if (pie && document.getElementById('cookie-banner')) {
        var enlace = document.createElement('a');
        enlace.href = '#';
        enlace.className = 'cookies-enlace';
        enlace.textContent = 'Cookies';
        enlace.addEventListener('click', function (ev) {
            ev.preventDefault();
            try { localStorage.removeItem(KEY); } catch (e) {}
            location.reload();
        });
        pie.appendChild(enlace);
    }

    // 3. Si la elección es «Rechazar», se borran las cookies de Analytics que quedaran
    //    de una aceptación anterior.
    if (eleccion() === 'rejected') {
        var dominios = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
        document.cookie.split(';').forEach(function (c) {
            var nombre = c.split('=')[0].trim();
            if (nombre.indexOf('_ga') !== 0) return;
            dominios.forEach(function (d) {
                document.cookie = nombre + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
            });
        });
    }
})();
