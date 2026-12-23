#!/usr/bin/env python3
"""Comprueba una serie del blog, en español y en inglés, antes de abrir la PR.

Uso, desde la raíz del repo:
    python3 herramientas/comprobar-serie.py borradores/<serie>            todo
    python3 herramientas/comprobar-serie.py borradores/<serie> --textos   solo los Markdown, antes de maquetar
    python3 herramientas/comprobar-serie.py borradores/<serie> --solo-es  sin la versión inglesa
    …                                                  --sin-navegador    sin pulsar los botones

Qué mira: que el español y el inglés tengan la misma estructura; que el texto
de cada página sea el aprobado; metadatos, enlaces, anclas, restos de la página
base o de español en el inglés; los teléfonos de ayuda; el índice, el sitemap y
la imagen al compartir; la página del blog y su buscador; y, en un navegador con pantalla de móvil, que el menú,
la lectura inmersiva y el selector de apariencia se abren al pulsarlos.

Acaba diciendo qué ha fallado y qué no se ha comprobado. Sale con error si hay
algún fallo. No cambia ningún archivo.
"""
import functools, html, http.server, json, os, re, subprocess, sys, threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serie_comun import RAIZ, ErrorDeTexto, Serie, bloques, firma, leer
from datos_estructurados import poner

SITIO = 'https://josejavieraznarez.com/'
fallos, avisos, sin_mirar, bien = [], [], [], []


def apartado(nombre, encontrados):
    if encontrados:
        fallos.extend(f'{nombre}: {x}' for x in encontrados)
    else:
        bien.append(nombre)


def cuerpo(t):
    return re.sub(r'<!--.*?-->', '', re.search(r'<article class="article-body">(.*?)</article>', t, re.S)[1], flags=re.S)


def limpio(h):
    h = re.sub(r'</?(?:a|strong|em)\b[^>]*>', '', h)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', h)).split())


def texto_md(bs):
    """El texto que debe verse en la página, sacado de los bloques del Markdown."""
    out = []
    for b in bs:
        if b[0] == 'caja':
            out += [b[3], texto_md(b[4])]
        elif b[0] == 'tabla':
            out += [c for f in b[1] for c in f]
        elif b[0] == 'turno':
            out.append(re.sub(r'^([^\s:()][^:()]{0,24}): ', r'\1 ', b[1]))
        elif b[0] in ('ul', 'ol', 'p'):
            out += b[1]
        else:
            out.append(b[1])
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', ' '.join(out)).replace('*', '')
    return ' '.join(s.split())


def marcas(t):
    return (t.count('**'), len(re.findall(r'(?<!\*)\*(?!\*)', t)), sorted(re.findall(r'\]\(([^)]+)\)', t)))


def aceptadas(s, malos):
    """Diferencias entre idiomas que serie.json da por buenas, con su motivo: pasan a avisos."""
    ok = s.conf.get('diferencias_aceptadas', {})
    for x in malos:
        if x.split(':')[0] in ok:
            avisos.append(f'{x} (aceptada: {ok[x.split(":")[0]]})')
    return [x for x in malos if x.split(':')[0] not in ok]


# ---------- textos
def paridad_textos(es, en):
    malos = []
    if es.todas != en.todas:
        return [f'direcciones distintas en los dos meta.json: {sorted(set(es.todas) ^ set(en.todas))}']
    for f in es.todas:
        a, b = firma(es.texto(f)), firma(en.texto(f))
        if a != b:
            i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            malos.append(f'{f}: distinta desde el bloque {i + 1}: ES {a[i:i + 1]} · EN {b[i:i + 1]}')
        ma, mb = marcas(leer(es.ruta_texto(f))), marcas(leer(en.ruta_texto(f)))
        for que, x, y in zip(('negritas', 'cursivas', 'enlaces'), ma, mb):
            if x != y:
                malos.append(f'{f}: {que}: ES {x} · EN {y}')
    return aceptadas(es, malos)


def telefonos(s):
    malos, malestar = [], s.conf.get('malestar')
    if malestar is None:
        sin_mirar.append('si la serie necesita el 112 y el 024: pon «"malestar": true» o «false» en serie.json')
    for f in s.todas:
        t = texto_md(s.texto(f))
        if malestar:
            malos += [f'{s.idioma} {f}: falta el {n}' for n in ('112', '024') if not re.search(rf'\b{n}\b', t)]
        if re.search(r'\b016\b', t) and re.search(r'factura|phone bill|bill\b', t) and not re.search(r'registro de llamadas|registro del teléfono|dejar rastro|call log|leave a trace', t):
            malos.append(f'{s.idioma} {f}: el 016 «no deja rastro en la factura», sin el aviso del registro de llamadas')
        if s.idioma == 'en' and re.search(r'\b(112|016|024)\b', t) and 'Spain' not in t:
            malos.append(f'en {f}: teléfonos sin decir que son de España')
    return malos


def repetidas(s):
    """Palabras dobles en inglés («what what», «in in»): casi siempre delatan una frase calcada del español."""
    for f in s.todas:
        for m in re.finditer(r'\b([a-z]+) \1\b', texto_md(s.texto(f))):
            t = m.string
            avisos.append(f'en {f}: relee «…{t[max(0, m.start() - 40):m.end() + 30]}…»')


def descripciones(s):
    return [f'{s.idioma} {f}: la metadescripción tiene {len(s.pagina(f)["descripcion"])} caracteres (máximo 160)'
            for f in s.todas if len(s.pagina(f)['descripcion']) > 160]


# ---------- páginas
def sin_lo_suyo(t, nombre):
    """La página sin lo que cambia de una parte a otra: lo que queda debe ser igual que en la base."""
    for p in (r'<title>.*?</title>', r'<meta (?:name="description"|property="og:(?:title|description|image:alt)")[^>]*>',
              r'<script type="application/ld\+json">.*?</script>', r'<a class="article-category".*?</a>',
              r'<span class="series-badge">.*?</span>', r'<ul class="series-index-list">.*?</ul>', r'<h1.*?</h1>',
              r'<p class="article-subtitle">.*?</p>', r'<span class="reading-time">\d+',
              r'<article class="article-body">.*?</article>', r'<div class="article-nav series-transition">.*?(?=<!-- SHARE BAR -->)',
              r'<div class="related-grid">.*?</section>'):
        t = re.sub(p, '', t, flags=re.S)
    t = re.sub(r'(?<![\w-])' + re.escape(nombre) + r'(?=\.(?:html|jpg))', '@', t)
    return [x.strip() for x in t.split('\n') if x.strip()]


def paginas(s):
    r = {k: [] for k in ('texto aprobado', 'metadatos', 'restos', 'igual que la base', 'enlaces y anclas', 'imagen al compartir', 'índice y sitemap')}
    base = leer(f'{s.dir}/{s.conf["pagina_base"]}.html')
    lineas_base = sin_lo_suyo(base, s.conf['pagina_base'])
    indice, sitemap = leer(f'{s.dir}/index.html'), leer('sitemap.xml')
    google = titulos_google.leer_archivo()
    if s.es:
        r['metadatos'] += titulos_google.repetidos()
    for f in s.todas:
        ruta, m = f'{s.dir}/{f}.html', s.pagina(f)
        if not os.path.exists(ruta):
            r['texto aprobado'].append(f'{ruta}: no existe')
            continue
        t, url = leer(ruta), f'{SITIO}{s.dir}/{f}.html'
        quien = f'{s.idioma} {f}'

        a, b = texto_md(s.texto(f)), limpio(cuerpo(t))
        if a != b:
            i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            r['texto aprobado'].append(f'{quien}: cambia en «…{a[max(0, i - 40):i + 40]}…» / «…{b[max(0, i - 40):i + 40]}…»')

        ld = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)[1])
        serie = s.serie_de(f)[0]['nombre']
        visible = lambda p: html.unescape(re.search(p, t, re.S)[1])
        if s.es:
            en_title, en_meta = google['titulos'].get(ruta), google['descripciones'].get(ruta, m['descripcion'])
            if not en_title:
                r['metadatos'].append(f'{quien}: sin título para Google en herramientas/titulos-google.txt')
            elif len(en_title) > titulos_google.MAXIMO:
                r['metadatos'].append(f'{quien}: el título para Google tiene {len(en_title)} caracteres')
        else:
            en_title, en_meta = f'{m["titulo"]} — José Javier Aznárez | {PUESTO["en"]}', m['descripcion']
        esperado = {
            'title': (visible(r'<title>(.*?)</title>'), en_title),
            'h1': (visible(r'<h1[^>]*>(.*?)</h1>'), m['titulo']),
            'headline': (ld['headline'], m['titulo']), 'description del ld+json': (ld['description'], m['descripcion']),
            'serie del ld+json': (ld['isPartOf']['name'], serie),
            'description': (visible(r'name="description" content="([^"]*)"'), en_meta),
            'og:description': (visible(r'property="og:description" content="([^"]*)"'), m['descripcion']),
            'og:title': (visible(r'property="og:title" content="([^"]*)"').split(' — José Javier')[0], m['titulo']),
            'canónica': (visible(r'rel="canonical" href="([^"]*)"'), url),
        }
        for idi, d in (('es', 'blog'), ('en', 'en/blog'), ('x-default', 'blog')):
            h = re.search(rf'hreflang="{idi}" href="([^"]*)"', t)
            hay_en = os.path.exists(f'en/blog/{f}.html')
            if idi != 'en' or hay_en:
                esperado['hreflang ' + idi] = (h and h[1], f'{SITIO}{d}/{f}.html')
        r['metadatos'] += [f'{quien}: {k}: «{x}»' for k, (x, y) in esperado.items() if x != y]
        try:
            if poner(ruta, 'articulo', t) != t:
                r['metadatos'].append(f'{quien}: datos estructurados sin poner al día (datos_estructurados.py)')
        except ValueError as e:
            r['metadatos'].append(f'{quien}: {e}')
        if len(re.findall(r'<h1[ >]', t)) != 1:
            r['metadatos'].append(f'{quien}: no hay un solo h1')
        if f'<html lang="{s.idioma}">' not in t:
            r['metadatos'].append(f'{quien}: lang')

        vis = t[t.index('<body'):]
        c = cuerpo(t)
        for que, hay in (('marcas de Markdown', '**' in c or ':::' in c or '](' in c), ('marcadores {{ }}', '{{' in t),
                         ('modo oscuro antiguo', "getItem('dark-mode')" in vis), ('notas de edición', re.search(r'BLOQUE PARA|Control de publicación|Informe de cambios', t)),
                         ('sin firma al final', not c.rstrip().endswith('<p class="article-signature">José Javier</p>'))):
            if hay:
                r['restos'].append(f'{quien}: {que}')
        nombre_base = s.conf['pagina_base']
        vecinas = {s.conf['anterior'], s.conf['siguiente']}
        if nombre_base not in vecinas and re.search(rf'(?<![\w-]){re.escape(nombre_base)}\.(html|jpg)', re.sub(re.escape(c), '', t)):
            r['restos'].append(f'{quien}: queda la dirección de la página base')
        if s.idioma == 'en':
            v = re.sub(r'<script.*?</script>|<style.*?</style>|<!--.*?-->', '', vis, flags=re.S)
            v = re.sub(r'<a href="\.\./\.\./blog/[^>]*>.*?</a>', '', v, flags=re.S)
            v = html.unescape(re.sub(r'<[^>]+>', ' ', v) + ' '.join(re.findall(r'(?:aria-label|alt|title)="([^"]*)"', v)))
            for nom in ('José', 'Aznárez', 'Música', 'Atención', 'Víctimas', 'Fundación'):
                v = v.replace(nom, '')
            esp = set(re.findall(r'[^\s.,]*[¿¡«»ñ][^\s.,]*|\b(?:Artículo|Serie|Siguiente|Anterior|Volver|Compartir|también|porque|cuando|está)\b', v))
            if esp:
                r['restos'].append(f'{quien}: parece que queda español: {sorted(esp)[:8]}')

        otras = sin_lo_suyo(t, f)
        if otras != lineas_base:
            dif = [x for x in lineas_base if x not in otras][:2] + [x for x in otras if x not in lineas_base][:2]
            r['igual que la base'].append(f'{quien}: fuera del texto hay {len(set(lineas_base) ^ set(otras))} líneas distintas: {[d[:90] for d in dif]}')

        if f'href="{f}.html"' not in indice:
            r['índice y sitemap'].append(f'{quien}: no está en {s.dir}/index.html (node herramientas/indice-blog.js)')
        if f'<loc>{url}</loc>' not in sitemap:
            r['índice y sitemap'].append(f'{quien}: no está en sitemap.xml (generate_sitemap.py)')
        og = re.search(r'property="og:image" content="([^"]*)"', t)
        if not og or not og[1].endswith(f'/{s.dir}/{f}.jpg') or not os.path.exists(og[1].replace(SITIO, '')):
            r['imagen al compartir'].append(f'{quien}: falta o no es la suya (imagenes-compartir.py)')

    rutas = [f'{s.dir}/{f}.html' for f in s.todas + [s.conf['anterior'], s.conf['siguiente'], 'index']]
    for ruta in dict.fromkeys(x for x in rutas if os.path.exists(x)):
        t = leer(ruta)
        for u in sorted(set(re.findall(r'(?:href|src)="([^"]+)"', t))):
            if re.match(r'(https?:|mailto:|tel:|data:|javascript:)', u):
                continue
            pag, _, ancla = u.partition('#')
            pag = pag.split('?')[0]
            destino = ruta if not pag else os.path.normpath(pag.lstrip('/') if pag.startswith('/') else os.path.join(os.path.dirname(ruta), pag))
            if not os.path.exists(destino):
                r['enlaces y anclas'].append(f'{ruta}: roto: {u}')
            elif ancla and destino.endswith('.html') and not re.search(rf'id="{re.escape(ancla)}"', leer(destino)):
                r['enlaces y anclas'].append(f'{ruta}: no existe el ancla: {u}')
    # la cadena entre series, en los dos sentidos
    cadena = [s.conf['anterior']] + s.todas + [s.conf['siguiente']]
    for x, y in zip(cadena, cadena[1:]):
        for de, a, hacia in ((x, y, 'next'), (y, x, 'prev')):
            ruta = f'{s.dir}/{de}.html'
            if not os.path.exists(ruta):
                continue
            e = re.search(rf'<a href="([^"]+)" class="(?:series-card series-card|article-nav)-{hacia}"', leer(ruta))
            if not e:
                avisos.append(f'{ruta} no tiene «{"Siguiente" if hacia == "next" else "Anterior"}»')
            elif os.path.basename(e[1]) != a + '.html':
                r['enlaces y anclas'].append(f'{ruta}: «{hacia}» lleva a {e[1]}, no a {a}')
    for k, v in r.items():
        apartado(f'{k} ({s.idioma.upper()})', v)


def pagina_del_blog():
    """Datos, frases cotidianas, página del blog y buscador: lo comprueban sus propias herramientas."""
    for nombre, orden in (('página del blog, portada, tema y minutos de cada lectura, y frases del buscador', ['node', 'herramientas/indice-blog.js', '--comprobar']),
                          ('buscador: ayuda en crisis y violencia, y búsquedas', ['node', 'herramientas/probar-buscador.js'])):
        try:
            x = subprocess.run(orden, capture_output=True, text=True)
        except FileNotFoundError:
            sin_mirar.append(f'{nombre}: falta Node')
            continue
        malos = [l[2:] for l in x.stdout.splitlines() if l.startswith('✗ ')]
        apartado(nombre, malos or ([x.stderr.strip()[-300:]] if x.returncode else []))


def paridad_paginas(es, en):
    malos = []
    que = {'escenas': 'scenario-block"', 'recuadros': 'infobox"', 'ejercicios': 'practice-block"', 'diálogos': 'dialog-block"', 'h2': '<h2', 'h3': '<h3',
           'listas': '<[uo]l', 'puntos': '<li', 'tablas': '<table', 'negritas': '<strong', 'cursivas': '<em>', 'enlaces': '<a ', 'anclas': ' id="'}
    for f in es.todas:
        a, b = (cuerpo(leer(f'{s.dir}/{f}.html')) for s in (es, en))
        for k, p in que.items():
            x, y = len(re.findall(p, a)), len(re.findall(p, b))
            if x != y:
                malos.append(f'{f}: {k}: ES {x} · EN {y}')
    return aceptadas(es, malos)


# ---------- navegador
def navegador(series):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sin_mirar.append('los botones en el móvil: falta Playwright (pip install playwright)')
        return

    class Mudo(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=RAIZ))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    raiz = f'http://127.0.0.1:{srv.server_port}/'
    anchos, botones, errores = [], [], []
    try:
        with sync_playwright() as p:
            try:
                nav = p.chromium.launch()
            except Exception:
                nav = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
            ctx = nav.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith((raiz, 'data:')) else r.abort())
            pg = ctx.new_page()
            donde = ['']
            pg.on('pageerror', lambda e: errores.append(f'{donde[0]}: {e}'))
            for s in series:
                probar = {x for _, ps in s.partes for x in (ps[0], ps[-1])}
                for f in s.todas:
                    donde[0] = f'{s.idioma} {f}'
                    pg.goto(f'{raiz}{s.dir}/{f}.html', wait_until='domcontentloaded')
                    ancho = pg.evaluate('document.documentElement.scrollWidth')
                    if ancho > 390:
                        anchos.append(f'{donde[0]}: se sale de la pantalla ({ancho} px)')
                    if f not in probar:
                        continue
                    pg.evaluate("""() => document.querySelectorAll('.cookie-banner, #cookie-banner').forEach(e => e.remove())""")
                    for nombre, boton, abierto in (
                            ('el menú', '#hamburger-btn', "document.getElementById('hamburger-btn').getAttribute('aria-expanded') === 'true'"),
                            ('la apariencia', '#dark-toggle', "!!document.getElementById('menu-apariencia') && !document.getElementById('menu-apariencia').hidden"),
                            ('la lectura inmersiva', '#immersive-toggle', "document.body.classList.contains('immersive-mode')")):
                        try:
                            if pg.evaluate(abierto):
                                botones.append(f'{donde[0]}: {nombre} ya estaba abierto antes de pulsar')
                            pg.tap(boton, timeout=4000)
                            pg.wait_for_function(abierto, timeout=3000)
                            if nombre != 'la lectura inmersiva':
                                pg.keyboard.press('Escape')
                                pg.reload(wait_until='domcontentloaded')
                        except Exception as e:
                            botones.append(f'{donde[0]}: {nombre} no se abre ({str(e).splitlines()[0][:90]})')
                    pg.evaluate('sessionStorage.clear(); localStorage.clear()')
            nav.close()
    except Exception as e:
        sin_mirar.append(f'los botones en el móvil: el navegador no arranca ({str(e).splitlines()[0][:120]})')
        return
    finally:
        srv.shutdown()
    apartado('ancho en el móvil', anchos)
    apartado('menú, apariencia y lectura inmersiva al pulsarlos (primera y última parte de cada serie)', botones)
    apartado('errores de los scripts', sorted(set(errores)))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    op = {a for a in sys.argv[1:] if a.startswith('--')}
    if len(args) != 1 or op - {'--textos', '--solo-es', '--sin-navegador'}:
        sys.exit(__doc__)
    carpeta = os.path.abspath(args[0])
    os.chdir(RAIZ)
    try:
        series = [Serie(carpeta, 'es')]
        if '--solo-es' in op:
            sin_mirar.append('la versión inglesa')
        else:
            series.append(Serie(carpeta, 'en'))
            apartado('misma estructura en los dos textos', paridad_textos(*series))
        for s in series:
            apartado(f'teléfonos de ayuda ({s.idioma.upper()})', telefonos(s))
            apartado(f'metadescripciones ({s.idioma.upper()})', descripciones(s))
            if s.idioma == 'en':
                repetidas(s)
        if '--textos' in op:
            sin_mirar.append('las páginas (solo se han mirado los textos)')
        else:
            for s in series:
                paginas(s)
            pagina_del_blog()
            if len(series) == 2 and not any('no existe' in x and 'texto aprobado' in x for x in fallos):
                apartado('misma estructura en las dos páginas', paridad_paginas(*series))
            if '--sin-navegador' in op:
                sin_mirar.append('los botones en el móvil (--sin-navegador)')
            else:
                navegador(series)
    except ErrorDeTexto as e:
        fallos.append(str(e))
        sin_mirar.append('lo demás: se ha parado en ese fallo')
    sin_mirar.append('que el inglés suene natural, y que los datos de los recursos de ayuda estén al día')

    print(f'Bien ({len(bien)}):')
    print(''.join(f'  ✓ {x}\n' for x in bien) or '  nada\n')
    print(f'Fallos ({len(fallos)}):')
    print(''.join(f'  ✗ {x}\n' for x in fallos) or '  ninguno\n')
    if avisos:
        print('Avisos:\n' + ''.join(f'  ! {x}\n' for x in dict.fromkeys(avisos)))
    print('No comprobado:\n' + ''.join(f'  – {x}\n' for x in dict.fromkeys(sin_mirar)))
    sys.exit(1 if fallos else 0)


if __name__ == '__main__':
    main()
