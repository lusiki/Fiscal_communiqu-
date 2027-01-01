"""Check published aggregates, the twelve bilingual pages, the release 9 findings and the release 10 design offline."""
from datetime import date
from html import unescape
from html.parser import HTMLParser
import json
import re
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
DOMAINS = {"vlada.gov.hr", "edoc.sabor.hr", "narodne-novine.nn.hr"}
if not __debug__:
    raise RuntimeError("Run with assertions enabled")
source = (ROOT / "data/release.js").read_text(encoding="utf-8").strip()
assert source.startswith("const data = ") and source.endswith(";")
data = json.loads(source[len("const data = "):-1])
assert set(data) == {"platforms", "months", "topics", "actors", "events", "comparisons"}
months = data["months"]
expected = [f"{2022+i//12}-{i%12+1:02d}" for i in range(59)]
assert sorted(months) == expected
assert len(data["platforms"]) == 15
assert len(data["topics"]) == 12 and len(data["actors"]) == 9
assert sum(len(rows) for rows in months.values()) == 673
fields = {"n", "base", "active", "s_n", "position_n", "title", "a_any"}
fields |= {"t_"+k for k in data["topics"]} | {"a_"+k for k in data["actors"]}

for month, channels in months.items():
    assert set(channels) <= set(data["platforms"])
    for channel, r in channels.items():
        assert set(r) <= fields
        assert 1 <= r["active"] <= 31
        for key, v in r.items():
            if v is None or key == "active":
                continue
            assert type(v) is int and (v == 0 or v >= 10)
            if key.startswith(("t_", "a_")) or key in ("position_n", "title"):
                assert r["n"] >= 100 and v <= r["n"]
            if key in ("n", "s_n") and r["base"] is not None:
                assert v <= r["base"]
        for a,b in [("base","n"),("n","s_n"),("position_n","title")]:
            if r.get(a) is not None and r.get(b) is not None:
                difference = r[a]-r[b]
                assert difference == 0 or difference >= 10
    for key in ("base","n","s_n","title"):
        assert channels["panel"][key] <= channels["web"][key]

def share(m):
    r = months[m]["panel"]
    return r["n"]/r["base"]

assert max(months, key=share) == "2026-11"
assert sum(row["panel"]["base"] for row in months.values()) == 7508346
assert sum(row["panel"]["n"] for row in months.values()) == 684981
for y in range(2022,2026):
    assert min((m for m in months if m.startswith(str(y))),key=share).endswith("-08")
for suffix, ratio in [("08",6.7), ("12",10.1)]:
    rows = [months[m]["panel"] for m in expected[:48] if m.endswith(suffix)]
    assert round(100*sum(r["n"] for r in rows)/sum(r["base"] for r in rows),1) == ratio
assert len(data["events"]) == 35
for e in data["events"]:
    assert e["date"][:7] in months and date.fromisoformat(e["date"])
    assert e["venue"] in {"cabinet","parliament","gazette"}
    assert e["stage"] in {"launch","revision"}
    url = urlsplit(e["url"])
    assert url.scheme == "https" and url.hostname in DOMAINS
for channel,counts in zip(("tv","youtube"),data["comparisons"]["channels_sep_nov_2026"]):
    assert counts == [sum(months[m][channel][k] for m in expected[-3:])
                      for k in ("n","t_budget","t_tax","t_eu")]

# Release 9 spreads the former single page over an overview and four deeper pages.
PAGES = {"overview": ("index.html", "hr.html"), "reports": ("reports.html", "reports-hr.html"),
         "research": ("research.html", "research-hr.html"), "laboratory": ("laboratory.html", "laboratory-hr.html"),
         "explorer": ("explorer.html", "explorer-hr.html"), "library": ("library.html", "library-hr.html")}
PUBLIC = DOMAINS | {"www.sabor.hr", "github.com", "lusiki.github.io"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links = set(), []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            assert values["id"] not in self.ids, values["id"]
            self.ids.add(values["id"])
        for attr in ("src","href"):
            if attr in values:
                self.links.append((tag, urlsplit(values[attr])))


def read(name):
    page = Page()
    page.source = (ROOT/name).read_text(encoding="utf-8")
    page.feed(page.source)
    page.text = unescape(page.source).replace("\u00a0", " ")
    return page


site = {name: read(name) for pair in PAGES.values() for name in pair}
papers = {"papers/"+p.name: read("papers/"+p.name) for p in sorted((ROOT/"papers").glob("*.html"))}
known = {**site, **papers}

# Addresses of the former single page are sent on by the two overview pages.
routes = {}
for croatian, name in enumerate(PAGES["overview"]):
    found = re.search(r"var routes=(\{[^}]*\});", site[name].source)
    table = json.loads(found[1])
    assert table == routes or not routes
    routes = table
    assert re.search(r"var keep=(\[[^\]]*\]);", site[name].source)
    for anchor, key in routes.items():
        assert anchor not in site[name].ids, (name, anchor)
        assert anchor in site[PAGES[key][croatian]].ids, (PAGES[key][croatian], anchor)
assert {"overview","tracker","calendar","reports","papers","institutions","library","about","who-set-my-tax"} <= set(routes)
assert set(routes.values()) == {"explorer","reports","research","laboratory"}

for name, page in known.items():
    folder = (ROOT/name).parent
    for tag, link in page.links:
        if link.netloc:
            library = name.startswith("library")
            assert link.scheme == "https" and (library or link.hostname in PUBLIC), (name, link.geturl())
            continue
        if not link.path:
            assert not link.fragment or link.fragment in page.ids, (name, link.fragment)
            continue
        path = (folder/link.path).resolve()
        assert path.is_relative_to(ROOT) and path.is_file(), (name, link.path)
        target = path.relative_to(ROOT).as_posix()
        if link.fragment and target in known:
            if target in PAGES["overview"] and link.fragment in routes:
                target = PAGES[routes[link.fragment]][PAGES["overview"].index(target)]
            assert link.fragment in known[target].ids, (name, target, link.fragment)
for english, croatian in PAGES.values():
    assert site[english].ids == site[croatian].ids, (english, site[english].ids ^ site[croatian].ids)
    assert 'lang="en"' in site[english].source[:40] and 'lang="hr"' in site[croatian].source[:40]
print("PASS | 59 months, 673 observations, 35 events, twelve bilingual pages, old addresses and all internal links")

fixed=json.loads((ROOT/'data/roster.js').read_text('utf-8').split('=',1)[1].strip().rstrip(';'))
assert fixed['size']==53 and sorted(fixed['months'])==expected
for month,groups in fixed['months'].items():
    assert set(groups)=={'all','fixed'}
    for r in groups.values():
        assert set(r)=={'base','n'} and min(r['n'],r['base']-r['n'])>=100
    for key in ('n','base'):
        assert groups['all'][key]-groups['fixed'][key]>=100
        assert groups['all'][key]-months[month]['panel'][key]>=10
        assert months[month]['web'][key]-groups['all'][key]>=100
for m,base,n in [('09',1082,747),('10',3309,960),('11',11028,1257),('12',18140,1940)]:
    tv=months['2025-'+m]['tv']
    assert (tv['base'],tv['n'])==(base,n)
print("PASS | TV transition and 59 months of two protected domain groups")

# Only pool the same eleven months. Month 12 is not available in the last year.
for year, hits, total, percent in [(2025,121100,1341889,9.02), (2026,135521,1405426,9.64)]:
    rows = [months[f"{year}-{i:02}"]["panel"] for i in range(1,12)]
    assert sum(r["n"] for r in rows) == hits
    assert sum(r["base"] for r in rows) == total
    assert round(hits * 100 / total, 2) == percent
for year, count, base, title, known, rates in [
    (2025,10756,120480,1500,10455,(8.9,14.3)),
    (2026,14703,125244,1814,14286,(11.7,12.7)),
]:
    r = months[f"{year}-11"]["panel"]
    assert (r["n"], r["base"], r["title"], r["position_n"]) == (count,base,title,known)
    assert (round(100*count/base,1),round(100*title/known,1)) == rates
assert round(27600 / 964, 1) == 28.6 and round(4300 / 643, 1) == 6.7
assert round(3000 / 481, 2) == 6.24
expected_ids = {"explorer": {"comparison","annualPeriods","matchedPeriods","periodCounts","annualTable","matchedTable",
                             "institutions","compare-independent","compare-attribution_screen","json","sources"},
                "reports": {"reports","summary-coverage","summary-language"},
                "research": {"papers","who-set-my-tax","from-budget-to-headline","study1",
                             "measuring-fiscal-advocacy-in-croatia","do-fiscal-warnings-make-the-news"},
                "laboratory": {"pillars","uses","library","about"},
                "overview": {"q1","q2","q3","q4","q5","deeper","sources"}}


def shown(value, hr, unit="%"):
    return value.replace(".", ",") + " " + unit if hr and unit else value.replace(".", ",") if hr else value + unit


four = [months[m]["panel"] for m in expected[:48]]
every = [months[m]["panel"] for m in expected]
fiscal = sum(r["n"] for r in four)
assert (fiscal, sum(r["base"] for r in four)) == (549460, 6102920)
topics = sorted(((sum(r["t_"+k] for r in four), k) for k in data["topics"]), reverse=True)
assert [k for _, k in topics[:3]] == ["budget","tax","eu"] and [k for _, k in topics[-2:]] == ["debt","balance"]
groups = {k: [r["a_"+k] for r in every] for k in data["actors"]}
hidden = {k: sum(v is None for v in values) for k, values in groups.items()}
assert {k for k, count in hidden.items() if count} == {"oversight"} and hidden["oversight"] == 19
low = 100*sum(v for v in groups["oversight"] if v is not None)/684981
assert round(low, 1) == round(low + 100*9*19/684981, 1) == 0.3
assert round(100*72443/134167, 1) == 54.0 and round(100*653513/1465819, 1) == 44.6
assert data["comparisons"]["outlets_2025"][1][0] == 72443 and sum(months[m]["panel"]["n"] for m in expected[36:48]) == 134167
assert round(100*41/194, 1) == 21.1 and round(100*197/1458, 1) == 13.5 and round(100*30/481, 1) == 6.2

for croatian in (0, 1):
    hr = bool(croatian)
    page = {key: site[names[croatian]] for key, names in PAGES.items()}
    for key, ids in expected_ids.items():
        assert ids <= page[key].ids, (key, ids - page[key].ids)
    for key in PAGES:
        source = page[key].source
        assert "assets/site.css?v=7" in source and source.count("<h1") == 1 and source.count('aria-current="page"') <= 1
        if key != "library":
            assert "assets/overview.css?v=9" in source and 'aria-current="page"' in source
        # Release 10 lays one design over every page. Its style sheet is the last one a page loads.
        sheets = re.findall(r'<link rel="stylesheet" href="([^"]+)">', source)
        assert sheets[-1] == "assets/poster.css?v=10" and sheets.count(sheets[-1]) == 1, (key, sheets)
        assert re.search(r'<body[^>]*class="[^"]*\bedition10\b', source), key
    home, text = page["overview"].source, page["overview"].text
    for value in ("9", "35.9", "54", "44.6", "11.7", "21.1", "13.5", "6.2"):
        assert shown(value, hr) in text, (croatian, value)
    for value in ("41 of 194", "0 of 10", "481 of 5,264", "30 of 481", "549,460 of 6,102,920", "653,513 of 1,465,819",
                  "72,443 of 134,167", "684,981", "197 of 1,458", "49.555", "51.720"):
        value = value.replace(",", ";").replace(".", ",").replace(";", ".").replace(" of ", " od ") if hr else value
        assert value in text, (croatian, value)
    assert "≈" + shown("0.3", hr) in text
    positions = [text.index(">" + shown(f"{100*count/fiscal:.1f}", hr) + "<") for count, _ in topics]
    assert positions == sorted(positions) and len(set(positions)) == 12
    for key, values in groups.items():
        if key != "oversight":
            assert ">" + shown(f"{100*sum(values)/684981:.1f}", hr) + "<" in text, key
    lines = re.findall(r'<polyline points="([^"]+)"', home)
    assert len(lines) == 2 and all(len(line.split()) == 59 for line in lines)
    assert len(re.findall(r'class="hbar[ "]', home)) == 21 and len(re.findall(r"<li[ >]", home)) == 9
    # The opening names the scale of the archive and leads to the five questions.
    facts = re.search(r'<ul class="facts">(.*?)</ul>', home, re.S)[1]
    assert facts.count("<li>") == 4 and all(f"<li>{n} " in facts for n in ("59", "14", "100"))
    assert re.search(r"11[.,]7(?:&nbsp;)?%", facts)
    tiles = re.search(r'<nav class="tiles5" id="questions"[^>]*>(.*?)</nav>', home, re.S)[1]
    assert re.findall(r'<a href="#(q\d)">', tiles) == ["q1", "q2", "q3", "q4", "q5"]
    assert len(re.findall(r'class="pcard[ "]', home)) == 6
    assert home.index('id="q1"') < home.index('id="q5"') < home.index('id="deeper"')
    # The front page says what a count is and what it cannot show before the first finding.
    caveat = ("Svaki prijenos vijesti brojimo zasebno. Iz tih brojki ne možemo zaključiti koliko je ljudi pročitalo vijest."
              if hr else "Repeated stories count separately. These figures cannot tell us how many people read them.")
    assert caveat in text and text.index(caveat) < text.index('id="q1"')

    tracker, text = page["explorer"].source, page["explorer"].text
    for value in ("9.02","9.64","21.1","13.5"):
        assert shown(value, hr) in text, (croatian, value)
    assert tracker.count('class="indicator"') == 5 and tracker.count('data-source="') == len(data["platforms"])
    for filename in ("data/release.js", "data/roster.js", "assets/periods.js?v=7", "assets/tracker.js?v=10",
                     "assets/institutions.js?v=8", "assets/periods.css?v=7"):
        assert filename in tracker, filename
    assert tracker.index('id="tracker"') < tracker.index('id="overview"') < tracker.index('id="findings"') < tracker.index('id="institutions"')
    for target in ("tracker","first-media","outlets","findings","calendar","sources","institutions"):
        assert f'href="#{target}"' in tracker, target

    assert page["reports"].source.count('class="reportBrief"') == 2
    research, text = page["research"].source, page["research"].text
    assert research.count('class="wp-feature"') == 4 and research.count('class="wp-rate"') == 10
    order = [research.index(f'id="{name}"') for name in ("measuring-fiscal-advocacy-in-croatia",
             "do-fiscal-warnings-make-the-news", "from-budget-to-headline", "who-set-my-tax", "study1")]
    assert order == sorted(order) and research.count('class="wp-step"') == 4
    for value in ("28.6","6.7","6.24","5.82","3.17","22.2","11.9"):
        assert shown(value, hr) in text, (croatian, value)
    for value in ("5.48","127.98","108.64"):
        assert shown(value, hr, "") in text, (croatian, value)
    laboratory = page["laboratory"].source
    assert len(re.findall(r'class="pillar[ "]', laboratory)) == 5 and len(re.findall(r"<li[ >]", laboratory)) == 5
tracker_js = (ROOT/"assets/tracker.js").read_text(encoding="utf-8")
assert "explorer-hr.html" in tracker_js and "'hr.html'" not in tracker_js
# The typefaces are files of this site, so the design asks no other server for anything.
poster = (ROOT/"assets/poster.css").read_text(encoding="utf-8")
fonts = set(re.findall(r"url\(fonts/([\w.-]+\.woff2)\)", poster))
assert len(fonts) == 9 and len(re.findall(r"url\(", poster)) == 9 and "http" not in poster and "@import" not in poster
assert {p.name for p in (ROOT/"assets/fonts").iterdir()} == fonts | {"OFL.txt"}
for path in sorted((ROOT/"papers").glob("*.html")):
    source = path.read_text(encoding="utf-8")
    assert source.count("../assets/poster.css?v=10") == 1 and re.search(r'<body[^>]*class="[^"]*\bedition10\b', source), path.name
print("PASS | matched periods, counts and bases, five questions, paper benchmarks, bilingual summaries and the stored typefaces")
