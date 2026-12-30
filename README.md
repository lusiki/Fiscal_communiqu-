# Public money in Croatian media

**[Open the tracker](https://lusiki.github.io/Fiscal_communiqu-/)** · **[Javni novac u hrvatskim medijima](https://lusiki.github.io/Fiscal_communiqu-/hr.html)**

How often do public finances appear in Croatian media? Which topics lead? Which institutions get mentioned? Compare the monthly figures, explore longer-term patterns and follow budget proposals from cabinet to Parliament.

The monthly tracker covers **January 2022 through November 2026**. It contains 59 completed calendar months, 14 monitored channels and a selected panel of news sites. The [budget calendar](https://lusiki.github.io/Fiscal_communiqu-/#calendar) links 35 events to public records from the Croatian Government, Parliament and Official Gazette.

## Croatian reports

The [reader section](https://lusiki.github.io/Fiscal_communiqu-/hr.html#reports) offers two illustrated introductions to this research. Each includes a two-minute summary, a short chart sequence and a full account of the evidence. Both can be read online or downloaded for offline use.

| Report | Read online | Download |
| --- | --- | --- |
| Javne financije u hrvatskom medijskom prostoru | [Coverage, topics and timing](https://lusiki.github.io/Fiscal_communiqu-/downloads/javne-financije-u-hrvatskom-medijskom-prostoru.html) | [PDF · 22 pages](downloads/javne-financije-u-hrvatskom-medijskom-prostoru.pdf) |
| Kako se govori o javnom novcu? | [Budget language, figures and headlines](https://lusiki.github.io/Fiscal_communiqu-/downloads/kako-se-govori-o-javnom-novcu.html) | [PDF · 24 pages](downloads/kako-se-govori-o-javnom-novcu.pdf) |
| Pet pitanja uz vijest o javnom novcu | [Worked example](https://lusiki.github.io/Fiscal_communiqu-/downloads/kako-se-govori-o-javnom-novcu.html#stranica-24) | [Printable guide · 1 page](downloads/pet-pitanja.pdf) |

The reports distinguish a mention from a statement, a proposal from an outcome and a monitored item from a reader. The findings use aggregate evidence and provisional automated comparisons. Coverage windows differ by chart. The city map alone includes the earlier 2021 series and dates through 12 December 2026.

The map uses [Eurostat GISCO boundaries](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units) for non-commercial research. © EuroGeographics for the administrative boundaries. The illustrated Zagreb skyline is an AI-generated editorial illustration.

## Explore the data

- Choose a month and a sample. Select any figure, topic or institution to view its history. Set the comparison to the preceding month or the same month a year earlier.
- The URL records your selection and the language link carries it across. For example, [open the full series for taxes on television](https://lusiki.github.io/Fiscal_communiqu-/?media=tv&measure=t_tax&span=0).
- Download a selected series as CSV or use **Download aggregate data** at the bottom of the page for JSON. The CSV covers every month, even when the visible chart shows a shorter period.
- The [findings](https://lusiki.github.io/Fiscal_communiqu-/#findings) and [two studies](https://lusiki.github.io/Fiscal_communiqu-/#papers) use the dates printed alongside them. The 2027 budget was presented in 2026.

## Measures and scope

Croatian Fiscal Media uses aggregate counts of items monitored by the Croatian Media Observatory. Publication dates follow Zagreb time. The consistent monthly source begins in 2022. The archive stops on 12 December 2026, so we exclude that incomplete month. The web panel contains 684,981 fiscal matches among 7,508,346 eligible items. The panel is part of the wider web series. Adding them would count some items twice.

| JSON field | Meaning | Denominator for percentages |
| --- | --- | --- |
| `base` | All eligible monitored items | — |
| `active` | Calendar dates with observations | — |
| `n` | Items matching the Croatian fiscal vocabulary and context rules | `base` |
| `s_n` | Fiscal items with stronger evidence | `base` |
| `title` | First fiscal match in the headline | `position_n`, web matches with a comparable position |
| `t_*` | Matches for a topic | `n` |
| `a_any`, `a_*` | Matches mentioning any tracked institution or a given group | `n` |

For example, the November 2026 panel contained 14,703 fiscal matches among 125,244 items. Of these matches, 5,238 mentioned a tracked institution. The headline measure uses a smaller base of 14,286 matches with known positions, including 1,814 matches in headlines.

The JSON object uses `months[YYYY-MM][channel]`. The `topics` and `actors` dictionaries label the corresponding fields. In `comparisons`, each row gives fiscal items, budget, tax and EU funding matches, in that order. The 2025 outlet rows are national then regional. The September–November 2026 rows are TV then YouTube.

A missing month for a channel means no items recorded. A zero is observed. A null value is withheld. Positive item counts under ten and some complementary cells are masked. Topic, institution and headline details are withheld under 100 matches. No estimates fill gaps.

Monitoring, publication frequency, available text and duplication vary across channels. Seven archive dates in 2022 had differences of one item in a subsequent count check. Tags overlap and may include local and foreign subjects. Institutional mentions alone cannot establish who spoke. These counts do not measure readership or causal effects. The study summaries describe provisional automated comparisons pending independent review.

## Run and maintain

Open `index.html` or `hr.html` directly, or serve this directory as a static site. Both pages use the same local scripts and styles. No installation, analytics, scheduled collection or backend is required. GitHub Pages serves the root of `main`.

[The data file](data/release.js) contains the JSON object wrapped in a JavaScript assignment so the site also works offline. Run `python -B tests/check.py` and `python -B tests/reports.py` from the repository root to verify the published snapshot. For a new edition, review the aggregate release and suppression across editions, update the data, dates, findings and checks together, and test both languages before publishing.
