#!/usr/bin/env python3
"""Maqueta una serie del blog a partir de sus textos aprobados.

Lee los Markdown de borradores/<serie>/es (o /en) y crea una página por parte,
tomando como base una página de la serie publicada más reciente. Escribe también
los enlaces de las dos páginas vecinas, apunta los títulos para Google
en herramientas/titulos-google.txt y apunta la serie en el archivo de datos
del blog (herramientas/blog/datos.json).

Uso, desde la raíz del repo:
    python3 herramientas/maquetar-serie.py borradores/<serie> es
    python3 herramientas/maquetar-serie.py borradores/<serie> en

Se puede repetir las veces que haga falta: rehace las páginas enteras. Si algo
del texto no se sabe maquetar, se para sin escribir nada y dice qué es.
Formato de los textos: herramientas/README-series.md. Después:
    python3 herramientas/comprobar-serie.py borradores/<serie>
"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serie_comun import RAIZ, CONTENEDORES, ErrorDeTexto, Serie, leer
from datos_estructurados import PUESTO, SITIO, articulo as datos_articulo, escrito
import titulos_google

TXT = {
    'es': dict(serie='Serie', art='Artículo', de='de', SERIE='SERIE', ant='← Anterior', sig='Siguiente →',
               puesto=PUESTO['es']),
    'en': dict(serie='Series', art='Article', de='of', SERIE='SERIES', ant='← Previous', sig='Next →',
               puesto=PUESTO['en']),
}
DATOS = 'herramientas/blog/datos.json'
PENDIENTE = '<!-- TODO: update link when EN version exists -->'


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def attr(s):
    return esc(s).replace('"', '&quot;')


def una(patron, nuevo, texto, que, flags=re.S):
    """Sustituye y exige que haya exactamente una coincidencia."""
    r, n = re.subn(patron, nuevo, texto, flags=flags)
    if n != 1:
        raise ErrorDeTexto(f'la página base no es como se esperaba: «{que}» aparece {n} veces')
    return r


class Maqueta:
    def __init__(self, serie):
        self.s, self.t = serie, TXT[serie.idioma]
        self.salidas, self.avisos = {}, []
        self.google, self.apuntes = titulos_google.leer_archivo(), []
        self.base_nombre = serie.conf['pagina_base']
        if self.base_nombre in serie.todas:
            raise ErrorDeTexto('la página base no puede ser una de las que se van a crear')
        self.base = self.leer_pagina(self.base_nombre)

    # ---------- utilidades
    def ruta(self, f):
        return f'{self.s.dir}/{f}.html'

    def leer_pagina(self, f):
        r = self.ruta(f)
        return self.salidas.get(r) or leer(r)

    def titulo(self, f):
        if f in self.s.todas:
            return self.s.pagina(f)['titulo']
        r = self.ruta(f)
        if not os.path.exists(r) and not self.s.es:
            r = f'blog/{f}.html'
        return html.unescape(re.sub(r'<[^>]+>', '', re.search(r'<h1[^>]*>(.*?)</h1>', leer(r), re.S)[1])).strip()

    def enlace(self, u):
        """Dirección final de un enlace interno y, si no hay versión inglesa, el TODO."""
        if u.startswith(('#', 'http', 'mailto:', 'tel:', '../')):
            return u, ''
        pag = u.split('#')[0]
        if pag[:-5] in self.s.todas or os.path.exists(f'{self.s.dir}/{pag}'):
            return u, ''
        if not self.s.es and os.path.exists(f'blog/{pag}'):
            return f'../../blog/{u}', PENDIENTE
        raise ErrorDeTexto(f'enlace a una página que no existe: {u}')

    # ---------- cuerpo
    def linea(self, s):
        todos = []
        s = esc(s)

        def link(m):
            u, t = self.enlace(m[2])
            if t:
                todos.append(t)
            return f'<a href="{u}">{m[1]}</a>'
        s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, s)
        s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
        s = re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
        return s + ''.join(dict.fromkeys(todos))

    def pintar(self, bs, sangria, entrada=None):
        out, p = [], ' ' * sangria
        for i, b in enumerate(bs):
            k = b[0]
            if k in ('h2', 'h3'):
                ida = f' id="{b[2]}"' if b[2] else ''
                out.append(f'{p}<{k}{ida}>{self.linea(b[1])}</{k}>')
            elif k == 'h1':
                raise ErrorDeTexto(f'un segundo título principal en el cuerpo: {b[1]!r}')
            elif k in ('ul', 'ol'):
                items = '\n'.join(f'{p}    <li>{self.linea(x)}</li>' for x in b[1])
                out.append(f'{p}<{k}>\n{items}\n{p}</{k}>')
            elif k == 'tabla':
                cab = '\n'.join(f'{p}<th>{self.linea(c)}</th>' for c in b[1][0])
                fil = '\n'.join(f'{p}<tr>' + ''.join(f'<td>{self.linea(c)}</td>' for c in f) + '</tr>' for f in b[1][1:])
                out.append(f'{p}<div class="table-wrap">\n{p}<table class="article-table">\n{p}<thead><tr>\n{cab}\n{p}</tr></thead>\n'
                           f'{p}<tbody>\n{fil}\n{p}</tbody>\n{p}</table>\n{p}</div>')
            elif k == 'turno':
                m = re.match(r'([^\s:()][^:()]{0,24}): (.+)$', b[1])
                if b[1].startswith('('):
                    out.append(f'{p}<p class="dialog-stage">{self.linea(b[1])}</p>')
                elif m:
                    clase = 'dialog-jj' if m[1] == 'JJ' else 'dialog-m'
                    out.append(f'{p}<p class="{clase}"><span class="speaker">{esc(m[1])}</span> {self.linea(m[2])}</p>')
                else:
                    raise ErrorDeTexto(f'línea de diálogo sin «JJ:», «M:» o «(acotación)»: {b[1][:80]!r}')
            elif k == 'p':
                cuerpo = '<br>\n'.join(self.linea(x) for x in b[1])
                clase = (' class="article-signature"' if b[1] == ['José Javier'] else
                         ' class="article-intro"' if i == entrada else '')
                out.append(f'{p}<p{clase}>{cuerpo}</p>')
            else:
                _, tipo, ancla, rotulo, dentro = b
                if tipo == 'entradilla':
                    if len(dentro) != 1 or dentro[0][0] != 'p':
                        raise ErrorDeTexto('la «:::entradilla» lleva un solo párrafo')
                    out.append(self.pintar(dentro, sangria, 0))
                    continue
                ida = f' id="{ancla}"' if ancla else ''
                cab = ''
                if rotulo and tipo == 'recuadro':
                    cab = f'{p}    <div class="infobox-label">{self.linea(rotulo)}</div>\n\n'
                elif rotulo:
                    cab = f'{p}    <span class="scenario-label">{self.linea(rotulo)}</span>\n'
                junta = self.pintar(dentro, sangria + 4)
                if tipo == 'dialogo':
                    junta = junta.replace('\n\n', '\n')
                out.append(f'{p}<div class="{CONTENEDORES[tipo]}"{ida}>\n{cab}{junta}\n{p}</div>')
        return '\n\n'.join(out)

    @staticmethod
    def entrada(bs):
        """El primer párrafo antes de cualquier subtítulo va como entradilla, salvo si es una
        línea en negrita o si el texto marca otra con «:::entradilla»."""
        if any(b[0] == 'caja' and b[1] == 'entradilla' for b in bs):
            return None
        for i, b in enumerate(bs):
            if b[0] == 'h2':
                return None
            if b[0] == 'p' and not b[1][0].startswith('**'):
                return i
        return None

    def tema(self, s, ps):
        """El tema del blog de una serie: el de serie.json o, si no lo trae, el que ya tiene en datos.json."""
        d = json.loads(leer(DATOS))
        ya = next((x['tema'] for x in d['series'] if ps[0] in x['lecturas']), None)
        cual, temas = s.get('tema') or self.s.conf.get('tema') or ya, {x['id']: x for x in d['temas']}
        if cual not in temas:
            raise ErrorDeTexto(f'serie.json: falta «tema», o no es uno de los del blog: {", ".join(temas)}')
        return temas[cual]

    # ---------- piezas de la página
    def para_google(self, f, m):
        """(<title>, meta descripción). En español, el título para Google sale de meta.json
        («titulo_google») o de herramientas/titulos-google.txt, donde queda apuntado."""
        if not self.s.es:
            return f'{m["titulo"]} — José Javier Aznárez | {self.t["puesto"]}', m['descripcion']
        ruta, textos = self.ruta(f), {}
        for seccion, clave in (('titulos', 'titulo_google'), ('descripciones', 'descripcion_google')):
            textos[seccion] = m.get(clave) or self.google[seccion].get(ruta)
            if m.get(clave) and m[clave] != self.google[seccion].get(ruta):
                self.apuntes.append((seccion, ruta, m[clave]))
        titulo = textos['titulos']
        if not titulo:
            raise ErrorDeTexto(f'es/meta.json: falta «titulo_google» en «{f}» (hasta {titulos_google.MAXIMO} caracteres)')
        if len(titulo) > titulos_google.MAXIMO:
            raise ErrorDeTexto(f'es/meta.json: el «titulo_google» de «{f}» tiene {len(titulo)} caracteres')
        return titulo, textos['descripciones'] or m['descripcion']

    def vecinas(self, f):
        cadena = [self.s.conf['anterior']] + self.s.todas + [self.s.conf['siguiente']]
        i = cadena.index(f)
        return cadena[i - 1], cadena[i + 1]

    def href(self, f):
        return self.enlace(f + '.html')[0]

    def navegacion(self, f, s, n, N):
        def tarjeta(u, clase, d):
            return (f'        <a href="{self.href(u)}" class="series-card series-card-{clase}">\n'
                    f'            <span class="series-card-direction">{d}</span>\n'
                    f'            <span class="series-card-title">{esc(self.titulo(u))}</span>\n'
                    f'            <span class="series-card-summary"></span>\n'
                    f'        </a>\n')
        ant, sig = self.vecinas(f)
        return ('<div class="article-nav series-transition">\n'
                '        <div class="series-transition-context">\n'
                f'            <span class="series-transition-label">{self.t["SERIE"]}: {esc(s["nombre"])}</span>\n'
                f'            <span class="series-transition-progress">{self.t["art"]} {n} {self.t["de"]} {N}</span>\n'
                '        </div>\n'
                '        <div class="series-transition-cards">\n'
                + tarjeta(ant, 'prev', self.t['ant']) + tarjeta(sig, 'next', self.t['sig']) +
                '        </div>\n    </div>\n    ')

    def relacionados(self, f, ps, n):
        N = len(ps)
        rel = [p for p in ps[max(0, min(n - 3, N - 4)):][:4] if p != f][:3]
        for _, otras in self.s.partes:        # si la serie es corta, se completa con la otra
            if len(rel) < 3 and otras is not ps:
                rel.append(otras[0])
        return '\n'.join(
            f'                <a href="{p}.html" class="related-card">\n'
            f'                    <div class="related-card-category">{self.t["serie"]}: {esc(self.s.serie_de(p)[0]["nombre"])}</div>\n'
            f'                    <h3>{esc(self.titulo(p))}</h3>\n'
            f'                </a>' for p in rel)

    def construir(self, f):
        s, ps = self.s.serie_de(f)
        n, N, m = ps.index(f) + 1, len(ps), self.s.pagina(f)
        titulo, desc = m['titulo'], m['descripcion']
        cuerpo = self.s.texto(f)
        t = self.base

        # metadatos
        en_title, en_meta = self.para_google(f, m)
        t = una(r'<title>.*?</title>', lambda _: f'<title>{esc(en_title)}</title>', t, 'title')
        for campo, valor in (('name="description"', en_meta), ('property="og:description"', desc),
                             ('property="og:title"', titulo + ' — José Javier Aznárez'), ('property="og:image:alt"', titulo)):
            t = una(rf'(<meta {campo} content=")[^"]*(")', lambda x: x[1] + attr(valor) + x[2], t, campo)
        ld = escrito(datos_articulo(self.s.idioma, f'{SITIO}{self.ruta(f)}', titulo, desc,
                              f'{SITIO}og/{self.s.dir}/{f}.jpg', s['nombre'], n))
        t = una(r'<script type="application/ld\+json">.*?</script>', lambda _: ld, t, 'ld+json')
        # el nombre de la base puede ser el principio de otro (…-2 y …-21): se exige que acabe ahí
        t = re.sub(r'(?<![\w-])' + re.escape(self.base_nombre) + r'(?=\.(?:html|jpg))', f, t)

        # cabecera
        indice = '\n'.join(
            f'                    <li class="series-index-current">{i}. {esc(self.titulo(p))}</li>' if p == f else
            f'                    <li><a href="{p}.html">{i}. {esc(self.titulo(p))}</a></li>' for i, p in enumerate(ps, 1))
        # aproximado: el exacto, el mismo que en la página del blog, lo pone después indice-blog.js
        palabras = len(re.sub(r'\]\([^)]*\)|[#*:\[\]]', ' ', leer(self.s.ruta_texto(f))).split())
        minutos = max(1, round(palabras / 200))
        tema = self.tema(s, ps)
        t = una(r'<a class="article-category"[^>]*>.*?</a>',
                lambda _: f'<a class="article-category" href="index.html#{tema["id"]}">{esc(tema[self.s.idioma]["nombre"])}</a>', t, 'tema')
        insignia = f'{self.t["serie"]}: {s["nombre"]} · {self.t["art"]} {n} {self.t["de"]} {N}'
        t = una(r'(<span class="series-badge">).*?(</span>)', lambda x: x[1] + esc(insignia) + x[2], t, 'insignia')
        t = una(r'(<ul class="series-index-list">\n).*?(\n                </ul>)', lambda x: x[1] + indice + x[2], t, 'índice de la serie')
        t = una(r'(<h1 id="contenido">).*?(</h1>)', lambda x: x[1] + esc(titulo) + x[2], t, 'h1')
        t = una(r'(<p class="article-subtitle">).*?(</p>)', lambda x: x[1] + esc(m['subtitulo']) + x[2], t, 'subtítulo')
        t = una(r'(<span class="reading-time">)\d+', lambda x: x[1] + str(minutos), t, 'tiempo de lectura')

        # cuerpo, navegación y relacionados
        articulo = f'<article class="article-body">\n\n{self.pintar(cuerpo, 8, self.entrada(cuerpo))}\n\n    </article>'
        t = una(r'<article class="article-body">.*?</article>', lambda _: articulo, t, 'cuerpo')
        t = una(r'<div class="article-nav series-transition">.*?(?=<!-- SHARE BAR -->)', lambda _: self.navegacion(f, s, n, N), t, 'navegación')
        t = una(r'(<div class="related-grid">\n).*?(\n            </div>\n        </div>\n    </section>)',
                lambda x: x[1] + self.relacionados(f, ps, n) + x[2], t, 'relacionados')

        clases = set(re.findall(r'class="([\w-]+)"', articulo)) - {'speaker'}
        estilo = ''.join(re.findall(r'<style.*?</style>', t, re.S))
        sin = sorted(c for c in clases if f'.{c}' not in re.sub(r'(?:html|body)\.dark-mode[^{]*\{[^}]*\}', '', estilo))
        if sin:
            self.avisos.append(f'{f}: la página base no trae el CSS de {", ".join(sin)}: cópialo de blog-template.html a las páginas nuevas')
        self.salidas[self.ruta(f)] = t

    # ---------- páginas vecinas y archivo de datos
    def vecina(self, f, hacia, destino):
        """Pone en la página vecina el enlace a la serie nueva."""
        r = self.ruta(f)
        if not os.path.exists(r):
            self.avisos.append(f'{r} no existe: su enlace no se ha puesto')
            return
        t = self.leer_pagina(f)
        for contenedor, clase_t in ((f'series-card series-card-{hacia}', 'series-card-title'), (f'article-nav-{hacia}', 'article-nav-title')):
            pat = rf'<a href="[^"]+" class="{contenedor}">(.*?<span class="{clase_t}">).*?(</span>)'
            t2, n = re.subn(pat, lambda x: f'<a href="{destino}.html" class="{contenedor}">{x[1]}{esc(self.titulo(destino))}{x[2]}', t, count=1, flags=re.S)
            if n:
                self.salidas[r] = t2
                return
        que = 'Siguiente' if hacia == 'next' else 'Anterior'
        self.avisos.append(f'{r} no tiene «{que}»: no enlaza con la serie nueva')

    def datos(self):
        """Apunta la serie en herramientas/blog/datos.json, de donde salen la página del blog,
        el buscador y el orden. La página la escribe después indice-blog.js."""
        d = json.loads(leer(DATOS))
        series, idioma = d['series'], self.s.idioma
        despues = self.s.conf.get('indice_despues_de', self.s.conf['anterior'])
        temas = {x['id']: x for x in d['temas']}
        for s, ps in self.s.partes:
            tema = s.get('tema') or self.s.conf.get('tema')
            entrada = next((x for x in series if ps[0] in x['lecturas']), None)
            if entrada is None:
                if tema not in temas:
                    raise ErrorDeTexto(f'serie.json: falta «tema», o no es uno de los del blog: {", ".join(temas)}')
                sitio = next((i for i, x in enumerate(series) if despues in x['lecturas']), None)
                if sitio is None:
                    raise ErrorDeTexto(f'{DATOS}: ninguna serie tiene «{despues}». Pon en serie.json «indice_despues_de» '
                                       'con una lectura de la serie detrás de la que va')
                entrada = {'id': s.get('id', s['base']), 'tipo': 'serie', 'tema': tema}
                series.insert(sitio + 1, entrada)
            elif tema and tema != entrada['tema']:
                if tema not in temas:
                    raise ErrorDeTexto(f'serie.json: «tema» no es uno de los del blog: {", ".join(temas)}')
                temas[entrada['tema']]['series'].remove(entrada['id'])
                entrada['tema'] = tema
            if entrada['id'] not in temas[entrada['tema']]['series']:
                temas[entrada['tema']]['series'].append(entrada['id'])
            entrada['tipo'] = 'articulo' if len(ps) == 1 else 'botiquin' if ps[0].startswith('botiquin') else 'serie'
            entrada[idioma] = {'nombre': s['nombre'], 'descripcion': s['desc']}
            entrada['lecturas'] = ps
            rel = self.s.conf.get('relacionadas', entrada.get('relacionadas', []))
            entrada['relacionadas'] = [x for x in rel if x != entrada['id']]
            if not entrada['relacionadas']:
                self.avisos.append(f'{DATOS}: «{entrada["id"]}» no tiene «relacionadas»: pon dos o tres series del mismo tema')
            # el mismo orden de campos en todas
            nueva = {k: entrada[k] for k in ('id', 'tipo', 'tema', 'es', 'en', 'lecturas', 'relacionadas') if k in entrada}
            entrada.clear()
            entrada.update(nueva)
            despues = ps[-1]
        self.salidas[DATOS] = json.dumps(d, ensure_ascii=False, indent=2) + '\n'
        frases = json.loads(leer(f'herramientas/blog/frases-{idioma}.json'))
        faltan = [f for f in self.s.todas if len(frases.get(f, [])) < 10]
        if faltan:
            self.avisos.append(f'herramientas/blog/frases-{idioma}.json: escribe entre 10 y 20 frases cotidianas para cada una de estas '
                               f'{len(faltan)} lecturas (herramientas/README-blog.md): {", ".join(faltan)}')
        self.avisos.append('la página del blog y el buscador se rehacen con «node herramientas/indice-blog.js», cuando estén las frases: también pone los minutos de cada lectura')

    def todo(self):
        for f in self.s.todas:
            self.construir(f)
        self.vecina(self.s.conf['anterior'], 'next', self.s.todas[0])
        self.vecina(self.s.conf['siguiente'], 'prev', self.s.todas[-1])
        self.datos()
        for r, t in self.salidas.items():
            with open(r, 'w', encoding='utf-8') as fh:
                fh.write(t)
        for apunte in self.apuntes:
            titulos_google.apuntar(*apunte)


def main():
    if len(sys.argv) != 3 or sys.argv[2] not in TXT:
        sys.exit(__doc__)
    carpeta = os.path.abspath(sys.argv[1])
    os.chdir(RAIZ)
    try:
        m = Maqueta(Serie(carpeta, sys.argv[2]))
        m.todo()
    except ErrorDeTexto as e:
        sys.exit(f'✗ No se ha escrito nada. {e}')
    print(f'✓ {len(m.s.todas)} páginas en {m.s.dir}/, las vecinas y herramientas/blog/datos.json')
    for a in m.avisos:
        print('! ' + a)


if __name__ == '__main__':
    main()
