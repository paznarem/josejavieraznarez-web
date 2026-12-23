#!/usr/bin/env python3
"""
Generate sitemap.xml for josejavieraznarez.com

Scans all published HTML files, excludes drafts and templates,
and supports multi-language pages via hreflang alternates.

Each <loc> is the page's own canonical, and its alternates are the page's own
hreflang links, so the sitemap always says the same as the pages.

<lastmod> is the date of the last commit that changed the page's content.
Commits whose message contains SIN_FECHA ("[sin-fecha]") are ignored: use it
for mechanical changes across many pages (domain, shared CSS/JS versions…),
so that the dates keep meaning "content changed here".
It needs a clone with history: in a shallow clone every page gets the same day.

Usage:
    python generate_sitemap.py
"""

import pathlib
import re
from datetime import date
from xml.etree import ElementTree as ET

# ── Config ────────────────────────────────────────────────────────────────────

BASE_URL = "https://josejavieraznarez.com"
ROOT = pathlib.Path(__file__).parent
SIN_FECHA = "[sin-fecha]"

# Files/dirs to exclude from the sitemap
EXCLUDE_PATTERNS = [
    "articulos sin publicar*",          # draft articles
    "serie toca aunque tiembles/*",     # source files (not the blog output)
    "blog-template.html",
    "musica.html",                      # versión antigua sin publicar (noindex)
    "404.html",                         # error page
]

# Directories that contain published content
INCLUDE_DIRS = [
    ROOT,           # root HTML files (index, sobre-mi, etc.)
    ROOT / "blog",
    ROOT / "en",
    ROOT / "en" / "blog",
]

# Priority and changefreq by path pattern (first match wins)
PRIORITY_RULES = [
    (r"^/$",              "1.0", "weekly"),
    (r"^/en/$",           "0.9", "weekly"),
    (r"^/blog/(index\.html)?$",    "0.9", "weekly"),
    (r"^/en/blog/(index\.html)?$", "0.8", "weekly"),
    (r"^/blog/",          "0.8", "monthly"),
    (r"^/en/blog/",       "0.7", "monthly"),
    (r".*",               "0.6", "monthly"),
]

# ── Multi-language support ────────────────────────────────────────────────────
# When you add pages in another language, map them here.
# Format: { "/path/es/page.html": "/path/en/page.html", ... }
# The sitemap will add <xhtml:link rel="alternate" hreflang="..."> entries.
#
# Example:
#   LANGUAGE_ALTERNATES = {
#       "/sobre-mi.html": {
#           "es": "/sobre-mi.html",
#           "en": "/en/about-me.html",
#       },
#   }
LANGUAGE_ALTERNATES: dict[str, dict[str, str]] = {}

# Default language for pages not listed in LANGUAGE_ALTERNATES
DEFAULT_LANG = "es"


def _shorten(rel_path: str) -> str:
    """/dir/index.html → /dir/ (same rule as path_to_url)."""
    if rel_path.endswith("/index.html"):
        return rel_path[: -len("index.html")]
    return rel_path


def get_auto_alternates(rel_path: str) -> dict[str, str] | None:
    """Detect ES/EN counterpart pages automatically (en/<path> convention)."""
    if rel_path.startswith("/en/"):
        es_rel = rel_path[len("/en"):]
        if (ROOT / es_rel.lstrip("/")).exists():
            return {"es": _shorten(es_rel), "en": _shorten(rel_path), "x-default": _shorten(es_rel)}
    else:
        en_rel = "/en" + rel_path
        if (ROOT / en_rel.lstrip("/")).exists():
            return {"es": _shorten(rel_path), "en": _shorten(en_rel), "x-default": _shorten(rel_path)}
    return None

# ── Helpers ───────────────────────────────────────────────────────────────────

def is_excluded(path: pathlib.Path) -> bool:
    rel = path.relative_to(ROOT)
    for pattern in EXCLUDE_PATTERNS:
        if rel.match(pattern):
            return True
    return False


def collect_html_files() -> list[pathlib.Path]:
    files = []
    for directory in INCLUDE_DIRS:
        for html in sorted(directory.glob("*.html")):
            if not is_excluded(html) and not is_noindex(html) and not is_redirect(html):
                files.append(html)
    return files


def read_head(path: pathlib.Path) -> str:
    text = path.read_text(encoding="utf-8")
    end = text.find("</head>")
    return text if end == -1 else text[:end]


def canonical_of(path: pathlib.Path) -> str | None:
    m = re.search(r'<link rel="canonical" href="([^"]+)"', read_head(path))
    return m.group(1) if m else None


def hreflangs_of(path: pathlib.Path) -> dict[str, str]:
    return dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', read_head(path)))


def is_redirect(path: pathlib.Path) -> bool:
    """Páginas que solo redirigen (meta refresh): su destino ya está en el sitemap."""
    return re.search(r'<meta http-equiv="refresh"', read_head(path), re.I) is not None


def is_noindex(path: pathlib.Path) -> bool:
    return re.search(r'<meta name="robots" content="[^"]*noindex', read_head(path)) is not None


def path_to_url(path: pathlib.Path) -> str:
    canonical = canonical_of(path)
    if canonical:
        return canonical
    rel = path.relative_to(ROOT)
    url_path = "/" + rel.as_posix()
    # Shorten index.html → directory URL
    if url_path.endswith("/index.html"):
        url_path = url_path[: -len("index.html")]
    return BASE_URL + url_path


def get_priority_and_freq(url: str) -> tuple[str, str]:
    path = url.replace(BASE_URL, "")
    for pattern, priority, freq in PRIORITY_RULES:
        if re.match(pattern, path):
            return priority, freq
    return "0.5", "monthly"


def get_lastmod(path: pathlib.Path) -> str:
    """Date of the last commit that changed the content (see SIN_FECHA), else today."""
    try:
        import subprocess
        result = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--fixed-strings",
             f"--grep={SIN_FECHA}", "--invert-grep", "--", str(path)],
            capture_output=True, text=True, cwd=ROOT
        )
        date_str = result.stdout.strip()
        if date_str:
            return date_str
    except Exception:
        pass
    return date.today().isoformat()


# ── Sitemap builder ───────────────────────────────────────────────────────────

SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
XHTML_NS = "http://www.w3.org/1999/xhtml"

ET.register_namespace("", SITEMAP_NS)
ET.register_namespace("xhtml", XHTML_NS)


def build_sitemap(files: list[pathlib.Path]) -> ET.Element:
    urlset = ET.Element(f"{{{SITEMAP_NS}}}urlset")

    for path in files:
        url_str = path_to_url(path)
        priority, freq = get_priority_and_freq(url_str)
        lastmod = get_lastmod(path)

        rel_path = "/" + path.relative_to(ROOT).as_posix()

        url_el = ET.SubElement(urlset, f"{{{SITEMAP_NS}}}url")
        ET.SubElement(url_el, f"{{{SITEMAP_NS}}}loc").text = url_str
        ET.SubElement(url_el, f"{{{SITEMAP_NS}}}lastmod").text = lastmod
        ET.SubElement(url_el, f"{{{SITEMAP_NS}}}changefreq").text = freq
        ET.SubElement(url_el, f"{{{SITEMAP_NS}}}priority").text = priority

        # hreflang alternates (multi-language support)
        page_alternates = hreflangs_of(path)
        if page_alternates:
            alternates = page_alternates
        else:
            alternates = {
                lang: BASE_URL + lang_path
                for lang, lang_path in (
                    LANGUAGE_ALTERNATES.get(rel_path) or get_auto_alternates(rel_path) or {}
                ).items()
            }
        if alternates:
            for lang, href in alternates.items():
                ET.SubElement(
                    url_el,
                    "{http://www.w3.org/1999/xhtml}link",
                    {
                        "rel": "alternate",
                        "hreflang": lang,
                        "href": href,
                    },
                )
        else:
            # Single-language page: self-referential hreflang
            ET.SubElement(
                url_el,
                "{http://www.w3.org/1999/xhtml}link",
                {
                    "rel": "alternate",
                    "hreflang": DEFAULT_LANG,
                    "href": url_str,
                },
            )

    return urlset


def indent(elem: ET.Element, level: int = 0) -> None:
    """Pretty-print helper (Python < 3.9 compatible)."""
    indent_str = "\n" + "  " * level
    if len(elem):
        if not elem.text or not elem.text.strip():
            elem.text = indent_str + "  "
        if not elem.tail or not elem.tail.strip():
            elem.tail = indent_str
        for child in elem:
            indent(child, level + 1)
        if not child.tail or not child.tail.strip():
            child.tail = indent_str
    else:
        if level and (not elem.tail or not elem.tail.strip()):
            elem.tail = indent_str


# ── Main ──────────────────────────────────────────────────────────────────────

def require_history() -> None:
    """In a shallow clone every page would get the same date: stop instead."""
    import subprocess
    import sys
    out = subprocess.run(["git", "rev-parse", "--is-shallow-repository"],
                         capture_output=True, text=True, cwd=ROOT).stdout.strip()
    if out == "true":
        sys.exit("✗ No se ha tocado sitemap.xml: este clon no tiene el historial y todas las páginas "
                 "saldrían con la misma fecha.\n  Ejecuta antes: git fetch --unshallow origin main")


def main() -> None:
    require_history()
    files = collect_html_files()
    print(f"Found {len(files)} HTML files to index:")
    for f in files:
        print(f"  {f.relative_to(ROOT)}")

    urlset = build_sitemap(files)
    indent(urlset)

    tree = ET.ElementTree(urlset)
    out_path = ROOT / "sitemap.xml"
    tree.write(out_path, encoding="UTF-8", xml_declaration=True)

    print(f"\nSitemap written to {out_path}")
    print(f"  {len(files)} URLs included")
    print(f"  Date: {date.today().isoformat()}")


if __name__ == "__main__":
    main()
