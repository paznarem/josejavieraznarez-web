#!/usr/bin/env python3
"""Prepara la relectura del inglés por lectores que no lo han traducido (traduccion-articulo, paso 4).

Reparte las lecturas y deja a cada lector un solo archivo con todo lo que necesita: el encargo, qué
lecturas le tocan, lo que suele fallar y las filas del glosario que salen en sus textos. Así no lee
el glosario entero, que es más largo que sus lecturas.

Uso, desde la raíz del repo, con todas las lecturas ya traducidas:
    python3 herramientas/preparar-lectores.py borradores/<serie>

Deja en borradores/<serie>/:
    en-antes/              copia intacta del inglés, para ver después qué ha cambiado
    lectores/lector-N.md   lo que se le da al lector N; escribe sus propuestas en propuestas-N.json
"""
import json, os, re, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serie_comun import RAIZ, leer

PALABRAS = 12000   # por lector, como mucho
LECTURAS = 6       # por lector, como mucho
LECTORES = 8       # por serie; si salen más, se le pregunta a Pablo

ENCARGO = """# Your job

You are an American English editor with a native ear and experience in popular psychology writing. The texts below are blog articles for general readers, many of them going through a hard time. They were translated from Spanish and you are the first fresh reader. When you finish, nobody should be able to tell that they are translations, and a reader who is distressed or tired should understand every sentence the first time.

1. Read this whole file first. The words and fixed sentences in the glossary are not to be changed. The help paragraphs (024, 112, 016, the Crime Victim Support Offices) are the same across the whole site: flag them only if something is wrong, or misleading in that place.
2. Read each of your files in full, from beginning to end. Don't look for patterns with a script. Don't open any Spanish text, any other folder or any other reader's work.
3. Flag every sentence that:
   - a native speaker wouldn't write that way, or would have to read twice;
   - could be misunderstood, above all next to a warning about danger or a phone number;
   - explains a psychological idea in a way that is unclear or seems to contradict the rest;
   - leaves you unsure who is who, or doesn't sound like a real person talking, in a dialogue.
4. Leave alone what already reads well. Don't rewrite for taste, shorten, simplify technical terms or soften "can", "may" and "sometimes". There is no number of changes to reach: a page with none is a good page, and a page that needs many gets many.
5. Don't change the articles. Write your proposals to the JSON file named below: a list, in reading order, of objects with
   - "file": the file name
   - "before": the exact text to replace, copied character for character, long enough to appear only once in the file, with its Markdown marks
   - "after": your proposal, with the same bold, italics and links
   - "why": a few words
   - "type": "necessary" (a native reader would stop, misunderstand it or notice the translation) or "improvement" (correct, but clearly better your way)
   Check with Python that the JSON is valid and that every "before" appears exactly once in its file.
6. Final answer, under 200 words: which files you read in full, how many proposals of each type, any error of meaning you suspect and any problem that repeats.
"""


def orden(nombre):
    m = re.fullmatch(r'(.*?)(?:-(\d+))?\.md', nombre)
    return m[1], int(m[2] or 1)


def repartir(lecturas):
    """Grupos de lecturas seguidas, parecidos en palabras y dentro de los dos máximos."""
    total = sum(n for _, n in lecturas)
    for k in range(max(1, -(-total // PALABRAS), -(-len(lecturas) // LECTURAS)), len(lecturas) + 1):
        grupos, resto = [], list(lecturas)
        for q in range(k, 0, -1):
            meta, g, s = sum(n for _, n in resto) / q, [], 0
            while resto and (not g or (len(g) < LECTURAS and s + resto[0][1] <= PALABRAS
                                       and abs(s + resto[0][1] - meta) <= abs(s - meta))):
                if len(resto) < q:
                    break
                g.append(resto[0][0]); s += resto.pop(0)[1]
            grupos.append((g, s))
        if not resto and all(g for g, _ in grupos):
            return grupos
    return [([f], n) for f, n in lecturas]


def llano(s):
    s = s.replace('’', "'").replace('“', '"').replace('”', '"').lower()
    return re.sub(r'\s+', ' ', re.sub(r'[*_`]|\]\([^)]*\)|\[', '', s))


def glosario(texto):
    """Las filas del glosario cuyo inglés sale en el texto, con el título de su tabla."""
    texto, fuera, titulo, vistas = llano(texto), [], '', set()
    for linea in leer(os.path.join(RAIZ, 'translation-glossary.md')).splitlines():
        if linea.startswith('#'):
            titulo = '### ' + linea.lstrip('# ')
        elif re.match(r'\|\s*[^-|\s]', linea) and linea.count('|') >= 3:
            ingles = re.split(r'(?<!\\)\|', linea.strip().strip('|'))[1]
            # «A / B», «A (nota)», «Algo…: resto (…)»: basta con que salga una de las partes
            partes = re.split(r' / |;|…|\.\.\.|\([^)]*\)|—', re.sub(r'\s\[[^\]]*\]', '', ingles))
            claves = [llano(p).strip(' .,:"«»') for p in partes]
            if ingles.strip() in vistas:
                continue
            if any(len(c) > 3 and re.search(r'(?<!\w)' + re.escape(c), texto) for c in claves):
                vistas.add(ingles.strip())
                if titulo:
                    fuera += ['', titulo, '']
                    titulo = ''
                fuera.append('- ' + ingles.strip())
    return '\n'.join(fuera).strip()


def lo_que_falla():
    p = leer(os.path.join(RAIZ, '.claude/skills/traduccion-articulo/references/procedimiento.md'))
    trozos = []
    for ini, fin in (('### Lo que suele fallar', '\n## Paso 4'), ('**Tipografía**', '\n**Estructura**')):
        if p.count(ini) != 1 or fin not in p[p.index(ini):]:
            sys.exit(f'procedimiento.md ha cambiado: no encuentro {ini!r}. Hay que ajustar este script.')
        i = p.index(ini)
        trozos.append(p[i:p.index(fin, i)].strip())
    return '\n\n'.join(trozos)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    base = os.path.abspath(sys.argv[1])
    en, antes, salida = (os.path.join(base, x) for x in ('en', 'en-antes', 'lectores'))
    archivos = sorted((f for f in os.listdir(en) if f.endswith('.md')), key=orden)
    if not archivos:
        sys.exit(f'No hay lecturas en {en}')
    if os.path.exists(antes):
        sys.exit(f'Ya existe {antes}: la relectura ya se preparó. Si hay que repetirla, bórralo antes.')
    shutil.copytree(en, antes)
    os.makedirs(salida, exist_ok=True)
    meta = os.path.join(en, 'meta.json')
    paginas = json.loads(leer(meta)).get('paginas', {}) if os.path.exists(meta) else {}
    guia = lo_que_falla()
    textos = {f: leer(os.path.join(en, f)) for f in archivos}
    grupos = repartir([(f, len(textos[f].split())) for f in archivos])
    for n, (suyas, palabras) in enumerate(grupos, 1):
        descripciones = [f'- `{f}`: {paginas[f[:-3]]["descripcion"]}' for f in suyas
                         if paginas.get(f[:-3], {}).get('descripcion')]
        glos = glosario('\n'.join(textos[f] for f in suyas) + '\n'.join(descripciones))
        partes = [ENCARGO, '## Your files\n', '\n'.join('- ' + os.path.join(en, f) for f in suyas),
                  f'\nWrite your proposals to {os.path.join(salida, f"propuestas-{n}.json")}\n']
        if descripciones:
            partes += ['### Their descriptions for Google (at most 160 characters)\n',
                       'Read them too. To change one, use "file": "meta.json".\n', '\n'.join(descripciones) + '\n']
        partes += ['## Glossary: not to be changed\n', glos + '\n',
                   '## What usually goes wrong, and typography (in Spanish, with English examples)\n', guia + '\n']
        texto = '\n'.join(partes)
        with open(os.path.join(salida, f'lector-{n}.md'), 'w', encoding='utf-8') as f:
            f.write(texto)
        print(f'Lector {n}: {len(suyas)} lectura{"s" * (len(suyas) > 1)}, {palabras} palabras (instrucciones: {len(texto.split())}) · '
              f'{suyas[0]} … {suyas[-1]}')
    if len(grupos) > LECTORES:
        print(f'! Salen {len(grupos)} lectores y el máximo es {LECTORES}: dile a Pablo cuántos y por qué, y espera su sí.')


if __name__ == '__main__':
    main()
