/* Comportamiento común — josejavieraznarez.com (revisión de diseño, fase 1b) */
(function () {
    // Modo oscuro automático: si el lector no ha elegido con el botón,
    // la web sigue el ajuste del sistema, también si cambia mientras lee.
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function saved() { try { return localStorage.getItem('dark-mode'); } catch (e) { return null; } }
    if (mq && mq.addEventListener) {
        mq.addEventListener('change', function (e) {
            if (saved() !== null) return;
            document.documentElement.classList.toggle('dark-mode', e.matches);
            document.body.classList.toggle('dark-mode', e.matches);
            var t = document.getElementById('dark-toggle');
            if (t) t.setAttribute('aria-checked', String(e.matches));
        });
    }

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
