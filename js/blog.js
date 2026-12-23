/* Página del blog — josejavieraznarez.com
   ---------------------------------------------------------------------------
   Todo lo que se ve está ya en el HTML (lo escribe herramientas/indice-blog.js).
   Aquí solo se enseña un tema cada vez, se busca y se cambian las frases.
   Sin JavaScript, la página muestra todos los temas seguidos.

   Lo que se escribe en el buscador no sale del dispositivo: ni a la red, ni a
   Analytics, ni a la dirección de la página, ni al almacenamiento del navegador.
   DESPUÉS DE CAMBIAR ESTE ARCHIVO: python3 herramientas/version-recursos.py
   --------------------------------------------------------------------------- */
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var en = document.documentElement.lang === 'en', idioma = en ? 'en' : 'es';
    var TXT = en ? {
        ayudarte: 'This may help you', quiza: 'Nothing matches exactly. One of these may help', puedas: 'When you can read',
        nada: 'I can\'t find a reading for that', otras: 'Try other words, or choose a topic below.', fallo: 'The search couldn\'t load. Choose a topic below.',
        volver: '← All topics', pausar: 'Pause', seguir: 'Resume',
        ejemplos: ['I can\'t say no', 'I feel lonely', 'I yell at my kids', 'I can\'t sleep', 'My partner cheated on me']
    } : {
        ayudarte: 'Esto puede ayudarte', quiza: 'No hay una que encaje del todo. Quizá te sirva alguna de estas', puedas: 'Cuando puedas leer',
        nada: 'No encuentro una lectura para eso', otras: 'Prueba con otras palabras o elige un tema aquí debajo.', fallo: 'El buscador no se ha podido cargar. Elige un tema aquí debajo.',
        volver: '← Todos los temas', pausar: 'Pausar', seguir: 'Seguir',
        ejemplos: ['No sé decir que no', 'Me siento solo', 'Grito a mis hijos', 'No logro dormir', 'Mi pareja me ha engañado']
    };
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var zona = $('buscador'), campo = $('q'), borrar = $('bl-borrar'), ejemplos = $('bl-ejemplos'), salida = $('resultados'), dentro = $('bl-lista'),
        ahora = $('ahora'), elige = $('temas'), temas = Array.prototype.slice.call(document.querySelectorAll('.bl-tema'));

    // Título, minutos y serie de cada lectura, tomados de la propia página
    var lecturas = {};
    document.querySelectorAll('.bl-serie, .bl-sesion-caja').forEach(function (caja) {
        var h = caja.querySelector('summary h3'), serie = h ? h.textContent.split(': ')[0] : '';
        caja.querySelectorAll('a[href$=".html"]').forEach(function (a) {
            var slug = a.getAttribute('href').replace(/^.*\//, '').replace(/\.html$/, '');
            if (lecturas[slug]) return;
            var m = a.nextElementSibling || caja.querySelector('.bl-tipo');
            lecturas[slug] = { href: a.getAttribute('href'), titulo: a.textContent, serie: serie, minutos: (m.textContent.match(/\d+ min/) || [''])[0] };
        });
    });
    function enlace(slug) {
        var l = lecturas[slug], a = document.createElement('a'), b = document.createElement('b');
        a.className = 'bl-resultado'; a.href = l.href;
        b.textContent = l.titulo;
        a.appendChild(b); a.appendChild(document.createTextNode([l.serie, l.minutos].filter(Boolean).join(' · ')));
        return a;
    }

    // ---- Buscador
    var buscar = null, pidiendo = null, roto = false;
    function cargar() {
        if (buscar || pidiendo) return;
        pidiendo = fetch(zona.getAttribute('data-indice')).then(function (r) { if (!r.ok) throw r.status; return r.json(); })
            .then(function (d) { buscar = Buscador.crear(d); roto = false; pintar(); })
            .catch(function () { roto = true; pintar(); }).then(function () { pidiendo = null; });
    }
    function elem(tipo, texto, clase) { var e = document.createElement(tipo); e.textContent = texto; if (clase) e.className = clase; return e; }
    var puesto = null;
    function pintar() {
        var q = campo.value.trim(), on = q.length > 2;
        borrar.hidden = !campo.value;
        var estaba = !salida.hidden;
        salida.hidden = !on; ejemplos.hidden = ahora.hidden = on;
        if (on && !estaba && window.innerWidth < 760) {      // en el móvil, sube el buscador para que el teclado no tape lo que sale
            var y = zona.getBoundingClientRect().top - 76;
            if (y > 0) window.scrollBy({ top: y, behavior: 'instant' });
        }
        if (!on) { dentro.textContent = ''; puesto = null; return; }
        var r = Buscador.resolver(buscar, q, idioma);
        if (!r.ayuda && !buscar && !roto) return;           // aún está llegando el índice
        var lista = [], porSerie = {};
        (r.lecturas || []).forEach(function (x) {           // seis como mucho, tres de la misma serie y ninguna que se parezca mucho menos que la primera
            var l = lecturas[x[1]];
            if (!l || lista.length >= (r.dudoso ? 3 : 6) || x[0] < 0.62 * r.lecturas[0][0]) return;
            var s = l.serie || x[1];
            if ((porSerie[s] = (porSerie[s] || 0) + 1) <= 3) lista.push(x[1]);
        });
        var clave = [r.ayuda, r.lecturas ? 1 : 0, roto, r.dudoso].concat(lista).join('|');
        if (clave === puesto) return;                       // nada nuevo: que no salte ni se lea otra vez
        puesto = clave;
        dentro.textContent = '';
        var elegidas = null;
        if (r.ayuda) {
            var t = $('ayuda-' + r.ayuda).content.cloneNode(true);
            elegidas = Array.prototype.map.call(t.querySelectorAll('[data-lectura]'), function (li) { return li.getAttribute('data-lectura'); });
            dentro.appendChild(t.querySelector('.bl-aviso'));
        } else {
            dentro.appendChild($('bl-telefonos').content.cloneNode(true));
        }
        var ver = r.ayuda && !r.lecturas ? elegidas : lista;
        if (ver.length) {
            dentro.appendChild(elem('h2', ver === elegidas ? TXT.puedas : r.dudoso ? TXT.quiza : TXT.ayudarte));
            var ul = document.createElement('ul');
            ver.forEach(function (s) { if (lecturas[s]) { var li = document.createElement('li'); li.appendChild(enlace(s)); ul.appendChild(li); } });
            dentro.appendChild(ul);
        } else if (!r.ayuda) {
            dentro.appendChild(elem('h2', roto ? TXT.fallo : TXT.nada));
            if (!roto) dentro.appendChild(elem('p', TXT.otras));
        }
    }
    var espera;
    campo.addEventListener('focus', cargar);
    campo.addEventListener('input', function () { cargar(); clearTimeout(espera); espera = setTimeout(pintar, 90); });
    campo.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); clearTimeout(espera); pintar(); campo.blur(); }      // cierra el teclado del móvil
        if (e.key === 'Escape') { campo.value = ''; pintar(); }
    });
    borrar.addEventListener('click', function () { campo.value = ''; pintar(); campo.focus(); });
    TXT.ejemplos.forEach(function (t) {
        var b = elem('button', t); b.type = 'button';
        b.addEventListener('click', function () { campo.value = t; cargar(); pintar(); });
        ejemplos.appendChild(b);
    });

    // ---- Temas: la dirección (#miedo) dice cuál se ve, así que «atrás» funciona y se puede compartir
    var ANTIGUAS = { 'vivir-lo-que-vale': 'temas', 'crianza-consciente': 'crianza', 'ansiedad-escenica': 'musica' };
    temas.forEach(function (t) {
        var a = elem('a', TXT.volver, 'bl-volver'); a.href = '#temas';
        t.querySelector('.bl-series').insertAdjacentElement('afterend', a);
    });
    function ruta(mover) {
        var id = decodeURIComponent(location.hash.slice(1));
        id = ANTIGUAS[id] || id;
        var tema = temas.filter(function (t) { return t.id === id; })[0];
        temas.forEach(function (t) { t.classList.toggle('abierto', t === tema); });
        elige.hidden = !!tema;
        if (!mover && !tema && id !== 'temas') return;
        var destino = tema || (id === 'temas' ? elige : null);
        if (!destino) return;
        destino.scrollIntoView({ block: 'start', behavior: 'instant' });
        if (tema) tema.querySelector('h2').focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', function () { ruta(true); });
    ruta(false);
    window.addEventListener('load', function () {
        if (location.hash) ruta(false);
        // Desde la portada: con el cursor ya puesto. Al acabar de cargar, porque ir a un «#» quita el foco
        if (location.hash === '#buscador') setTimeout(function () { campo.focus({ preventScroll: true }); }, 60);
    });

    // ---- ¿Te suena alguna?: cambian solas, con pausa; quietas si se pide menos movimiento
    var frases = Array.prototype.slice.call($('bl-frases').children), cual = 0, sola = !quieto, reloj = null, visible = false;
    var otra = $('bl-otra'), pausa = $('bl-pausa');
    function cambiar() {
        var a = frases[cual]; cual = (cual + 1) % frases.length;
        var b = frases[cual];
        function poner() { a.hidden = true; a.classList.remove('sale'); b.hidden = false; b.classList.add('sale'); b.offsetWidth; b.classList.remove('sale'); }
        if (quieto) { a.hidden = true; b.hidden = false; return; }
        a.classList.add('sale'); setTimeout(poner, 450);
    }
    function marcha() {
        clearInterval(reloj); reloj = null;
        if (sola && visible) reloj = setInterval(function () { if (!document.hidden && !$('bl-frases').contains(document.activeElement)) cambiar(); }, 6500);
        pausa.textContent = sola ? TXT.pausar : TXT.seguir;
    }
    otra.addEventListener('click', function () { sola = false; marcha(); cambiar(); });
    pausa.addEventListener('click', function () { sola = !sola; marcha(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; marcha(); }).observe($('bl-frases'));
    else { visible = true; marcha(); }

    if (campo.value) { cargar(); pintar(); }      // al volver atrás, si el navegador conserva lo escrito
})();
