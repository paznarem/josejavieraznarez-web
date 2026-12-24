#!/usr/bin/env python3
"""Parte los párrafos largos de un texto en español por donde los va a partir la web.

La página no enseña párrafos de más de 78 palabras: lectura-cuerpo.js los corta entre dos
frases. Con esto el corte se hace ya en el Markdown, antes de que lo lea José Javier, para que
apruebe el texto como se va a ver. No cambia, añade ni quita ninguna palabra.

Uso, desde la raíz del repo:
    python3 herramientas/partir_parrafos.py borradores/<serie>/es/*.md               los parte
    python3 herramientas/partir_parrafos.py --comprobar borradores/<serie>/es/*.md   solo dice cuáles

Se quedan enteros, como en la página, la entradilla, los diálogos, las citas, las listas y las
tablas, y los párrafos que no tienen por dónde cortarse (quedarían menos de 22 palabras a un lado).
También el aviso en negrita que a veces va antes de la entradilla: ese lo parte la página.
"""
import json, os, re, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serie_comun import RAIZ, leer


def inline(s):
    s = s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', s).replace('\n', '<br>\n')


def parrafos(texto):
    """[(principio, fin)] de los párrafos que la página puede partir."""
    marcada = re.search(r'^:::\s*entradilla', texto, re.M)
    r, caja, hay_h2, entradilla, pos, abierto = [], None, False, bool(marcada), 0, None

    def cerrar(fin):
        nonlocal abierto, entradilla
        if abierto is None:
            return
        ini, abierto = abierto, None
        s = texto[ini:fin].rstrip('\n')
        if caja in ('dialogo', 'entradilla') or re.match(r'(#|- |\d+\. |\||> )', s) or s == 'José Javier':
            return
        if caja is None and re.fullmatch(r'\*(?!\*)[^\n]+\*', s) and not r and not entradilla and re.fullmatch(r'\s*# [^\n]+\n+', texto[:ini]):
            return      # el subtítulo
        if caja is None and not entradilla and not hay_h2:
            # la entradilla; o el aviso en negrita que va antes: partido, su segunda mitad pasaría por entradilla
            entradilla = not s.startswith('**')
            return
        r.append((ini, ini + len(s)))

    for ln in texto.splitlines(keepends=True):
        t = ln.strip()
        m = re.match(r':::\s*(\w+)', t)
        if not t or t.startswith(':::') or t.startswith('#'):
            cerrar(pos)
            if m:
                caja = m[1]
            elif t == ':::':
                caja = None
            elif t.startswith('## '):
                hay_h2 = True
        elif abierto is None:
            abierto = pos
        pos += len(ln)
    cerrar(pos)
    return r


def partir(texto, idioma='es'):
    """(texto con los párrafos partidos, comienzos de los que se han partido)."""
    sitios = parrafos(texto)
    x = subprocess.run(['node', os.path.join(RAIZ, 'herramientas/lectura-cuerpo.js'), '--partir', idioma],
                       input=json.dumps([inline(texto[a:b]) for a, b in sitios]), capture_output=True, text=True)
    if x.returncode:
        raise RuntimeError(x.stderr.strip()[-300:])
    partidos, final = [], texto
    for (a, b), trozos in reversed(list(zip(sitios, json.loads(x.stdout)))):
        if len(trozos) == 1:
            continue
        s = texto[a:b]
        palabras = list(re.finditer(r'\S+', s))
        if len(palabras) != sum(trozos):
            raise RuntimeError(f'no cuadran las palabras de «{s[:60]}…»')
        partes, n = [], 0
        for k in trozos:
            partes.append(s[palabras[n].start():palabras[n + k - 1].end()])
            n += k
        final = final[:a] + '\n\n'.join(partes) + final[b:]
        partidos.insert(0, ' '.join(s.split()[:9]))
    if final.split() != texto.split():
        raise RuntimeError('el texto partido no es el mismo')
    return final, partidos


def main():
    comprobar, rutas = '--comprobar' in sys.argv, [a for a in sys.argv[1:] if not a.startswith('--')]
    if not rutas:
        sys.exit(__doc__)
    total = 0
    for ruta in rutas:
        final, partidos = partir(leer(ruta))
        total += len(partidos)
        for s in partidos:
            print(f'{os.path.basename(ruta)}: {"se partirá" if comprobar else "partido"}: «{s}…»')
        if partidos and not comprobar:
            with open(ruta, 'w', encoding='utf-8') as f:
                f.write(final)
    print(f'{total} párrafos {"por partir" if comprobar else "partidos"}')


if __name__ == '__main__':
    main()
