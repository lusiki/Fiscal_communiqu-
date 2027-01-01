"""Offline publication checks for the ten site pages and the Croatian reports."""
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
REPORTS = {
    "javne-financije-u-hrvatskom-medijskom-prostoru": 23,
    "kako-se-govori-o-javnom-novcu": 26,
}
GUIDE = "pet-pitanja.pdf"
# English and Croatian file for each page of release 9. The two overview pages forward old anchors.
PAGES = {"overview": ("index.html", "hr.html"), "reports": ("reports.html", "reports-hr.html"),
         "research": ("research.html", "research-hr.html"), "laboratory": ("laboratory.html", "laboratory-hr.html"),
         "explorer": ("explorer.html", "explorer-hr.html")}
ROUTES = json.loads(re.search(r"var routes=(\{[^}]*\});", (ROOT / "index.html").read_text(encoding="utf-8"))[1])
SITE = "/Fiscal_communiqu-/"
SOURCES = {"vlada.gov.hr", "edoc.sabor.hr", "www.sabor.hr", "narodne-novine.nn.hr", "pfp.hr",
           "www.mirovinsko.hr","podaci.dzs.hr","www.grad-zadar.hr","mfin.gov.hr", "github.com", "lusiki.github.io"}
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
PRIVATE = re.compile(
    r"(?i)\bfile:[\\/]|(?<!\w)[a-z]:[\\/]|/(?:home|users|mnt|tmp)/|"
    r"\b(?:appdata|localhost|127\.0\.0\.1)\b|\.(?:duckdb|parquet)\b"
)
INTERNAL = re.compile(r"(?i)\bintern(?:a|e|i|o|u|og|om|ih|im|al)\b|\b(?:draft|unpublished|nacrt izvještaja)\b")
CSS_LINK = re.compile(r"""(?i)(?:url\(\s*|@import\s+)(?:url\(\s*)?["']?([^"'\s)]+)""")
NETWORK = re.compile(r"\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import)\s*\(")


def check(condition, message):
    if not condition:
        raise AssertionError(message)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.links = []
        self.menu = set()
        self.anchors = set()
        self.stack = []
        self.text = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        name = a.get("id")
        if name is not None:
            check(name and name not in self.ids, f"{self.path.name}: empty or duplicate id {name}")
            self.ids.add(name)
        if tag not in VOID:
            self.stack.append((tag, name))
        check(tag != "base" and (a.get("http-equiv") or "").lower() != "refresh",
              f"{self.path.name}: unexpected base URL or automatic redirect")
        if tag == "a" and "href" in a:
            self.anchors.add(a["href"])
            if any(section == "reports" for _, section in self.stack):
                self.menu.add(a["href"])
        for key in ("href", "xlink:href", "src", "poster", "action", "formaction"):
            if key in a:
                # Canonical and language metadata are not fetched as resources.
                metadata = tag == "link" and a.get("rel") in ("canonical", "alternate")
                navigation = key == "href" and (tag == "a" or metadata)
                self.links.append((a[key], navigation))
        if tag == "object" and "data" in a:
            self.links.append((a["data"], False))
        for key in ("srcset", "imagesrcset"):
            if key in a:
                self.links.extend((item.strip().split()[0], False) for item in a[key].split(",") if item.strip())
        if tag == "meta" and a.get("property") == "og:url":
            self.links.append((a.get("content"), True))
        self.links.extend((u, False) for u in CSS_LINK.findall(a.get("style", "")))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        tag = self.stack[-1][0] if self.stack else None
        if tag == "style":
            self.links.extend((u, False) for u in CSS_LINK.findall(data))
        elif tag == "script":
            check(not NETWORK.search(data), f"{self.path.name}: unexpected network code")
        else:
            self.text.append(data)


def inspect_link(parent, href, navigation, pages):
    check(href and not re.search(r"[\s\\]", href), f"{parent.name}: empty or malformed URL")
    if href.startswith('data:image/webp;base64,') and not navigation:
        import base64
        body=base64.b64decode(href.split(',',1)[1],validate=True)
        check(body[:4]==b'RIFF' and body[8:12]==b'WEBP', 'Invalid embedded report cover')
        return
    link = urlsplit(href)
    path = unquote(link.path)
    if link.scheme or link.netloc or href.startswith("//"):
        check(navigation, f"{parent.name}: remote resource requested")
        check(link.scheme == "https" and link.netloc in SOURCES and path.startswith("/"),
              f"{parent.name}: unapproved public link")
        if link.hostname == "github.com":
            check(path.rstrip("/") in ("/lusiki/Fiscal_communiqu-","/lusiki/Fiscal_communiqu-/issues"), f"{parent.name}: wrong repository")
        if link.hostname != "lusiki.github.io":
            return
        check(path.startswith(SITE), f"{parent.name}: incorrect site location")
        target = ROOT / (path[len(SITE):] or "index.html")
    else:
        check(not path.startswith(("/", "\\")), f"{parent.name}: absolute local path")
        target = parent.parent / path if path else parent
    target = target.resolve()
    check(target.is_relative_to(ROOT) and target.is_file(), f"{parent.name}: missing or out-of-site target {target.name}")
    check(target.name in {p.name for p in target.parent.iterdir()}, f"{parent.name}: incorrect filename case")
    if link.fragment and target.suffix == ".html":
        anchor = unquote(link.fragment)
        if target.parent == ROOT and target.name in PAGES["overview"] and anchor in ROUTES:
            # The overview page sends this former section to the page that holds it now.
            target = ROOT / PAGES[ROUTES[anchor]][PAGES["overview"].index(target.name)]
        check(target in pages and anchor in pages[target].ids,
              f"{parent.name}: unresolved anchor {anchor} in {target.name}")
    if target.suffix in (".css", ".js", ".svg"):
        check_asset(target, pages)


def check_asset(path, pages):
    # A CSS import can point back to a stylesheet already checked.
    if path in pages:
        return
    pages[path] = None
    source = path.read_text(encoding="utf-8-sig")
    check(not PRIVATE.search(unquote(source)), f"{path.name}: possible local path")
    if path.suffix == ".js":
        check(not NETWORK.search(source), f"{path.name}: unexpected network code")
    elif path.suffix == ".css":
        for ref in CSS_LINK.findall(source):
            inspect_link(path, ref, False, pages)
    else:
        svg = Page(path)
        svg.feed(source)
        svg.close()
        for ref, navigation in svg.links:
            inspect_link(path, ref, navigation, pages)


def check_pdf(path, minimum):
    check(path.is_file() and path.stat().st_size >= minimum, f"{path.name}: missing or implausibly small PDF")
    raw = path.read_bytes()
    for tag in [b'/StructTreeRoot',b'/ParentTree',b'/MarkInfo',b'/StructParents',b'/StructElem']:
        check(tag in raw, f"{path.name}: missing PDF structure")
    check(raw.startswith(b"%PDF-") and raw.rstrip().endswith(b"%%EOF"), f"{path.name}: invalid PDF signature or trailer")
    check(b"+InterTight-" in raw, f"{path.name}: the PDF does not embed the site typeface")


def main():
    downloads = ROOT / "downloads"
    report_pages = {downloads / (slug + ".html") for slug in REPORTS}
    required = {"downloads/" + slug + ext for slug in REPORTS for ext in (".html", ".pdf")}
    required.update(["downloads/" + GUIDE,"downloads/pet-pitanja.html"])
    pages = {}
    site = [ROOT / name for pair in PAGES.values() for name in pair]
    for path in [*site, *sorted(report_pages),downloads / "pet-pitanja.html"]:
        check(path.is_file(), f"Missing page {path.name}")
        source = path.read_text(encoding="utf-8-sig")
        check(not PRIVATE.search(unquote(unescape(source))), f"{path.name}: possible local path")
        page = pages[path] = Page(path)
        page.feed(source)
        page.close()
        if path.parent == downloads:
            # Release 10 sets the reports in the typeface stored in this site.
            check("url(../assets/fonts/inter-tight-latin-wght-normal.woff2)" in source, f"{path.name}: the site typeface is missing")
        if path in report_pages:
            check(not INTERNAL.search(" ".join(page.text)), f"{path.name}: internal publication label")
            anchors = {f"stranica-{n}" for n in range(2, REPORTS[path.stem] + 1)}
            check(anchors | {"sadrzaj"} <= page.ids, f"{path.name}: missing contents or page anchors")
            companion, = report_pages - {path}
            needed = {"../hr.html#reports", path.stem + ".pdf", companion.name, GUIDE}
            check(needed <= page.anchors, f"{path.name}: missing links {sorted(needed-page.anchors)}")
        elif path.name=="pet-pitanja.html":
            check({"q1","q2","q3","q4","q5","result"} <= page.ids, "Incomplete reader guide")
        elif path.name in PAGES["reports"]:
            check("reports" in page.ids, f"{path.name}: missing #reports")
            menu = {urlsplit(href).path for href in page.menu}
            check(required <= menu, f"{path.name}: missing links in #reports {sorted(required-menu)}")
        else:
            check("reports" not in page.ids or path.name not in PAGES["overview"], f"{path.name}: the overview must forward #reports")
    # Include the target IDs on the reading lists and abstract pages,
    # while keeping the original publisher allowlist for site and report links.
    tracker_and_reports = list(pages.items())
    for path in [ROOT/'library.html', ROOT/'library-hr.html', *sorted((ROOT/'papers').glob('*.html'))]:
        target = Page(path)
        target.feed(path.read_text(encoding="utf-8-sig"))
        target.close()
        pages[path] = target
    for path, page in tracker_and_reports:
        for href, navigation in page.links:
            inspect_link(path, href, navigation, pages)
    for slug in REPORTS:
        check_pdf(downloads / (slug + ".pdf"), 50_000)
    check_pdf(downloads / GUIDE, 10_000)
    print("PASS | ten site pages, bilingual report links, contents, local resources and three PDF downloads")


if __name__ == "__main__":
    main()
