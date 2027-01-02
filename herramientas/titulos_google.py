#!/usr/bin/env python3
"""Pone en las páginas, en español y en inglés, su título y su descripción para Google.

Los textos están en herramientas/titulos-google.txt. Solo cambia <title> y la
meta descripción: ni el h1, ni og:title, ni og:description, ni los datos
estructurados.

Uso, desde cualquier carpeta:
    python3 herramientas/titulos_google.py              # los escribe en las páginas
    python3 herramientas/titulos_google.py --comprobar  # solo comprueba; sale con 1 si algo falla

maquetar-serie.py apunta aquí los de las series nuevas.
"""
import collections, glob, html, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCHIVO = os.path.join(RAIZ, 'herramientas/titulos-google.txt')
SECCIONES = {'## Títulos': 'titulos', '## Descripciones': 'descripciones',
             '## Descripción de los datos estructurados': 'datos'}
TITLE = re.compile(r'(<title>)(.*?)(</title>)', re.S)
META = re.compile(r'(<meta name="description" content=")([^"]*)(")')
MAXIMO = 60


def leer_archivo():
    r = {k: {} for k in SECCIONES.values()}
    seccion = None
    with open(ARCHIVO, encoding='utf-8') as f:
        for ln in f.read().split('\n'):
            if ln in SECCIONES:
                seccion = SECCIONES[ln]
            elif ln and not ln.startswith('#'):
                ruta, texto = ln.split(' | ', 1)
                if ruta in r[seccion]:
                    raise ValueError(f'titulos-google.txt: {ruta} está dos veces en «{seccion}»')
                r[seccion][ruta] = texto
    return r


def apuntar(seccion, ruta, texto):
    """Añade o cambia una línea, sin tocar las demás."""
    cabecera = next(k for k, v in SECCIONES.items() if v == seccion)
    with open(ARCHIVO, encoding='utf-8') as f:
        lineas = f.read().rstrip('\n').split('\n')
    i = lineas.index(cabecera)
    fin = next((j for j in range(i + 1, len(lineas)) if lineas[j] in SECCIONES), len(lineas))
    for j in range(i + 1, fin):
        if lineas[j].startswith(ruta + ' | '):
            lineas[j] = f'{ruta} | {texto}'
            break
    else:
        while not lineas[fin - 1]:
            fin -= 1
        lineas.insert(fin, f'{ruta} | {texto}')
    with open(ARCHIVO, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lineas) + '\n')


def escapado(s, en_atributo=False):
    s = s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return s.replace('"', '&quot;') if en_atributo else s


def poner(ruta, t, datos):
    for patron, seccion, atributo in ((TITLE, 'titulos', False), (META, 'descripciones', True)):
        if ruta in datos[seccion]:
            nuevo = escapado(datos[seccion][ruta], atributo)
            t, n = patron.subn(lambda m: m[1] + nuevo + m[3], t)
            if n != 1:
                raise ValueError(f'{ruta}: «{seccion}» aparece {n} veces en la página')
    return t


def repetidos():
    """Títulos iguales entre dos páginas cualesquiera de la web (sin contar redirecciones ni noindex)."""
    vistos = collections.defaultdict(list)
    for f in glob.glob(os.path.join(RAIZ, '**', '*.html'), recursive=True):
        ruta = os.path.relpath(f, RAIZ)
        if ruta.startswith(('borradores', 'node_modules', '.')) or ruta == 'blog-template.html':
            continue
        with open(f, encoding='utf-8') as fh:
            t = fh.read()
        if 'http-equiv="refresh"' in t or 'noindex' in t[:t.find('</head>')]:
            continue
        m = TITLE.search(t)
        if m:
            vistos[' '.join(html.unescape(m[2]).split()).casefold()].append(ruta)
    return [f'título repetido en {", ".join(sorted(v))}' for v in vistos.values() if len(v) > 1]


def main():
    comprobar = '--comprobar' in sys.argv[1:]
    datos, fallos, cambiadas = leer_archivo(), [], 0
    rutas = sorted(set(datos['titulos']) | set(datos['descripciones']))
    for ruta in rutas:
        completa = os.path.join(RAIZ, ruta)
        if not os.path.exists(completa):
            fallos.append(f'{ruta}: no existe')
            continue
        with open(completa, encoding='utf-8') as f:
            t = f.read()
        try:
            r = poner(ruta, t, datos)
        except ValueError as e:
            fallos.append(str(e))
            continue
        if r != t and comprobar:
            fallos.append(f'{ruta}: no lleva el texto de titulos-google.txt')
        elif r != t:
            with open(completa, 'w', encoding='utf-8') as f:
                f.write(r)
            cambiadas += 1
    fallos += [f'{r}: título de {len(x)} caracteres' for r, x in datos['titulos'].items() if len(x) > MAXIMO]
    fallos += repetidos()
    for x in fallos:
        print(x)
    print(f'{len(datos["titulos"])} títulos y {len(datos["descripciones"])} descripciones; '
          f'{cambiadas} páginas cambiadas, {len(fallos)} fallos')
    sys.exit(1 if fallos else 0)


if __name__ == '__main__':
    main()
