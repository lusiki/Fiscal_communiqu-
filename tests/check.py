"""Check the first aggregate edition and both static entry points, offline."""
from datetime import date
from html.parser import HTMLParser
import json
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

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links = set(), []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            assert values["id"] not in self.ids
            self.ids.add(values["id"])
        for attr in ("src","href"):
            if attr in values:
                self.links.append(urlsplit(values[attr]))

ids = []
for name in ("index.html","hr.html"):
    page = Page()
    page.feed((ROOT/name).read_text(encoding="utf-8"))
    ids.append(page.ids)
    for link in page.links:
        if link.netloc:
            assert link.scheme == "https" and link.hostname in DOMAINS | {"www.sabor.hr","github.com","lusiki.github.io"}
        elif link.path:
            path = (ROOT/link.path).resolve()
            assert path.is_relative_to(ROOT) and path.is_file()
        elif link.fragment:
            assert link.fragment in page.ids
assert ids[0] == ids[1]
print("PASS | 59 months, 673 observations, 35 events, headline findings and bilingual links")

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
