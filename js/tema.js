/* Apariencia (claro u oscuro) — josejavieraznarez.com
   ---------------------------------------------------------------------------
   Toda la lógica del modo oscuro está aquí. Se carga en el <head> de cada
   página, antes de que se pinte nada, para que no haya destellos.

   El botón del sol abre un menú con tres opciones:
     · Automático: sigue el ajuste del dispositivo (es lo que ve quien no ha elegido).
     · Claro y Oscuro: fijos.
   La elección se guarda en el navegador (localStorage, clave «dark-mode»):
   'true' = Oscuro, 'false' = Claro, sin valor = Automático.

   PARA CAMBIAR LA REGLA de quien no ha elegido, basta con tocar
   la función porDefecto(). Por ejemplo, para empezar siempre en claro:
       function porDefecto() { return false; }
   Después de cambiar este archivo: python3 herramientas/version-recursos.py
   --------------------------------------------------------------------------- */
(function () {
    var CLAVE = 'dark-mode';
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    // Lo que se ve cuando el lector no ha elegido: el ajuste del dispositivo.
    function porDefecto() { return !!(mq && mq.matches); }

    var memoria = null;      // si el navegador no deja guardar, la elección dura hasta cerrar la página
    function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return memoria; } }
    function guardar(v) { memoria = v; try { if (v === null) localStorage.removeItem(CLAVE); else localStorage.setItem(CLAVE, v); } catch (e) {} }
    function modo() { var s = leer(); return s === 'true' ? 'oscuro' : s === 'false' ? 'claro' : 'auto'; }
    function oscuro() { var m = modo(); return m === 'oscuro' || (m === 'auto' && porDefecto()); }

    var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
    var TXT = en
        ? { titulo: 'Appearance', auto: 'Automatic', autoNota: 'Follows your device', claro: 'Light', oscuro: 'Dark' }
        : { titulo: 'Apariencia', auto: 'Automático', autoNota: 'Según tu dispositivo', claro: 'Claro', oscuro: 'Oscuro' };

    var boton = null, menu = null, avisar = [];

    function aplicar() {
        var d = oscuro();
        document.documentElement.classList.toggle('dark-mode', d);
        if (document.body) document.body.classList.toggle('dark-mode', d);
        if (boton) boton.setAttribute('aria-label', TXT.titulo + ': ' + TXT[modo()]);
        if (menu) {
            var m = modo();
            Array.prototype.forEach.call(menu.querySelectorAll('[data-modo]'), function (b) {
                b.setAttribute('aria-checked', String(b.getAttribute('data-modo') === m));
            });
        }
        avisar.forEach(function (f) { f(modo()); });
    }

    // Para los botones «Aa» de los artículos (js/articulo.js), que no usan el menú del sol
    window.apariencia = {
        elegir: function (m) { elegir(m); },
        alCambiar: function (f) { avisar.push(f); f(modo()); }
    };

    // 1. En el <head>: clase en <html> antes de pintar. Y el tamaño de letra de los artículos, si el lector lo cambió.
    aplicar();
    try { var letra = localStorage.getItem('letra'); if (/^1\.\d+$/.test(letra)) document.documentElement.style.setProperty('--letra', letra); } catch (e) {}
    // …y en <body> en cuanto exista, antes de que se ejecuten los scripts de la página.
    if (!document.body && window.MutationObserver) {
        var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); aplicar(); } });
        mo.observe(document.documentElement, { childList: true });
    }

    // 2. Si el dispositivo cambia mientras se lee, y el lector está en Automático.
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (modo() === 'auto') aplicar(); });

    window.addEventListener('storage', function (e) { if (e.key === CLAVE) aplicar(); });

    // 3. Cuando la página está lista: el menú del botón.
    function iconos(m) {
        var a = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
        if (m === 'auto') return a + '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>';
        if (m === 'claro') return a + '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
        return a + '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }

    function abrir() {
        var r = boton.getBoundingClientRect();
        menu.style.top = Math.round(r.bottom + 8) + 'px';
        menu.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px';
        menu.hidden = false;
        boton.setAttribute('aria-expanded', 'true');
        var activo = menu.querySelector('[aria-checked="true"]') || menu.querySelector('[data-modo]');
        activo.focus();
        var tip = document.querySelector('.dark-toggle-tooltip');
        if (tip) tip.classList.remove('visible');
    }
    function cerrar(devolverFoco) {
        if (!menu || menu.hidden) return;
        menu.hidden = true;
        boton.setAttribute('aria-expanded', 'false');
        if (devolverFoco) boton.focus();
    }
    function elegir(m) {
        guardar(m === 'auto' ? null : String(m === 'oscuro'));
        aplicar();
        cerrar(true);
    }

    function montar() {
        boton = document.getElementById('dark-toggle');
        aplicar();
        if (!boton) return;

        boton.removeAttribute('role');
        boton.removeAttribute('aria-checked');
        boton.setAttribute('aria-haspopup', 'true');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-controls', 'menu-apariencia');

        menu = document.createElement('div');
        menu.id = 'menu-apariencia';
        menu.className = 'menu-apariencia';
        menu.setAttribute('role', 'menu');
        menu.setAttribute('aria-label', TXT.titulo);
        menu.hidden = true;
        // Lo imprescindible va aquí también, por si la hoja de estilos aún no ha cargado.
        menu.style.position = 'fixed';
        menu.style.zIndex = '1002';
        menu.innerHTML = '<p class="menu-apariencia-titulo" aria-hidden="true">' + TXT.titulo + '</p>' +
            ['auto', 'claro', 'oscuro'].map(function (m) {
                return '<button type="button" role="menuitemradio" data-modo="' + m + '" aria-checked="false">' +
                    iconos(m) + '<span>' + TXT[m] + (m === 'auto' ? '<small>' + TXT.autoNota + '</small>' : '') + '</span>' +
                    '<svg class="menu-apariencia-marca" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' +
                    '</button>';
            }).join('');
        boton.insertAdjacentElement('afterend', menu);
        aplicar();

        boton.addEventListener('click', function (e) {
            e.preventDefault();
            if (menu.hidden) abrir(); else cerrar(false);
        });
        menu.addEventListener('click', function (e) {
            var b = e.target.closest('[data-modo]');
            if (b) elegir(b.getAttribute('data-modo'));
        });
        menu.addEventListener('keydown', function (e) {
            var items = Array.prototype.slice.call(menu.querySelectorAll('[data-modo]'));
            var i = items.indexOf(document.activeElement);
            if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i + items.length - 1) % items.length].focus(); }
            else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
            else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
            else if (e.key === 'Escape') { e.preventDefault(); cerrar(true); }
            else if (e.key === 'Tab') { cerrar(false); }
        });
        document.addEventListener('click', function (e) {
            if (!menu.hidden && !menu.contains(e.target) && !boton.contains(e.target)) cerrar(false);
        });
        window.addEventListener('resize', function () { cerrar(false); });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
    else montar();
})();
