#!/usr/bin/env python3
"""Datos estructurados (JSON-LD) de «Sobre mí», las dos portadas y los artículos.

Uso, desde cualquier carpeta:
    python3 herramientas/datos_estructurados.py              # los escribe en las páginas
    python3 herramientas/datos_estructurados.py --comprobar  # solo comprueba; sale con 1 si algo falla

Se puede repetir: solo cambia el bloque <script type="application/ld+json">.
Los artículos toman todo de la propia página (h1, og:description, og:image,
canónica e idioma) y de herramientas/blog/datos.json (la serie y su posición). No se usan <title> ni la meta
descripción, que son solo para Google (titulos_google.py). Hay que ejecutarlo después de
imagenes-compartir.py, que es quien pone la imagen de cada página.
Sin fechas: la web solo muestra el año de la última revisión.
"""
import glob, html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import titulos_google

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITIO = 'https://josejavieraznarez.com/'

# La misma persona en toda la web. La faceta musical no va aquí (guía del proyecto).
PERSONA_ID = SITIO + 'sobre-mi.html#jose-javier'
NOMBRE = 'José Javier Aznárez Barrio'
ALTERNATIVOS = ['José Javier Aznárez', 'Javier Aznárez', 'J. J. Aznárez']
PUESTO = {'es': 'Psicólogo Contextual', 'en': 'Contextual Psychologist'}
SOBRE_MI = {'es': SITIO + 'sobre-mi.html', 'en': SITIO + 'en/sobre-mi.html'}
FOTO = SITIO + 'sobre-mi-foto-900.jpg'
ACBS = {'@type': 'Organization', 'name': 'Association for Contextual Behavioral Science (ACBS)'}
REDES = ['https://www.instagram.com/jjaznarez.psicologo/',
         'https://www.instagram.com/jjaznarez.psychologist/',
         'https://www.tiktok.com/@jjaznarez.psicologo',
         'https://www.linkedin.com/in/jose-javier-aznarez-barrio/']
CONTACTO = {'@type': 'ContactPoint', 'telephone': '+34628301511',
            'email': 'psicologo_terapiacontextual@josejavieraznarez.com'}

PORTADA = {
    'es': {'url': SITIO,
           'name': NOMBRE + ' — Psicólogo Contextual',
           'description': 'Psicoterapia contextual online. Acompañamiento psicológico y crianza consciente basados en ciencia contextual-conductual.',
           'serviceType': ['Psicoterapia contextual', 'Acompañamiento en crianza', 'Terapia ACT online']},
    'en': {'url': SITIO + 'en/',
           'name': NOMBRE + ' — Contextual Psychologist',
           'description': 'Online contextual psychotherapy. Psychological support and conscious parenting grounded in Contextual Behavioral Science.',
           'serviceType': ['Contextual psychotherapy', 'Parenting support', 'Online ACT therapy']},
}

BLOQUE = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)


# ---------- los datos
def persona(idioma, completa=False):
    p = {'@type': 'Person', '@id': PERSONA_ID, 'name': NOMBRE, 'url': SOBRE_MI[idioma]}
    if completa:
        p.update({
            'alternateName': ALTERNATIVOS, 'image': FOTO, 'jobTitle': PUESTO[idioma],
            'alumniOf': [{'@type': 'CollegeOrUniversity', 'name': 'Universidad Nacional de Educación a Distancia (UNED)'},
                         {'@type': 'CollegeOrUniversity', 'name': 'Universidad de Almería'}],
            'memberOf': ACBS,
            'hasCredential': {'@type': 'EducationalOccupationalCredential',
                              'credentialCategory': {'es': 'Psicólogo colegiado', 'en': 'Registered psychologist'}[idioma],
                              'identifier': 'COP-N-02089',
                              'recognizedBy': {'@type': 'Organization', 'name': 'Colegio Oficial de Psicólogos de Navarra'}},
            'sameAs': REDES})
    return p


def sobre_mi(idioma, titulo):
    return {'@context': 'https://schema.org', '@type': 'ProfilePage', 'name': titulo, 'url': SOBRE_MI[idioma],
            'inLanguage': idioma, 'mainEntity': persona(idioma, completa=True)}


def servicio(idioma):
    """Sin precios y sin limitarlo a un país. Las sesiones son en español también en la página inglesa."""
    d = PORTADA[idioma]
    quien = persona(idioma)
    quien.update({'alternateName': ALTERNATIVOS, 'jobTitle': PUESTO[idioma], 'memberOf': ACBS})
    return {'@context': 'https://schema.org', '@type': 'Service', 'name': d['name'], 'description': d['description'],
            'url': d['url'], 'serviceType': d['serviceType'], 'provider': quien,
            'availableChannel': {'@type': 'ServiceChannel', 'serviceUrl': d['url'], 'availableLanguage': 'es',
                                 'servicePhone': CONTACTO}}


PAREJA = {
    'es': ('Acompañamiento online en dificultades de pareja y familia',
           ['Acompañamiento en dificultades de pareja', 'Acompañamiento en dificultades familiares']),
    'en': ('Online support for relationship and family difficulties',
           ['Support for relationship difficulties', 'Support for family difficulties']),
}


ACT = {'es': ('Terapia de aceptación y compromiso (ACT) online',
              ['Terapia de aceptación y compromiso (ACT)', 'Terapias contextuales']),
       'en': ('Online Acceptance and Commitment Therapy (ACT)',
              ['Acceptance and Commitment Therapy (ACT)', 'Contextual therapies'])}
SERVICIOS = {'pareja': PAREJA, 'act': ACT}


def servicio_propio(tipo, idioma, url, descripcion):
    """Páginas de servicio (pareja y familia, ACT): sin precios."""
    nombre, clases = SERVICIOS[tipo][idioma]
    quien = persona(idioma)
    quien.update({'jobTitle': PUESTO[idioma]})
    return {'@context': 'https://schema.org', '@type': 'Service',
            'name': nombre, 'description': descripcion, 'url': url,
            'serviceType': clases,
            'provider': quien,
            'availableChannel': {'@type': 'ServiceChannel', 'serviceUrl': url, 'availableLanguage': 'es',
                                 'servicePhone': CONTACTO}}


def articulo(idioma, url, titulo, descripcion, imagen, serie=None, posicion=None):
    d = {'@context': 'https://schema.org', '@type': 'Article', 'headline': titulo, 'description': descripcion,
         'url': url, 'mainEntityOfPage': url, 'image': imagen, 'inLanguage': idioma}
    if serie:
        d['isPartOf'] = {'@type': 'CreativeWorkSeries', 'name': serie}
        d['position'] = posicion
    autor = persona(idioma)
    autor['jobTitle'] = PUESTO[idioma]
    d['author'] = autor
    d['publisher'] = {'@type': 'Person', '@id': PERSONA_ID, 'name': NOMBRE}
    return d


def escrito(datos):
    """El JSON tal como va dentro de la etiqueta <script>."""
    j = json.dumps(datos, ensure_ascii=False, indent=2).replace('</', '<\\/').replace('\n', '\n    ')
    return f'<script type="application/ld+json">\n    {j}\n    </script>'


# ---------- las páginas
def leer(ruta):
    with open(os.path.join(RAIZ, ruta), encoding='utf-8') as f:
        return f.read()


def texto(fragmento):
    s = re.sub(r'<br\s*/?>', ' ', fragmento)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', s)).split())


def uno(patron, t, ruta, que):
    r = re.findall(patron, t, re.S)
    if len(r) != 1:
        raise ValueError(f'{ruta}: «{que}» aparece {len(r)} veces')
    return r[0]


def paginas():
    """Las páginas que llevan datos propios: portadas, «Sobre mí» y artículos."""
    r = [('index.html', 'portada'), ('en/index.html', 'portada'),
         ('sobre-mi.html', 'sobre-mi'), ('en/sobre-mi.html', 'sobre-mi'),
         ('acompanamiento-pareja-familia.html', 'pareja'), ('en/acompanamiento-pareja-familia.html', 'pareja'),
         ('terapia-aceptacion-compromiso.html', 'act'), ('en/terapia-aceptacion-compromiso.html', 'act')]
    for d in ('blog', 'en/blog'):
        for f in sorted(glob.glob(os.path.join(RAIZ, d, '*.html'))):
            ruta = f'{d}/{os.path.basename(f)}'
            if not ruta.endswith('/index.html') and 'http-equiv="refresh"' not in leer(ruta):
                r.append((ruta, 'articulo'))
    return r


def serie_de(ruta, idioma):
    """(nombre de la serie, posición) de un artículo; (None, None) si va suelto."""
    slug = os.path.basename(ruta)[:-5]
    s = next((x for x in json.loads(leer('herramientas/blog/datos.json'))['series'] if slug in x['lecturas']), None)
    if s is None:
        raise ValueError(f'{ruta}: no está en herramientas/blog/datos.json')
    if len(s['lecturas']) == 1:
        return None, None
    if idioma not in s:
        raise ValueError(f'datos.json: a «{s["id"]}» le falta el nombre en {idioma.upper()}')
    return s[idioma]['nombre'], s['lecturas'].index(slug) + 1


def esperado(ruta, tipo, t):
    idioma = uno(r'<html[^>]*\blang="([a-z]+)"', t, ruta, 'lang')
    url = uno(r'<link rel="canonical" href="([^"]*)"', t, ruta, 'canónica')
    if tipo == 'portada':
        datos = servicio(idioma)
    elif tipo in SERVICIOS:
        datos = servicio_propio(tipo, 'en' if ruta.startswith('en/') else 'es', url, html.unescape(uno(r'<meta name="description" content="([^"]*)"', t, ruta, 'descripción')))
    elif tipo == 'sobre-mi':
        datos = sobre_mi(idioma, texto(uno(r'<meta property="og:title" content="([^"]*)"', t, ruta, 'og:title')))
    else:
        cuerpo = re.sub(r'<!--.*?-->', '', t, flags=re.S)
        serie, posicion = serie_de(ruta, idioma)
        imagen = uno(r'<meta property="og:image" content="([^"]*)"', t, ruta, 'og:image')
        if not imagen.startswith(SITIO) or not os.path.exists(os.path.join(RAIZ, imagen[len(SITIO):])):
            raise ValueError(f'{ruta}: la imagen no existe: {imagen}')
        descripcion = titulos_google.leer_archivo()['datos'].get(ruta) or html.unescape(
            uno(r'<meta property="og:description" content="([^"]*)"', t, ruta, 'og:description'))
        datos = articulo(idioma, url, texto(uno(r'<h1[^>]*>(.*?)</h1>', cuerpo, ruta, 'h1')), descripcion,
                         imagen, serie, posicion)
    if datos['url'] != url:
        raise ValueError(f'{ruta}: la URL de los datos ({datos["url"]}) no es la canónica ({url})')
    if idioma != ('en' if ruta.startswith('en/') else 'es'):
        raise ValueError(f'{ruta}: idioma inesperado: {idioma}')
    return datos


def poner(ruta, tipo, t):
    """La página con su bloque al día. Las demás etiquetas ld+json (WebSite, FAQPage) no se tocan."""
    nuevo = escrito(esperado(ruta, tipo, t))
    if tipo == 'articulo':
        propios = list(BLOQUE.finditer(t))
    else:
        tipos = {'portada': ('"Service"', '"ProfessionalService"'), 'sobre-mi': ('"ProfilePage"',), 'pareja': ('"Service"',), 'act': ('"Service"',)}[tipo]
        propios = [m for m in BLOQUE.finditer(t) if any(f'"@type": {x}' in m[1] for x in tipos)]
    if len(propios) == 1:
        m = propios[0]
        return t[:m.start()] + nuevo + t[m.end():]
    if not propios and tipo in ('sobre-mi', 'pareja', 'act'):
        return t.replace('</head>', f'    {nuevo}\n</head>', 1)
    raise ValueError(f'{ruta}: {len(propios)} bloques ld+json propios (se esperaba uno)')


def validos():
    """Todo bloque ld+json de la web se puede leer."""
    malos = []
    for f in glob.glob(os.path.join(RAIZ, '**', '*.html'), recursive=True):
        ruta = os.path.relpath(f, RAIZ)
        if ruta.startswith(('borradores', 'node_modules', '.')):
            continue
        for b in BLOQUE.findall(leer(ruta)):
            try:
                json.loads(b)
            except ValueError as e:
                malos.append(f'{ruta}: JSON no válido: {e}')
    return sorted(malos)


def main():
    comprobar = '--comprobar' in sys.argv[1:]
    fallos, cambiadas, n = [], 0, 0
    for ruta, tipo in paginas():
        n += 1
        t = leer(ruta)
        try:
            r = poner(ruta, tipo, t)
        except ValueError as e:
            fallos.append(str(e))
            continue
        if r == t:
            continue
        if comprobar:
            fallos.append(f'{ruta}: datos estructurados sin poner al día')
        else:
            with open(os.path.join(RAIZ, ruta), 'w', encoding='utf-8') as f:
                f.write(r)
            cambiadas += 1
    fallos += validos()
    print('\n'.join(fallos))
    print(f'{n} páginas revisadas, {cambiadas} cambiadas, {len(fallos)} fallos')
    sys.exit(1 if fallos else 0)


if __name__ == '__main__':
    main()
