#!/usr/bin/env python3
"""Maqueta una serie del blog, o un artículo suelto, a partir de sus textos aprobados.

Lee los Markdown de borradores/<serie>/es (o /en) y crea una página por parte a
partir de blog-template.html: datos para Google, título, subtítulo y texto. Apunta
también los títulos para Google en herramientas/titulos-google.txt y la serie en el
archivo de datos del blog (herramientas/blog/datos.json). Todo lo que rodea al texto
(menú, serie, índice, siguiente lectura, contacto…) lo pone después lecturas.js.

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
from serie_comun import RAIZ, CONTENEDORES, ErrorDeTexto, Serie, acotacion, leer, turno
from datos_estructurados import PUESTO, SITIO, articulo as datos_articulo, escrito
import titulos_google

PLANTILLA = 'blog-template.html'
DATOS = 'herramientas/blog/datos.json'
PENDIENTE = '<!-- TODO: update link when EN version exists -->'
FLECHA = ('<svg class="collapsible-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
          'stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>')


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def attr(s):
    return esc(s).replace('"', '&quot;')


class Maqueta:
    def __init__(self, serie):
        self.s = serie
        self.salidas, self.avisos = {}, []
        self.google, self.apuntes = titulos_google.leer_archivo(), []
        self.base = re.sub(r'<!--.*?-->\n', '', leer(PLANTILLA), flags=re.S)

    # ---------- utilidades
    def ruta(self, f):
        return f'{self.s.dir}/{f}.html'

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
                voz, sin_voz = turno(b[1]), acotacion(b[1])
                if sin_voz is not None:
                    out.append(f'{p}<p class="dialog-stage">{self.linea(sin_voz)}</p>')
                elif voz:
                    clase = 'dialog-jj' if voz[0] == 'JJ' else 'dialog-m'
                    out.append(f'{p}<p class="{clase}"><span class="speaker">{esc(voz[0])}</span>{voz[1]} {self.linea(voz[2])}</p>')
                else:
                    raise ErrorDeTexto(f'línea de diálogo sin «JJ:», «M:», «(acotación)» o «*acotación sin paréntesis*»: {b[1][:80]!r}')
            elif k == 'cita':
                out.append(f'{p}<blockquote>' + '<br>\n'.join(self.linea(x) for x in b[1]) + '</blockquote>')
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
                if tipo == 'nota':
                    etiqueta, titulo = rotulo.split(' | ', 1)
                    out.append(f'{p}<details class="collapsible-note"{ida}>\n{p}    <summary>\n{p}        <span class="collapsible-note-label">\n'
                               f'{p}            <span class="collapsible-tag">{self.linea(etiqueta)}</span>\n'
                               f'{p}            <span class="collapsible-title">{self.linea(titulo)}</span>\n{p}        </span>\n{p}        {FLECHA}\n'
                               f'{p}    </summary>\n{p}    <div class="collapsible-content">\n{self.pintar(dentro, sangria + 8)}\n{p}    </div>\n{p}</details>')
                    continue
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

    # ---------- piezas de la página
    def para_google(self, f, m):
        """(<title>, meta descripción). En español, el título para Google sale de meta.json
        («titulo_google») o de herramientas/titulos-google.txt, donde queda apuntado."""
        if not self.s.es:
            return f'{m["titulo"]} — José Javier Aznárez | {PUESTO["en"]}', m['descripcion']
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

    def construir(self, f):
        s, ps = self.s.serie_de(f)
        m, cuerpo = self.s.pagina(f), self.s.texto(f)
        google, meta = self.para_google(f, m)
        t = self.base
        ld = escrito(datos_articulo(self.s.idioma, f'{SITIO}{self.ruta(f)}', m['titulo'], m['descripcion'],
                                    f'{SITIO}og/{self.s.dir}/{f}.jpg',
                                    *((s['nombre'], ps.index(f) + 1) if len(ps) > 1 else (None, None))))
        t = t.replace('<script type="application/ld+json">{}</script>', ld)
        if not m.get('subtitulo'):
            t = re.sub(r' *<p class="article-subtitle">.*?</p>\n', '', t)
        for hueco, valor in {'IDIOMA': self.s.idioma, 'DIR': self.s.dir, 'SLUG': f,
                             'TITULO_GOOGLE': esc(google), 'DESCRIPCION_GOOGLE': attr(meta),
                             'DESCRIPCION': attr(m['descripcion']), 'SUBTITULO': esc(m.get('subtitulo', '')),
                             'CONTENIDO': self.pintar(cuerpo, 8, self.entrada(cuerpo))}.items():
            t = t.replace('{{%s}}' % hueco, valor)
        # el título va en atributos, donde las comillas se escapan, y en el h1
        t = re.sub(r'(<h1[^>]*>)\{\{TITULO\}\}', lambda x: x[1] + esc(m['titulo']), t).replace('{{TITULO}}', attr(m['titulo']))
        if '{{' in t:
            raise ErrorDeTexto(f'{f}: queda un hueco de {PLANTILLA} sin rellenar')
        self.salidas[self.ruta(f)] = t

    # ---------- archivo de datos
    def datos(self):
        """Apunta la serie en herramientas/blog/datos.json, de donde salen la página del blog,
        el buscador y el orden. La página la escribe después indice-blog.js."""
        d = json.loads(leer(DATOS))
        series, idioma = d['series'], self.s.idioma
        despues = self.s.conf.get('indice_despues_de')
        temas = {x['id']: x for x in d['temas']}
        ids = [next((x['id'] for x in series if ps[0] in x['lecturas']), s.get('id', s['base'])) for s, ps in self.s.partes]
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
            # las que se publican juntas (una serie y su botiquín) se remiten la una a la otra
            entrada['relacionadas'] = [x for x in dict.fromkeys(ids + rel) if x != entrada['id']]
            if not entrada['relacionadas']:
                self.avisos.append(f'{DATOS}: «{entrada["id"]}» no tiene «relacionadas»: pon dos o tres series del mismo tema; la primera es la que se propone al acabar')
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
        self.avisos.append('faltan el menú, la serie, los minutos, el índice y todo lo que rodea al texto: los pone «node herramientas/lecturas.js», después de maquetar los dos idiomas')
        self.avisos.append('la página del blog y el buscador se rehacen con «node herramientas/indice-blog.js», cuando estén las frases')

    def todo(self):
        for f in self.s.todas:
            self.construir(f)
        self.datos()
        for r, t in self.salidas.items():
            with open(r, 'w', encoding='utf-8') as fh:
                fh.write(t)
        for apunte in self.apuntes:
            titulos_google.apuntar(*apunte)


def main():
    if len(sys.argv) != 3 or sys.argv[2] not in ('es', 'en'):
        sys.exit(__doc__)
    carpeta = os.path.abspath(sys.argv[1])
    os.chdir(RAIZ)
    try:
        m = Maqueta(Serie(carpeta, sys.argv[2]))
        m.todo()
    except ErrorDeTexto as e:
        sys.exit(f'✗ No se ha escrito nada. {e}')
    print(f'✓ {len(m.s.todas)} páginas en {m.s.dir}/ y herramientas/blog/datos.json')
    for a in m.avisos:
        print('! ' + a)


if __name__ == '__main__':
    main()
