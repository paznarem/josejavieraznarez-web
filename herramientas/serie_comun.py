"""Lo que comparten maquetar-serie.py, comprobar-serie.py y partir_parrafos.py: leer los textos de
una serie o de un artículo suelto (Markdown y .json) y convertirlos en bloques. No se ejecuta solo.

El formato de los textos está en herramientas/README-series.md.
"""
import json, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ::: nombre → clase del bloque en la página
CONTENEDORES = {
    'recuadro': 'infobox',
    'escena': 'scenario-block',
    'practica': 'practice-block',
    'sintesis': 'emotional-block',
    'cierre': 'closing-block',
    'dialogo': 'dialog-block',
    'nota': 'collapsible-note',      # nota plegada: «:::nota Etiqueta | Título»
    'entradilla': 'article-intro',   # solo si no es el primer párrafo
}
CON_ROTULO = ('recuadro', 'escena', 'nota')


class ErrorDeTexto(Exception):
    """Algo del texto o de los .json no se puede maquetar tal como está."""


def leer(ruta):
    with open(ruta, encoding='utf-8') as f:
        return f.read()


def acotacion(linea):
    """En un diálogo, lo que no dice nadie: «(Se queda en silencio.)» o, si va sin paréntesis,
    la línea entera entre asteriscos. Devuelve el texto que se ve, o None si es el turno de alguien."""
    if linea.startswith('('):
        return linea
    if re.fullmatch(r'\*(?!\*).+\*', linea):
        return linea[1:-1]
    return None


def turno(linea):
    """«JJ: texto» o «JJ— texto» → (quién, «» o «—», texto). None si la línea no es el turno de nadie."""
    m = re.match(r'([^\s:()—][^:()—]{0,24})(?:: |(—) )(.+)$', linea)
    return m and (m[1], m[2] or '', m[3])


def _bloque(buf):
    s = buf[0]
    m = re.match(r'(#{1,3}) (.*?)(?: \{#([\w-]+)\})?$', s)
    if m:
        if len(buf) > 1:
            raise ErrorDeTexto(f'falta una línea en blanco después del título: {s!r}')
        return ('h%d' % len(m[1]), m[2], m[3] or '')
    if s.startswith('- '):
        if not all(x.startswith('- ') for x in buf):
            raise ErrorDeTexto(f'lista con líneas que no empiezan por «- »: {s!r}')
        return ('ul', [x[2:] for x in buf])
    if re.match(r'\d+\. ', s):
        if not all(re.match(r'\d+\. ', x) for x in buf):
            raise ErrorDeTexto(f'lista numerada con líneas sin número: {s!r}')
        return ('ol', [re.sub(r'^\d+\. ', '', x) for x in buf])
    if s.startswith('> '):
        if not all(x.startswith('> ') for x in buf):
            raise ErrorDeTexto(f'cita con líneas que no empiezan por «> »: {s!r}')
        return ('cita', [x[2:] for x in buf])
    if s.startswith('|'):
        filas = [[c.strip() for c in x.strip().strip('|').split('|')] for x in buf]
        if len(filas) < 3 or not all(re.fullmatch(r':?-+:?', c) for c in filas[1]):
            raise ErrorDeTexto(f'tabla sin cabecera o sin la línea de guiones: {s!r}')
        if len({len(f) for f in filas}) != 1:
            raise ErrorDeTexto(f'tabla con filas de distinto número de columnas: {s!r}')
        return ('tabla', [filas[0]] + filas[2:])
    for x in buf:
        if re.match(r'(>|#|```|\||---+$|\*\*\*+$|\* |\[BLOQUE)', x):
            raise ErrorDeTexto(f'esto no se sabe maquetar: {x[:90]!r}')
    return ('p', buf[:])


def bloques(texto):
    """Markdown → lista de bloques. Un contenedor es ('caja', tipo, ancla, rótulo, [bloques])."""
    fuera, salida, buf, caja = [], None, [], None
    salida = fuera

    def cerrar():
        if buf:
            if caja and caja[1] == 'dialogo':
                salida.extend(('turno', x) for x in buf)
            else:
                salida.append(_bloque(buf))
            buf.clear()

    for ln in texto.strip('\n').split('\n'):
        ln = ln.rstrip()
        m = re.match(r':::\s*(\w+)(?:#([\w-]+))?(?: (.+))?$', ln)
        if m:
            cerrar()
            if caja:
                raise ErrorDeTexto(f'un «:::» dentro de otro: {ln!r}')
            tipo, ancla, rotulo = m[1], m[2] or '', m[3] or ''
            if tipo not in CONTENEDORES:
                raise ErrorDeTexto(f'bloque desconocido: {ln!r}')
            if rotulo and tipo not in CON_ROTULO:
                raise ErrorDeTexto(f'este bloque no lleva rótulo: {ln!r}')
            if tipo == 'nota' and ' | ' not in rotulo:
                raise ErrorDeTexto(f'la nota plegada lleva «:::nota Etiqueta | Título»: {ln!r}')
            caja = ('caja', tipo, ancla, rotulo, [])
            fuera.append(caja)
            salida = caja[4]
        elif ln == ':::':
            cerrar()
            if not caja:
                raise ErrorDeTexto('hay un «:::» de cierre sin abrir')
            caja, salida = None, fuera
        elif not ln:
            cerrar()
        else:
            buf.append(ln)
    if caja:
        raise ErrorDeTexto(f'falta cerrar un «:::{caja[1]}»')
    cerrar()
    return fuera


def firma(bs):
    """Forma de un texto sin su contenido: para comparar español e inglés."""
    r = []
    for b in bs:
        if b[0] == 'caja':
            r.append(('caja', b[1], b[2], bool(b[3]), firma(b[4])))
        elif b[0] in ('ul', 'ol', 'p', 'cita'):
            r.append((b[0], len(b[1])))
        elif b[0] == 'tabla':
            r.append(('tabla', len(b[1]), len(b[1][0])))
        elif b[0] == 'turno':
            r.append(('turno', acotacion(b[1]) is not None, (turno(b[1]) or ' ')[0] == 'JJ'))
        else:
            r.append((b[0], b[2]))
    return r


class Serie:
    """Los textos de una entrega: una serie, varias que se publican juntas o un artículo suelto (n = 1)."""

    def __init__(self, carpeta, idioma):
        self.carpeta, self.idioma = carpeta, idioma
        self.es = idioma == 'es'
        self.dir = 'blog' if self.es else 'en/blog'
        self.conf = json.loads(leer(os.path.join(carpeta, 'serie.json')))
        if not os.path.exists(os.path.join(carpeta, idioma, 'meta.json')):
            raise ErrorDeTexto(f'falta {idioma}/meta.json' + ('' if self.es else ': si todavía no hay textos en inglés, añade --solo-es'))
        self.meta = json.loads(leer(os.path.join(carpeta, idioma, 'meta.json')))
        self.series = self.meta['series']
        self.partes = []          # [(serie, [direcciones])]
        for s in self.series:
            self.partes.append((s, [s['base'] if i == 1 else f"{s['base']}-{i}" for i in range(1, s['n'] + 1)]))
        self.todas = [p for _, ps in self.partes for p in ps]
        if len(set(self.todas)) != len(self.todas):
            raise ErrorDeTexto('dos partes con la misma dirección')
        faltan = set(self.todas) ^ set(self.meta['paginas'])
        if faltan:
            raise ErrorDeTexto(f'{idioma}/meta.json: no cuadran las páginas: {sorted(faltan)}')

    def serie_de(self, f):
        return next((s, ps) for s, ps in self.partes if f in ps)

    def pagina(self, f):
        return self.meta['paginas'][f]

    def ruta_texto(self, f):
        return os.path.join(self.carpeta, self.idioma, f + '.md')

    def texto(self, f):
        """Bloques del cuerpo, comprobando que título y subtítulo son los de meta.json."""
        try:
            bs = bloques(leer(self.ruta_texto(f)))
        except ErrorDeTexto as e:
            raise ErrorDeTexto(f'{self.idioma}/{f}.md: {e}')
        m = self.pagina(f)
        if bs[0][:2] != ('h1', m['titulo']):
            raise ErrorDeTexto(f"{self.idioma}/{f}.md: el título no es el de meta.json: {bs[0][1]!r} ≠ {m['titulo']!r}")
        sub = m.get('subtitulo')        # un artículo suelto puede no llevarlo
        if sub and bs[1] != ('p', [f'*{sub}*']):
            raise ErrorDeTexto(f"{self.idioma}/{f}.md: el subtítulo no es el de meta.json: {bs[1][1]!r}")
        if bs[-1] != ('p', ['José Javier']):
            raise ErrorDeTexto(f'{self.idioma}/{f}.md: la última línea no es la firma')
        return bs[2:] if sub else bs[1:]
