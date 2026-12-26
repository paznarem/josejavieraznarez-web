#!/usr/bin/env python3
"""Imagen al compartir (og:image) de cada página — josejavieraznarez.com

Crea en og/ una imagen de 1200 × 630 px por página, con su título, y apunta
a ella la etiqueta og:image de la página. Es la imagen que enseñan WhatsApp,
Instagram, LinkedIn o Facebook cuando alguien comparte un enlace.

Uso, desde la raíz del repo:
    python3 herramientas/imagenes-compartir.py            # solo las que faltan
    python3 herramientas/imagenes-compartir.py --todas    # rehace todas
    python3 herramientas/imagenes-compartir.py blog/colecho-1.html   # una o varias

Se ejecuta al publicar un artículo nuevo o al cambiar un título o un tema.
Necesita Pillow (pip install pillow). Las fuentes están en herramientas/fuentes/.
"""
import glob, html, os, re, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMINIO = 'https://josejavieraznarez.com'
F = os.path.join(RAIZ, 'herramientas', 'fuentes')
W, H = 1200, 630
CREMA, SALVIA, SALVIA_OSC, TEXTO, TEXTO2 = '#F8F3EA', '#6B7F5E', '#4A5B3F', '#2C2C2C', '#5A5A5A'

# Páginas que tienen imagen propia. Las carpetas antiguas y el 404 quedan fuera.
PAGINAS = (['index.html', 'sobre-mi.html', 'como-trabajo.html', 'terapia-aceptacion-compromiso.html', 'acompanamiento-pareja-familia.html', 'en/terapia-aceptacion-compromiso.html', 'en/acompanamiento-pareja-familia.html', 'consentimiento-tarifas.html', 'aviso-legal.html', 'musica.html']
           + ['en/' + p for p in ('index.html', 'sobre-mi.html', 'como-trabajo.html', 'consentimiento-tarifas.html', 'aviso-legal.html')]
           + sorted(glob.glob('blog/*.html', root_dir=RAIZ)) + sorted(glob.glob('en/blog/*.html', root_dir=RAIZ)))

# Portada y «Sobre mí» llevan foto; el resto, solo texto.
CON_FOTO = {'index.html': 'hero.jpg', 'en/index.html': 'hero.jpg',
            'sobre-mi.html': 'sobre-mi-foto-900.jpg', 'en/sobre-mi.html': 'sobre-mi-foto-900.jpg'}


def fuente(nombre, tam):
    return ImageFont.truetype(os.path.join(F, nombre), tam)


def texto_de(fragmento):
    fragmento = re.sub(r'<br\s*/?>', ' ', fragmento)  # un salto de línea separa palabras
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', fragmento))).strip()


def buscar(t, patron):
    m = re.search(patron, t, re.S)
    return texto_de(m.group(1)) if m else ''


def partir(draw, texto, f, ancho):
    lineas, actual = [], ''
    for palabra in texto.split():
        prueba = (actual + ' ' + palabra).strip()
        if draw.textlength(prueba, font=f) <= ancho or not actual:
            actual = prueba
        else:
            lineas.append(actual)
            actual = palabra
    if actual:
        lineas.append(actual)
    return lineas


def titulo_ajustado(draw, texto, ancho, max_lineas, tam_max, tam_min):
    for tam in range(tam_max, tam_min - 1, -2):
        f = fuente('PlayfairDisplay-Regular.ttf', tam)
        lineas = partir(draw, texto, f, ancho)
        if len(lineas) <= max_lineas:
            return f, lineas, tam
    f = fuente('PlayfairDisplay-Regular.ttf', tam_min)
    lineas = partir(draw, texto, f, ancho)[:max_lineas]
    lineas[-1] = lineas[-1].rstrip('.,;:') + '…'
    return f, lineas, tam_min


def pie(img, draw, x, y, en):
    logo = Image.open(os.path.join(RAIZ, 'logo-sage-transparent.png')).convert('RGBA').resize((64, 64), Image.LANCZOS)
    img.paste(logo, (x, y), logo)
    f1, f2 = fuente('WorkSans-Medium.ttf', 24), fuente('WorkSans-Regular.ttf', 24)
    nombre = 'José Javier Aznárez'
    draw.text((x + 82, y + 4), nombre, font=f1, fill=TEXTO)
    draw.text((x + 82 + draw.textlength(nombre, font=f1), y + 4),
              ' · ' + ('Contextual psychologist' if en else 'Psicólogo contextual'), font=f2, fill=TEXTO2)
    draw.text((x + 82, y + 36), 'josejavieraznarez.com', font=f2, fill=TEXTO2)


def imagen(ruta, t):
    en = ruta.startswith('en/')
    img = Image.new('RGB', (W, H), CREMA)
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, 13, H], fill=SALVIA)
    f_kicker = fuente('WorkSans-Medium.ttf', 26)

    if ruta in CON_FOTO:
        foto = Image.open(os.path.join(RAIZ, CON_FOTO[ruta])).convert('RGB')
        foto = ImageOps.fit(foto, (470, H), Image.LANCZOS, centering=(0.5, 0.18))
        img.paste(foto, (W - 470, 0))
        ancho = W - 470 - 96 - 64
        kicker = 'Online sessions' if en else 'Sesiones online'
        titulo = 'José Javier Aznárez'
        if 'sobre-mi' in ruta:
            sub = buscar(t, r'class="perfil-titulo">(.*?)</p>')
        else:
            sub = buscar(t, r'class="hero-subtitle">(.*?)</p>')
        draw.text((96, 84), kicker, font=f_kicker, fill=SALVIA_OSC)
        f_t, lineas, tam = titulo_ajustado(draw, titulo, ancho, 2, 64, 48)
        y = 84 + 26 + 22
        for l in lineas:
            draw.text((96, y), l, font=f_t, fill=TEXTO); y += int(tam * 1.15)
        f_sub = fuente('WorkSans-Regular.ttf', 28)
        y += 20
        for l in partir(draw, sub, f_sub, ancho)[:4]:
            draw.text((96, y), l, font=f_sub, fill=TEXTO2); y += 39
        pie_logo_solo(img, draw, 96, H - 64 - 64)
        return img

    # Artículos: su tema; páginas: su etiqueta.
    kicker = buscar(t, r'class="article-category"[^>]*>(.*?)</a>') or buscar(t, r'class="page-tag">(.*?)</div>')
    titulo = buscar(t, r'<h1[^>]*>(.*?)</h1>')
    ancho = W - 96 * 2
    y = 72
    if kicker:
        draw.text((96, y), kicker, font=f_kicker, fill=SALVIA_OSC)
        y += 26 + 28
    f_t, lineas, tam = titulo_ajustado(draw, titulo, ancho, 4, 64, 44)
    for l in lineas:
        draw.text((96, y), l, font=f_t, fill=TEXTO); y += int(tam * 1.16)
    pie(img, draw, 96, H - 64 - 64, en)
    return img, titulo


def pie_logo_solo(img, draw, x, y):
    logo = Image.open(os.path.join(RAIZ, 'logo-sage-transparent.png')).convert('RGBA').resize((64, 64), Image.LANCZOS)
    img.paste(logo, (x, y), logo)
    draw.text((x + 82, y + 18), 'josejavieraznarez.com', font=fuente('WorkSans-Regular.ttf', 24), fill=TEXTO2)


def procesar(ruta, todas):
    p = os.path.join(RAIZ, ruta)
    t = open(p, encoding='utf-8').read()
    if 'property="og:image"' not in t:
        return 'sin etiqueta og:image'
    destino = 'og/' + ruta[:-5] + '.jpg'
    url = f'{DOMINIO}/{destino}'
    if not todas and f'content="{url}"' in t and os.path.exists(os.path.join(RAIZ, destino)):
        return None
    r = imagen(ruta, t)
    img, alt = (r if isinstance(r, tuple) else (r, 'José Javier Aznárez'))
    os.makedirs(os.path.dirname(os.path.join(RAIZ, destino)), exist_ok=True)
    img.save(os.path.join(RAIZ, destino), 'JPEG', quality=86, optimize=True, progressive=True)
    t = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + url + m.group(2), t, count=1)
    alt_html = html.escape(alt, quote=True)
    if 'property="og:image:alt"' in t:
        t = re.sub(r'(<meta property="og:image:alt" content=")[^"]*(")', lambda m: m.group(1) + alt_html + m.group(2), t, count=1)
    else:
        t = re.sub(r'(<meta property="og:image" content="[^"]*"\s*/?>)', lambda m: m.group(1) + f'\n    <meta property="og:image:alt" content="{alt_html}">', t, count=1)
    open(p, 'w', encoding='utf-8').write(t)
    return destino


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    todas = '--todas' in sys.argv or bool(args)
    hechas = 0
    for ruta in (args or PAGINAS):
        r = procesar(ruta, todas)
        if r and r.startswith('og/'):
            hechas += 1; print('  ✓', r)
        elif r:
            print('  –', ruta, r)
    print(f'\nImágenes creadas o actualizadas: {hechas}')
