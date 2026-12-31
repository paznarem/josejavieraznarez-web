#!/usr/bin/env python3
"""Compara las páginas inglesas cambiadas con las de main: solo debe cambiar el texto.

Uso, desde la raíz del repo:
    python3 herramientas/comparar-ingles.py              todas las páginas cambiadas
    python3 herramientas/comparar-ingles.py --seguridad  además, el antes y el ahora de las
                                                         frases con teléfonos, riesgo o violencia
    python3 herramientas/comparar-ingles.py --frases     cuántas frases cambian en cada página
    … --base <rama o commit>                             compara con otra base (por defecto, origin/main)

Qué mira: que no cambie ningún archivo en español; mismas etiquetas, en el mismo
orden y con los mismos atributos (salvo los textos: content, alt, title,
aria-label); mismos enlaces; mismo número de negritas y cursivas; mismos números
de teléfono y las mismas veces «in Spain» y «local emergency number» en cada
bloque; JSON-LD válido y con los mismos campos; y, en el texto nuevo, palabras
dobles y contracciones mal puestas («how you're.», «to it's called»).

No dice si el inglés suena bien: eso solo se ve leyendo. No cambia ningún archivo.
"""
import difflib, html, json, re, subprocess, sys

TEXTOS = {'content', 'alt', 'title', 'aria-label'}
BLOQUE = re.compile(r'<(p|li|h1|h2|h3|title|td|th)\b[^>]*>(.*?)</\1>', re.S)
TELEFONOS = re.compile(r'(?<!\d)(?:112|024|016|900 20 20 10|600 000 016|116 111)(?!\d)')
SEGURIDAD = re.compile(r'(?<!\d)(?:112|024|016|900 20 20 10|600 000 016|116 111)(?!\d)|emergency|suicid|taking your (?:own )?life|victim of|suffered a crime|'
                       r'harming (?:your|my)self|violen|threat|risk of|afraid (?:of doing|you might do) harm|surveillance|monitored|coercive', re.I)
# Contracción donde el inglés no la admite (final de frase o ante una pausa) y restos de sustituir a ciegas
CONTRACCION = re.compile(r"\b(?:I'm|I've|(?:you|we|they)'(?:re|ve|ll|d)|(?:it|that|there|he|she)'s)(?=[.,;:?!)\"]|$)"
                         r"|\b(?:to|like|for|of|with|from) (?:it|that)'s (?:called|met|and)\b"
                         r"|\b(?:how|where|who)[^.?!]{0,25} (?:you|they|we)'re (?:and|after|or|but)\b", re.I)


def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True, check=True).stdout


def junto(t):
    """Sin los cortes de los párrafos largos, que lecturas.js pone según lo que ocupa el texto."""
    return re.sub(r'(?<=</p>)\s*(?=<p>)', '', t).replace('</p><p>', ' ')


def etiquetas(t):
    """Las etiquetas, en orden, sin los atributos que son texto."""
    t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
    t = re.sub(r'(<script type="application/ld\+json">).*?(</script>)', r'\1\2', t, flags=re.S)
    # Llevan el título de la lectura y la huella del buscador: cambian solos con el texto
    t = re.sub(r'(<a class="boton" id="share-whatsapp" href=")[^"]*', r'\1', t)
    t = re.sub(r'(data-indice="buscador\.json\?v=)\w+', r'\1', t)
    out = []
    for x in re.findall(r'<[a-zA-Z/!](?:[^<>"\']|"[^"]*"|\'[^\']*\')*>', t):
        out.append(re.sub(r'\s([\w-]+)="[^"]*"', lambda m: ' ' + m[1] if m[1] in TEXTOS else m[0], x))
    return out


def limpio(h):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', h)).split())


def bloques(t):
    return [limpio(m[2]) for m in BLOQUE.finditer(t)]


def frases(s):
    return [x for x in re.split(r'(?<=[.?!])\s+|(?<=[.?!]["”)])\s+', s) if x]


def fuera_del_texto(t):
    """Estilos y scripts, que no deben cambiar."""
    return re.findall(r'<style.*?</style>|<script(?! type="application/ld\+json").*?</script>', t, re.S)


def json_ld(t):
    return [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)]


def forma(x):
    if isinstance(x, dict):
        return {k: (v if k.startswith('@') or k in ('url', 'image', 'inLanguage', 'position') else forma(v)) for k, v in x.items()}
    return [forma(v) for v in x] if isinstance(x, list) else type(x).__name__


def main():
    a = sys.argv[1:]
    base = a[a.index('--base') + 1] if '--base' in a else 'origin/main'
    base = git('merge-base', base, 'HEAD').strip()
    cambiados = [f for f in git('diff', '--name-only', base).split('\n') if f]
    fallos = [f'archivo en español cambiado: {f}' for f in cambiados if f.endswith('.html') and not f.startswith('en/')]
    paginas = [f for f in cambiados if f.startswith('en/') and f.endswith('.html')]
    seguridad, avisos, total = [], [], 0
    for f in paginas:
        antes, ahora = junto(git('show', f'{base}:{f}')), junto(open(f, encoding='utf-8').read())
        e1, e2 = etiquetas(antes), etiquetas(ahora)
        if e1 != e2:
            d = [x for x in difflib.unified_diff(e1, e2, lineterm='', n=0) if x[:1] in '+-' and x[:3] not in ('+++', '---')]
            fallos.append(f'{f}: etiquetas distintas: {d[:4]}')
        if fuera_del_texto(antes) != fuera_del_texto(ahora):
            fallos.append(f'{f}: cambia un estilo o un script')
        try:
            if forma(json_ld(antes)) != forma(json_ld(ahora)):
                fallos.append(f'{f}: el JSON-LD cambia de campos')
        except ValueError as x:
            try:
                json_ld(antes)
                fallos.append(f'{f}: JSON-LD no válido ({x})')
            except ValueError:
                avisos.append(f'{f}: el JSON-LD ya no era válido antes del cambio ({x})')
        b1, b2 = bloques(antes), bloques(ahora)
        if len(b1) != len(b2):
            fallos.append(f'{f}: {len(b1)} bloques antes y {len(b2)} ahora')
            continue
        n = 0
        for x, y in zip(b1, b2):
            if x == y:
                continue
            for que, r in (('teléfonos', TELEFONOS), ('«in Spain»', re.compile('in Spain', re.I)),
                           ('«local emergency number»', re.compile('local emergency number'))):
                if sorted(z.lower() for z in r.findall(x)) != sorted(z.lower() for z in r.findall(y)):
                    fallos.append(f'{f}: cambian {que} en «{y[:70]}…»')
            for m in re.finditer(r'\b(\w+) \1\b', y, re.I):
                if m[0].lower() not in ('that that', 'had had') and m[0] not in x:
                    fallos.append(f'{f}: palabra doble «{m[0]}» en «{y[:70]}…»')
            for m in CONTRACCION.finditer(y):
                fallos.append(f'{f}: revisar la contracción «{y[max(0, m.start() - 25):m.end() + 15]}»')
            f1, f2 = frases(x), frases(y)
            for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, f1, f2, autojunk=False).get_opcodes():
                if op == 'equal':
                    continue
                n += max(i2 - i1, j2 - j1)
                v, w = ' '.join(f1[i1:i2]), ' '.join(f2[j1:j2])
                if SEGURIDAD.search(v) or SEGURIDAD.search(w):
                    seguridad.append((f, v, w))
        total += n
        if '--frases' in a:
            print(f'{n:5}  {f}')
    if '--seguridad' in a:
        juntas = {}
        for f, v, w in seguridad:
            juntas.setdefault((v, w), []).append(f)
        for (v, w), fs in juntas.items():
            print(f'\n{fs[0]}' + (f' y {len(fs) - 1} más' if len(fs) > 1 else '') + f'\n  ANTES: {v}\n  AHORA: {w}')
    print(f'\n{len(paginas)} páginas inglesas cambiadas, {total} frases distintas.')
    for x in avisos:
        print('AVISO  ' + x)
    print('\n'.join('FALLO  ' + x for x in fallos) if fallos else 'Sin fallos: solo cambia el texto.')
    sys.exit(bool(fallos))


if __name__ == '__main__':
    main()
