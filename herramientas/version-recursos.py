#!/usr/bin/env python3
"""Versión de los archivos comunes — josejavieraznarez.com

Los navegadores guardan css/comun.css, js/comun.js y js/tema.js durante un
rato. Si se publica una página nueva que necesita una versión nueva de esos
archivos, el navegador puede seguir usando la antigua y la página se ve rota
(menús sin estilo, fotos enormes…).

Para evitarlo, cada página los enlaza con «?v=» y una huella de su contenido.
Cuando el contenido cambia, cambia la huella y el navegador descarga el nuevo.

Uso, desde la raíz del repo, SIEMPRE que se toque uno de esos archivos:
    python3 herramientas/version-recursos.py
"""
import glob, hashlib, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECURSOS = ['css/comun.css', 'js/comun.js', 'js/tema.js']

huellas = {r: hashlib.sha1(open(os.path.join(RAIZ, r), 'rb').read()).hexdigest()[:10] for r in RECURSOS}
cambiadas = 0
for ruta in glob.glob('**/*.html', root_dir=RAIZ, recursive=True):
    p = os.path.join(RAIZ, ruta)
    t = open(p, encoding='utf-8').read()
    n = t
    for r, h in huellas.items():
        n = re.sub(r'(["\'])/' + re.escape(r) + r'(?:\?v=[\w.-]*)?\1', lambda m: f'{m.group(1)}/{r}?v={h}{m.group(1)}', n)
    if n != t:
        open(p, 'w', encoding='utf-8').write(n)
        cambiadas += 1
for r, h in huellas.items():
    print(f'  {r}  ?v={h}')
print(f'Páginas actualizadas: {cambiadas}')
