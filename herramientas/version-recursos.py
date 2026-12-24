#!/usr/bin/env python3
"""Versión de los archivos comunes — josejavieraznarez.com

Los navegadores guardan los archivos comunes (css/comun.css, js/comun.js,
js/tema.js…) y los de la página del blog durante un rato. Si se publica una
página nueva que necesita una versión nueva de esos archivos, el navegador
puede seguir usando la antigua y la página se ve rota (menús sin estilo,
fotos enormes…).

Para evitarlo, cada página los enlaza con «?v=» y una huella de su contenido.
Cuando el contenido cambia, cambia la huella y el navegador descarga el nuevo.

Las fuentes (/fuentes/) no llevan «?v=»: la versión va en el nombre del
archivo, que es el mismo en css/comun.css y en el «preload» de las páginas.
Aquí solo se comprueba que las enlazadas existen y que ninguna página llama a
Google Fonts.

Uso, desde la raíz del repo, SIEMPRE que se toque uno de esos archivos:
    python3 herramientas/version-recursos.py
"""
import glob, hashlib, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECURSOS = ['css/comun.css', 'css/blog.css', 'css/portada.css', 'css/paginas.css', 'css/articulo.css', 'js/comun.js', 'js/tema.js', 'js/buscador.js', 'js/blog.js', 'js/portada.js', 'js/paginas.js', 'js/articulo.js']

huellas = {r: hashlib.sha1(open(os.path.join(RAIZ, r), 'rb').read()).hexdigest()[:10] for r in RECURSOS}
cambiadas = 0
avisos = []


def revisar_fuentes(ruta, texto):
    for f in sorted(set(re.findall(r'["\'(](/fuentes/[^"\')]+)', texto))):
        if not os.path.exists(os.path.join(RAIZ, f.lstrip('/'))):
            avisos.append(f'{ruta}: no existe {f}')
    if re.search(r'fonts\.(?:googleapis|gstatic)\.com', texto):
        avisos.append(f'{ruta}: llama a Google Fonts')


revisar_fuentes('css/comun.css', open(os.path.join(RAIZ, 'css/comun.css'), encoding='utf-8').read())
for ruta in glob.glob('**/*.html', root_dir=RAIZ, recursive=True):
    p = os.path.join(RAIZ, ruta)
    t = open(p, encoding='utf-8').read()
    n = t
    for r, h in huellas.items():
        n = re.sub(r'(["\'])/' + re.escape(r) + r'(?:\?v=[\w.-]*)?\1', lambda m: f'{m.group(1)}/{r}?v={h}{m.group(1)}', n)
    if n != t:
        open(p, 'w', encoding='utf-8').write(n)
        cambiadas += 1
    revisar_fuentes(ruta, n)
for r, h in huellas.items():
    print(f'  {r}  ?v={h}')
print(f'Páginas actualizadas: {cambiadas}')
if avisos:
    print(f'Fuentes, fallos ({len(avisos)}):', *avisos[:20], sep='\n  ')
    sys.exit(1)
