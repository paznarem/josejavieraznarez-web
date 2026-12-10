#!/usr/bin/env python3
"""
Avisa a Bing (y al resto de buscadores de IndexNow) de las páginas que han
cambiado, para que las rastreen enseguida en lugar de esperar a releer el
sitemap. Google no usa IndexNow: para Google sigue valiendo el sitemap.

Lo ejecuta solo la acción .github/workflows/indexnow.yml después de cada
publicación. A mano:

    python3 herramientas/indexnow.py --desde SHA --hasta SHA   # cambios entre dos commits
    python3 herramientas/indexnow.py --todas                   # todas las URLs del sitemap
    python3 herramientas/indexnow.py ... --prueba              # solo muestra las URLs

Qué URL se envía por cada archivo .html cambiado:
- Página normal: su canónica (la misma que va en el sitemap).
- Página con noindex (404, musica.html…): ninguna.
- Redirección de una URL antigua: la propia URL antigua, para que Bing vea
  a dónde lleva.
- Página borrada: su URL, para que Bing vea que ya no existe.

La clave es pública por diseño: Bing la comprueba en
https://josejavieraznarez.com/<CLAVE>.txt, que debe contener la clave.
"""

import argparse
import json
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

HOST = "josejavieraznarez.com"
BASE_URL = f"https://{HOST}"
CLAVE = "28ad6e565871ad01543d619705d48887"
API = "https://api.indexnow.org/indexnow"
ROOT = pathlib.Path(__file__).resolve().parent.parent

# Carpetas y archivos que no son páginas de la web
EXCLUIR_PREFIJOS = (".claude/", ".github/", "borradores/", "herramientas/", "og/")
EXCLUIR_ARCHIVOS = {"blog-template.html"}

RE_CANONICA = re.compile(r'<link[^>]+rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', re.I)
RE_CANONICA_2 = re.compile(r'<link[^>]+href=["\']([^"\']+)["\'][^>]*rel=["\']canonical["\']', re.I)
RE_NOINDEX = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]*content=["\'][^"\']*noindex', re.I)
RE_REFRESH = re.compile(r'<meta[^>]+http-equiv=["\']refresh["\']', re.I)


def url_de_ruta(ruta: str) -> str:
    """URL pública de un archivo del repo (index.html → carpeta)."""
    if ruta == "index.html":
        return BASE_URL + "/"
    if ruta.endswith("/index.html") and not ruta.startswith(("blog/", "en/blog/")):
        ruta = ruta[: -len("index.html")]
    return BASE_URL + "/" + urllib.parse.quote(ruta)


def url_de_archivo(ruta: str):
    """URL que hay que enviar por este archivo, o None si no se envía."""
    if not ruta.endswith(".html"):
        return None
    if ruta.startswith(EXCLUIR_PREFIJOS) or ruta in EXCLUIR_ARCHIVOS:
        return None
    archivo = ROOT / ruta
    if not archivo.exists():
        return url_de_ruta(ruta)  # borrada
    html = archivo.read_text(encoding="utf-8", errors="replace")
    if RE_NOINDEX.search(html):
        return None
    if RE_REFRESH.search(html):
        return url_de_ruta(ruta)  # redirección: la URL antigua
    m = RE_CANONICA.search(html) or RE_CANONICA_2.search(html)
    if m:
        url = m.group(1)
        # Las canónicas pueden llevar acentos sin codificar
        partes = urllib.parse.urlsplit(url)
        ruta_url = urllib.parse.quote(urllib.parse.unquote(partes.path))
        return urllib.parse.urlunsplit((partes.scheme, partes.netloc, ruta_url, "", ""))
    return url_de_ruta(ruta)


def archivos_cambiados(desde: str, hasta: str):
    salida = subprocess.run(
        ["git", "-c", "core.quotePath=false", "diff", "--name-only", "-z", desde, hasta],
        cwd=ROOT, capture_output=True, text=True,
    )
    if salida.returncode != 0:
        sys.exit(f"No se pudo comparar {desde}..{hasta}: {salida.stderr.strip()}")
    return [r for r in salida.stdout.split("\0") if r]


def urls_del_sitemap():
    xml = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    return re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml)


def enviar(urls):
    for i in range(0, len(urls), 10000):
        lote = urls[i : i + 10000]
        cuerpo = json.dumps({
            "host": HOST,
            "key": CLAVE,
            "keyLocation": f"{BASE_URL}/{CLAVE}.txt",
            "urlList": lote,
        }).encode("utf-8")
        peticion = urllib.request.Request(
            API, data=cuerpo, method="POST",
            headers={"Content-Type": "application/json; charset=utf-8"},
        )
        try:
            with urllib.request.urlopen(peticion, timeout=60) as r:
                codigo = r.status
        except urllib.error.HTTPError as e:
            codigo = e.code
        mensajes = {
            200: "aceptadas",
            202: "recibidas; la clave se está comprobando",
            400: "petición mal formada",
            403: "clave no válida (¿está publicada la página de la clave?)",
            422: "alguna URL no es de este dominio o la clave no coincide",
            429: "demasiadas peticiones; se reintentará en la próxima publicación",
        }
        print(f"IndexNow {codigo}: {len(lote)} URLs {mensajes.get(codigo, '')}")
        if codigo == 429:
            print("::warning::IndexNow respondió 429 (demasiadas peticiones)")
        elif codigo not in (200, 202):
            sys.exit(1)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--desde", help="commit anterior")
    p.add_argument("--hasta", default="HEAD", help="commit publicado (por defecto, HEAD)")
    p.add_argument("--todas", action="store_true", help="enviar todas las URLs del sitemap")
    p.add_argument("--prueba", action="store_true", help="no enviar; solo mostrar las URLs")
    a = p.parse_args()

    if a.todas:
        urls = urls_del_sitemap()
    elif a.desde:
        urls = [url_de_archivo(r) for r in archivos_cambiados(a.desde, a.hasta)]
    else:
        p.error("usa --desde SHA o --todas")

    urls = sorted({u for u in urls if u and urllib.parse.urlsplit(u).netloc == HOST})
    if not urls:
        print("Ninguna página publicada ha cambiado: no hay nada que enviar.")
        return
    print("\n".join(urls))
    if a.prueba:
        print(f"(prueba: {len(urls)} URLs, no se envía nada)")
        return
    enviar(urls)


if __name__ == "__main__":
    main()
