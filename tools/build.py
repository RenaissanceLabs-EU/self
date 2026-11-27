#!/usr/bin/env python3
"""Build Renaissance Labs · Psychology into docs/. Usage: python3 tools/build.py
Content is JSON in data/ (see AUTHORING.md). Pages are built from whatever content exists."""
import hashlib, html, json, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D, OUT, SRC = ROOT / "data", ROOT / "docs", ROOT / "site"
BASE = "https://self.renaissancelabs.eu"
SITE = "Renaissance Labs · Self"

e = lambda s: html.escape(str(s), quote=True)


def load(kind, order=None):
    items = {}
    for p in sorted((D / kind).glob("*.json")):
        try:
            items[p.stem] = json.loads(p.read_text())
        except Exception as ex:
            print(f"skip {kind}/{p.name}: {ex}")
    if order:
        items = {k: items[k] for k in order if k in items}
    return items


import importlib.util
_spec = importlib.util.spec_from_file_location("check", ROOT / "tools" / "check.py")
C = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(C)

AREAS = load("areas", C.AREAS)
STRUGGLES = load("struggles", C.STRUGGLES)
PRACTICES = load("practices", C.PRACTICES)
THERAPIES = load("therapies", C.THERAPIES)
GROW = load("grow", C.GROW)
FILMS = {f["slug"]: f for f in json.loads((D / "films.json").read_text())}

MIND = json.loads((D / "mind.json").read_text())
LAYERS = MIND["layers"]
PARTS = {p["slug"]: p for p in MIND["parts"]}
NEEDS = {n["slug"]: n for n in MIND["needs"]}
LAYER = {l["id"]: l for l in LAYERS}
DEEP = load("parts", C.PARTS)
DEMOS = {
    "attention": ("stroop", "Reading you cannot switch off", "The Stroop task, first published in 1935 and replicated ever since. Stroop, J. R. (1935). Studies of interference in serial verbal reactions. Journal of Experimental Psychology."),
    "memory": ("drm", "A memory of something that did not happen", "The Deese-Roediger-McDermott procedure. Roediger, H. L., & McDermott, K. B. (1995). Creating false memories: Remembering words not presented in lists. Journal of Experimental Psychology: Learning, Memory, and Cognition."),
    "perception": ("contrast", "Two grays that are the same", "Simultaneous brightness contrast, known since the nineteenth century."),
    "thinking": ("crt", "Three questions with a fast wrong answer", "The Cognitive Reflection Test. Frederick, S. (2005). Cognitive reflection and decision making. Journal of Economic Perspectives."),
    "control": ("span", "How much you can hold in mind", "Digit span. Miller, G. A. (1956). The magical number seven, plus or minus two. Psychological Review."),
    "sleep": ("twoprocess", "Why a lie-in makes the next night harder", "A sketch of the two-process model, with illustrative curves, not your own physiology. Borbely, A. A. (1982). A two process model of sleep regulation. Human Neurobiology."),
}
for _p in PARTS.values():
    for _k, _coll in (("stuck", C.STRUGGLES), ("practices", C.PRACTICES), ("grow", C.GROW), ("science", C.AREAS)):
        for _s in _p[_k]:
            assert _s in _coll, f"mind.json {_p['slug']}: unknown {_k} {_s}"
for _n in MIND["needs"]:
    assert all(x in PARTS for x in _n["parts"])
for _t in MIND["traces"]:
    assert all(x in PARTS for x in _t["parts"]) and _t["need"] in NEEDS

# Our grouping of the 22 PsycInfo categories, and a reading order for newcomers.
GROUPS = [
    ("Foundations", "g1", "What psychology is and how it knows things", ["2100", "2200", "2600"]),
    ("Mind and brain", "g2", "How one mind perceives, learns, remembers and speaks", ["2300", "2400", "2500", "2700", "4100"]),
    ("A life", "g3", "How a person develops and what makes them who they are", ["2800", "3100"]),
    ("People together", "g4", "What happens between people and in societies", ["2900", "3000"]),
    ("Suffering and care", "g5", "What goes wrong, and what helps", ["3200", "3300", "3400"]),
    ("Psychology at work", "g6", "The field applied to schools, jobs, sport, courts and machines", ["3500", "3600", "3700", "3800", "3900", "4000", "4200"]),
]
HUE = {c: g[1] for g in GROUPS for c in g[3]}
GROUPNAME = {c: g[0] for g in GROUPS for c in g[3]}
PATH = ["2100", "2500", "2300", "2800", "3100", "3000", "3200", "3300", "2200"]
KINDS = {"body": "Body", "attention": "Attention", "thinking": "Thinking", "doing": "Doing", "writing": "Writing", "connection": "Connection"}

NAV = [("/portrait/", "Your portrait"), ("/mind/", "The parts"), ("/heal/", "When it hurts"), ("/practices/", "Practices")]
VER = hashlib.md5(((SRC / "styles.css").read_bytes() + (SRC / "app.js").read_bytes() + (SRC / "onion.js").read_bytes())).hexdigest()[:8]
pages = []


def page(path, title, desc, body, active="", js=()):
    extra_js = "".join(f'<script src="/{j}.js?v={VER}" defer></script>' for j in js)
    full = f"{title} · {SITE}" if path != "/" else title
    cur = ' aria-current="page"'
    nav = "".join(f'<a href="{h}"{cur if h == active else ""}>{t}</a>' for h, t in NAV)
    doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}{path}">
<meta property="og:title" content="{e(full)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}{path}"><meta property="og:type" content="website"><meta property="og:site_name" content="{e(SITE)}">
<meta name="twitter:card" content="summary"><meta name="theme-color" content="#131210">
<link rel="icon" href="/assets/favicon.png">
<link rel="stylesheet" href="/styles.css?v={VER}">
<script>try{{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
</head>
<body class="{'home' if path == '/' else 'interior'}">
<a class="skip" href="#main">Skip to content</a>
<header class="bar">
  <a class="brand" href="/"><img src="/assets/mark.png" alt=""><span class="brand-family">Renaissance Labs <span class="brand-divider">/</span> <strong>Self</strong></span></a>
  <button class="menu-toggle" type="button" aria-controls="main-nav" aria-expanded="false">Menu</button>
  <nav id="main-nav" aria-label="Main navigation">{nav}<a class="mobile-extra" href="/search/">Search</a><a class="mobile-extra" href="/notebook/">Your notebook</a><a class="help" href="/help/">Help now</a></nav>
  <a class="search-link" href="/search/" aria-label="Search the site"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></a>
  <button class="theme" id="theme" type="button" aria-label="Toggle dark mode"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
</header>
<main id="main">
{body}
</main>
<footer class="wrap foot">
  <a class="brand" href="https://renaissancelabs.eu"><img src="/assets/mark.png" alt="">Renaissance Labs</a>
  <div class="foot-links"><a href="/search/">Search</a><a href="/needs/">Needs</a><a href="/grow/">Grow</a><a href="/therapies/">Getting help</a><a href="/map/">The science</a><a href="/evidence/">Evidence</a><a href="/films/">Films</a><a href="/notebook/">Your notebook</a><a href="/help/">Help now</a><a href="/about/">About</a><a href="/llms.txt">llms.txt</a><a href="https://learn.renaissancelabs.eu">Learn</a><a href="https://math.renaissancelabs.eu">Mathematics</a><a href="https://code.renaissancelabs.eu">Code</a><a href="https://practice.renaissancelabs.eu">Practice</a><a href="https://labs.renaissancelabs.eu">Labs</a></div>
</footer>
<script src="/app.js?v={VER}" defer></script>
{extra_js}
</body>
</html>
"""
    out = OUT / path.strip("/") / "index.html" if path != "/404.html" else OUT / "404.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc)
    if path != "/404.html":
        pages.append(path)


# ---------- fragments
def hero(eyebrow, h1, lede, crumbs=None, extra="", sub=True):
    cr = ""
    if crumbs:
        cr = '<p class="crumbs">' + " / ".join(f'<a href="{h}">{e(t)}</a>' for h, t in crumbs) + "</p>"
    cr = cr or '<span class="eyebrow">' + e(eyebrow) + "</span>"
    return f'<section class="hero{" sub" if sub else ""}"><div class="hero-in">{cr}<h1>{h1}</h1><p class="lede">{e(lede)}</p>{extra}</div></section>'


def paras(lst):
    return '<div class="prose">' + "".join(f"<p>{e(p)}</p>" for p in lst or []) + "</div>"


def part(title, inner, eyebrow=""):
    if not inner:
        return ""
    eb = f'<span class="eyebrow">{e(eyebrow)}</span>' if eyebrow else ""
    return f'<section class="part">{eb}<h2>{e(title)}</h2>{inner}</section>'


def sources(lst):
    return part("Sources", '<ul class="sources">' + "".join(f"<li>{e(s)}</li>" for s in lst) + "</ul>") if lst else ""


def status(s):
    return f'<span class="st {e(s)}">{e(s)}</span>'


def finding(x, extra=""):
    note = f'<p class="note">{e(x["note"])}</p>' if x.get("note") else ""
    return f'<div class="item" data-st="{e(x["status"])}">{status(x["status"])}<div><h3>{e(x["claim"])}</h3><p>{e(x["detail"])}</p>{note}<p class="src">{e(x["source"])}{extra}</p></div></div>'


def do_items(lst, label="Open the practice"):
    out = []
    for x in lst:
        go = ""
        p = x.get("practice")
        if p and p in PRACTICES:
            go = f'<a class="go" href="/practices/{p}/">{e(PRACTICES[p]["title"])} &rarr;</a>'
        out.append(f'<div class="item"><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p>{go}</div>')
    return '<div class="items numbered">' + "".join(out) + "</div>"


def side(title, links):
    links = [(h, t) for h, t in links if t]
    if not links:
        return ""
    return f'<div class="side"><h3>{e(title)}</h3><ul>' + "".join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in links) + "</ul></div>"


def side_refs(d, key, coll, base, title, name="title"):
    return side(title, [(f"{base}{s}/", coll[s].get(name) or coll[s].get("name")) for s in d.get(key, []) if s in coll])


def side_areas(d):
    return side("The science", [(f"/map/{c}/", AREAS[c]["name"]) for c in d.get("areas", []) if c in AREAS])


def side_parts(key, slug, title="Parts of the mind involved"):
    return side(title, [(f"/mind/{p['slug']}/", p["name"]) for p in PARTS.values() if slug in p[key]])


HELP_SIDE = '<div class="side help"><h3>If it is urgent</h3><p>If you are thinking about ending your life or cannot keep yourself safe, call 112 in Europe or your local emergency number. <a href="/help/">More places to call</a></p></div>'


def film_card(slug):
    f = FILMS.get(slug)
    if not f:
        return ""
    return part("A film on this", f'<a class="film" href="/films/#{slug}"><img src="https://i.ytimg.com/vi/{f["yt"]}/mqdefault.jpg" alt="" loading="lazy"><span><b>{e(f["title"])}</b><i>{e(f["blurb"])}</i></span></a>')


def loop_data(slugs):
    out = {}
    for s in slugs:
        d = STRUGGLES[s]
        out[s] = {"title": d["title"], "loop": [{"label": x["label"], "text": x["text"], "practice": x.get("practice") if x.get("practice") in PRACTICES else None,
                                                   "practice_title": PRACTICES[x["practice"]]["title"] if x.get("practice") in PRACTICES else None} for x in d["loop"]]}
    return json.dumps(out, ensure_ascii=False).replace("</", "<\\/")


def loopfig(slugs):
    if not slugs:
        return ""
    return f'<figure class="loopfig" data-loop><p class="nojs">This figure needs JavaScript. Each page under Heal lists the same steps as text.</p><script type="application/json">{loop_data(slugs)}</script></figure>'


def card(href, title, text, k="", meta="", cls="", attrs=""):
    kk = f'<span class="k">{e(k)}</span>' if k else ""
    mm = f'<span class="meta">{e(meta)}</span>' if meta else ""
    return f'<a class="card {cls}" href="{href}" {attrs}>{kk}<h3>{e(title)}</h3><p>{e(text)}</p>{mm}</a>'


def tile(c):
    a = AREAS[c]
    return f'<a class="tile {HUE[c]}" href="/map/{c}/"><span class="n">{c}</span><b>{e(a["name"])}</b><i>{e(a["short"])}</i><span class="ct">{len(a["ideas"])} ideas &middot; {len(a["findings"])} findings</span></a>'


def themap():
    out = []
    for name, hue, sub, codes in GROUPS:
        codes = [c for c in codes if c in AREAS]
        if codes:
            out.append(f'<div class="mapgroup"><header><b>{e(name)}</b><span>{e(sub)}</span></header><div class="tiles">' + "".join(tile(c) for c in codes) + "</div></div>")
    return "".join(out)


def practice_cards(slugs):
    return "".join(card(f"/practices/{s}/", PRACTICES[s]["title"], PRACTICES[s]["line"], KINDS.get(PRACTICES[s]["kind"], ""), f'{PRACTICES[s]["minutes"]:g} min', attrs=f'data-done="{s}"') for s in slugs if s in PRACTICES)


ALL_FINDINGS = [(x, f"/mind/{sl}/", PARTS[sl]["name"]) for sl, dp in DEEP.items() for x in dp["findings"]] + [(x, f"/map/{c}/", a["name"]) for c, a in AREAS.items() for x in a["findings"]] + [(x, f"/grow/{s}/", g["title"]) for s, g in GROW.items() for x in g["science"]]
N_ST = {s: sum(1 for x, _, _ in ALL_FINDINGS if x["status"] == s) for s in ("robust", "mixed", "contested")}

# ---------- mind: home, map, parts, needs
def ptile(p):
    return f'<a class="tile {LAYER[p["layer"]]["hue"]}" href="/mind/{p["slug"]}/"><b>{e(p["name"])}</b><i>{e(p["short"])}</i><span class="ct">{len(p["stuck"])} ways it gets stuck &middot; {len(p["practices"])} practices</span></a>'


def mindmap():
    out = []
    for i, l in enumerate(LAYERS):
        ps = [p for p in PARTS.values() if p["layer"] == l["id"]]
        out.append(f'<div class="layer {l["hue"]}" id="{l["id"]}"><header><span class="n">{len(LAYERS) - i}</span><b>{e(l["name"])}</b><p>{e(l["sub"])}</p></header><div class="tiles">' + "".join(ptile(p) for p in ps) + "</div></div>")
    return '<div class="stack">' + "".join(out) + "</div>"


def part_chips(slugs):
    return '<div class="chips">' + "".join(f'<a class="chip pchip {LAYER[PARTS[s]["layer"]]["hue"]}" href="/mind/{s}/">{e(PARTS[s]["name"])}</a>' for s in slugs) + "</div>"


traces = json.dumps([{**t, "need_name": NEEDS[t["need"]]["name"], "need_line": NEEDS[t["need"]]["line"], "parts": [{"slug": s, "name": PARTS[s]["name"], "hue": LAYER[PARTS[s]["layer"]]["hue"]} for s in t["parts"]]} for t in MIND["traces"]], ensure_ascii=False).replace("</", "<\\/")
tracefig = f'<figure class="trace" data-trace><p class="nojs">This figure needs JavaScript.</p><script type="application/json">{traces}</script></figure>'
# ---------- the onion: data for the figure
for _p in MIND["parts"]:
    assert _p["q"]["state"] and _p["q"]["action"], _p["slug"]
for _n in MIND["needs"]:
    assert _n["q"], _n["slug"]
LOOPS = []
for _l in MIND["loops"]:
    _st = STRUGGLES[_l["struggle"]]
    assert len(_l["parts"]) == len(_st["loop"]), _l["struggle"]
    assert len(set(_l["parts"])) == len(_l["parts"]) and all(x in PARTS for x in _l["parts"]), _l["struggle"]
    LOOPS.append({"slug": _l["struggle"], "title": _st["title"], "line": _st["line"], "go": f"/heal/{_l['struggle']}/",
                  "steps": [{"part": pp, "label": x["label"], "text": x["text"], "practice": x.get("practice") if x.get("practice") in PRACTICES else None,
                             "practice_title": PRACTICES[x["practice"]]["title"] if x.get("practice") in PRACTICES else None} for pp, x in zip(_l["parts"], _st["loop"])]})
onion = {
    "layers": [{"id": l["id"], "name": l["name"], "sub": l["sub"], "hue": l["hue"]} for l in LAYERS],
    "parts": [{"slug": p["slug"], "name": p["name"], "short": p["short"], "layer": p["layer"], "sounds": p["sounds"], "needs": p["needs"], "q": p["q"],
               "stuck": [{"slug": x, "title": STRUGGLES[x]["title"]} for x in p["stuck"] if x in STRUGGLES][:3], "practices": [{"slug": x, "title": PRACTICES[x]["title"]} for x in p["practices"] if x in PRACTICES][:3],
               "serves": [n["slug"] for n in MIND["needs"] if p["slug"] in n["parts"]]} for p in MIND["parts"]],
    "needs": [{"slug": n["slug"], "name": n["name"], "line": n["line"], "q": n["q"], "parts": n["parts"]} for n in MIND["needs"]],
    "traces": [{**t, "parts": [x["slug"] for x in t["parts"]]} for t in json.loads(traces)],
    "loops": LOOPS,
}
onion_json = json.dumps(onion, ensure_ascii=False).replace("</", "<\\/")
N_Q = len(PARTS) * 2 + len(NEEDS)


def onion_fig(mode, copy_html):
    return (f'<div class="onion-hero"><figure class="onion" data-onion="{mode}"><div class="onion-copy">{copy_html}</div>'
            f'<script type="application/json">{onion_json}</script>'
            f'<noscript><div class="onion-nojs">{mindmap()}</div></noscript></figure></div>')


home_copy = (f'<p class="eyebrow">Renaissance Labs &middot; Self</p><h1>You are built in <em>layers</em>.</h1>'
             f'<p class="lede">{len(PARTS)} parts in {len(LAYERS)} layers, around a core of {len(NEEDS)} needs. Open any part. Or pick something you have said out loud and follow it inward to what it is about.</p>')
body = onion_fig("home", home_copy)
body += f"""<div class="wrap"><div class="doors">
<a class="door" href="/portrait/"><span class="k">Make it yours</span><h3>Your portrait</h3><p>{N_Q} short questions. For every part: what you believe, and what you did in the past few weeks. The onion fills in, and shows where the two part ways.</p></a>
<a class="door" href="/mind/"><span class="k">All of it</span><h3>The {len(PARTS)} parts</h3><p>Each part with how it works, a demonstration you can run on yourself, and what to try when it gets stuck.</p></a>
<a class="door" href="/heal/"><span class="k">When it hurts</span><h3>Where it gets stuck</h3><p>{len(STRUGGLES)} ways a part can get caught in a loop, and how to step out of each.</p></a>
<a class="door" href="/practices/"><span class="k">Do something</span><h3>{len(PRACTICES)} practices</h3><p>Breathing pacers, guided exercises and worksheets. Your writing stays in this browser.</p></a>
</div></div>"""
page("/", "Self · Renaissance Labs: you are built in layers", f"A human drawn as an onion: {len(PARTS)} parts in {len(LAYERS)} layers around a core of {len(NEEDS)} needs. Follow a sentence inward, or fill in your own portrait.", body, js=("onion",))

port_copy = (f'<p class="eyebrow">Your portrait</p><h1>Fill in the <em>onion</em>.</h1>'
             f'<p class="lede">{N_Q} questions, working inward. For each part, one about what you believe and one about what you did in the past few weeks. Belief fills the inner half of its ring, action the outer. Where they differ by two steps or more, a diamond marks it. Everything stays in this browser.</p>')
page("/portrait/", "Your portrait", f"{N_Q} questions that fill in the onion with your own answers: what you believe and what you do, part by part.", onion_fig("portrait", port_copy), "/portrait/", js=("onion",))

body = hero("The map", "The parts of a mind.", f"{len(PARTS)} parts in {len(LAYERS)} layers. The division is a teaching map: the brain does not come in separate boxes, and every part here is many systems working together. It is drawn this way because these are the parts people can recognize in themselves.") + f'<div class="wrap"><section class="blk">{mindmap()}</section></div>'
page("/mind/", "The map", f"The {len(PARTS)} parts of a human mind in {len(LAYERS)} layers.", body, "/mind/")
for sl, p in PARTS.items():
    l = LAYER[p["layer"]]
    dp = DEEP.get(sl, {})
    main = part("What it sounds like", '<div class="quotes">' + "".join(f"<blockquote>{e(q)}</blockquote>" for q in p["sounds"]) + "</div>")
    qd = html.escape(json.dumps({"slug": sl, "state": p["q"]["state"], "action": p["q"]["action"]}, ensure_ascii=False), quote=True)
    main += part("Where are you on this?", f'<div class="qpair" data-qpair="{qd}"></div>', "You")
    if sl in DEMOS:
        dm = DEMOS[sl]
        main += part(dm[1], f'<figure class="tool demo" data-demo="{dm[0]}"><p class="nojs">This demonstration needs JavaScript.</p></figure><p class="democap">{e(dm[2])}</p>', "Try it on yourself")
    if dp:
        main += part("Catching it in yourself", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in dp["notice"]) + "</ul>")
    main += part("What it needs", f'<p class="needline">{e(p["needs"])}</p>')
    main += part("How it gets stuck", '<div class="grid">' + "".join(card(f"/heal/{s}/", STRUGGLES[s]["title"], STRUGGLES[s]["line"]) for s in p["stuck"] if s in STRUGGLES) + "</div>")
    main += part("Working with it", f'<div class="grid">{practice_cards(p["practices"])}</div>')
    main += part("Growing it", '<div class="grid">' + "".join(card(f"/grow/{s}/", GROW[s]["title"], GROW[s]["line"]) for s in p["grow"] if s in GROW) + "</div>")
    if dp:
        long = part("What it does", paras(p["does"]))
        long += part("How it works", paras(dp["how"]))
        long += part("What to understand about it", '<div class="items two">' + "".join(f'<div class="item"><h3>{e(x["name"])}</h3><p>{e(x["text"])}</p></div>' for x in dp["ideas"]) + "</div>")
        long += part("Between you and other people", paras(dp["with_others"]))
        long += part("Across a life", paras(dp["life"]))
        long += part("In the brain and body", paras(dp["brain"]))
        long += part("Common misreadings", '<div class="items">' + "".join(f'<div class="item myth"><h3>{e(x["myth"])}</h3><p>{e(x["truth"])}</p></div>' for x in dp["myths"]) + "</div>")
        long += part("What the research says", '<div class="prose"><p>Each finding is marked by how well it has held up: robust, mixed or contested.</p></div><div class="items">' + "".join(finding(x) for x in dp["findings"]) + "</div>")
        long += part("Read further", '<ul class="sources">' + "".join(f"<li>{e(x)}</li>" for x in dp["reading"]) + "</ul>")
        main += f'<details class="science"><summary>The long version: how it works, the research, further reading</summary>{long}</details>'
    same = [(f"/mind/{q['slug']}/", q["name"]) for q in PARTS.values() if q["layer"] == p["layer"] and q["slug"] != sl]
    serves = [(f"/needs/#{n['slug']}", n["name"]) for n in NEEDS.values() if sl in n["parts"]]
    _loc = json.dumps({"counts": [sum(1 for q in PARTS.values() if q["layer"] == ly["id"]) for ly in LAYERS], "li": [ly["id"] for ly in LAYERS].index(p["layer"]), "idx": [q["slug"] for q in PARTS.values() if q["layer"] == p["layer"]].index(sl), "hues": [ly["hue"] for ly in LAYERS]})
    locator = f'<div class="side locator"><h3>Where it sits</h3><div class="locfig" data-locator="{html.escape(_loc, quote=True)}"></div><p><b>{e(p["name"])}</b>, in {e(l["name"].lower())}.</p><a href="/#{sl}">See it on the onion</a></div>'
    aside = locator + side("Serves the need for", serves) + side(f"Same layer: {l['name']}", same) + side("The science behind it", [(f"/map/{c}/", AREAS[c]["name"]) for c in p["science"] if c in AREAS]) + HELP_SIDE
    page(f"/mind/{sl}/", p["name"], p["does"][0], f'<div class="{l["hue"]}">' + hero("", e(p["name"]), p["short"] + ".", [("/mind/", "The map"), ("/mind/", l["name"])]) + f'</div><div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/mind/", js=("onion",))

body = hero("Needs", "What it is all for.", "Seven needs that the parts of a mind are working on. The list draws on attachment research, self-determination theory and Paul Gilbert's work on threat, drive and soothing. When something hurts, it helps to ask which of these is not being met.") + '<div class="wrap">'
for n in NEEDS.values():
    said = [t for t in MIND["traces"] if t["need"] == n["slug"]]
    q = '<div class="quotes">' + "".join(f'<blockquote><a href="{t["go"]}">{e(t["say"])}</a></blockquote>' for t in said) + "</div>" if said else ""
    body += f'<section class="part" id="{n["slug"]}"><h2>{e(n["name"])}</h2><p class="needline">{e(n["line"])}</p>{q}<p class="eyebrow" style="margin:18px 0 10px">Parts that work on it</p>{part_chips(n["parts"])}</section>'
body += "</div>"
page("/needs/", "Needs", "Seven needs the mind works on: safety, rest, closeness, belonging, capability, freedom and meaning.", body, "/needs/")

# ---------- heal
body = hero("When it hurts", "When a part gets stuck.", "Pick the one closest to what you are living with. Each page says what it is like, why your mind does it, what keeps it going and what you can do today.") + '<div class="wrap"><section class="blk"><div class="grid wide">' + "".join(card(f"/heal/{s}/", d["title"], d["line"]) for s, d in STRUGGLES.items()) + f'</div></section><section class="blk"><div class="band"><p><b>If it is urgent.</b> If you are thinking about ending your life or cannot keep yourself safe, call 112 in Europe or your local emergency number now.</p><a class="btn primary" href="/help/">Places to call</a></div></section></div>'
page("/heal/", "Heal", "Anxiety, low mood, burnout, shame, loneliness, grief, sleep and more: what it is like, why it makes sense and what to do.", body, "/heal/")
for s, d in STRUGGLES.items():
    main = part("How it shows up", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in d["feels"]) + "</ul>")
    main += part("Why this makes sense", paras(d["sense"]))
    main += part("What keeps it going", f'<div class="prose"><p>Follow the cycle round. The green rings are the steps where a practice can interrupt it.</p></div>{loopfig([s])}<noscript><ol class="ticks">' + "".join(f"<li><b>{e(x['label'])}.</b> {e(x['text'])}</li>" for x in d["loop"]) + "</ol></noscript>")
    main += part("What you can do today", do_items(d["helps"]))
    main += film_card(d.get("film"))
    main += part("If someone you love has this", paras(d["someone"]))
    main += part("When to get more help", paras(d["more_help"]))
    main += sources(d["sources"])
    aside = side_parts("stuck", s) + side_refs(d, "therapies", THERAPIES, "/therapies/", "Therapies that help", "name") + side("Practices", [(f"/practices/{p}/", PRACTICES[p]["title"]) for p in dict.fromkeys([x.get("practice") for x in d["loop"] + d["helps"]]) if p in PRACTICES]) + side_refs(d, "grow", GROW, "/grow/", "Then grow") + side_areas(d) + HELP_SIDE
    page(f"/heal/{s}/", d["title"], d["line"], hero("", e(d["title"]), d["line"], [("/heal/", "Heal")]) + f'<div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/heal/")

# ---------- practices
body = hero("Practices", "Things to do, in this page.", "Each practice comes from a therapy with trials behind it. Do it here, with a pacer, a guide or a worksheet. What you write is kept in this browser only.") + '<div class="wrap">'
for k, kn in KINDS.items():
    sl = [s for s, d in PRACTICES.items() if d["kind"] == k]
    if sl:
        body += f'<section class="blk"><div class="sec-head"><div><span class="eyebrow">{e(kn)}</span></div></div><div class="grid">{practice_cards(sl)}</div></section>'
body += '<section class="blk"><div class="band"><p><b>Your notebook.</b> Everything you have saved in a practice, in one place. You can download it or delete it.</p><a class="btn" href="/notebook/">Open your notebook</a></div></section></div>'
page("/practices/", "Practices", f"{len(PRACTICES)} evidence-based exercises to do in the browser: breathing, grounding, thought records, fear ladders, values and more.", body, "/practices/")
for s, d in PRACTICES.items():
    wj = json.dumps(d["widget"], ensure_ascii=False).replace("</", "<\\/")
    main = f'<section class="part"><div class="tool" data-tool="{s}"><p class="nojs">The interactive version needs JavaScript. The steps below work on paper.</p><script type="application/json">{wj}</script></div><div class="past" id="past"></div></section>'
    main += part("How to do it", '<ol class="items numbered">' + "".join(f'<li class="item"><p>{e(x)}</p></li>' for x in d["steps"]) + "</ol>")
    main += part("Why it works", paras(d["why"]))
    main += part("If it gets hard", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in d["tips"]) + "</ul>")
    main += part("What the research says", paras([d["evidence"]]))
    main += sources(d["sources"])
    aside = side_parts("practices", s, "Works with") + side_refs(d, "struggles", STRUGGLES, "/heal/", "Helps with") + side_refs(d, "therapies", THERAPIES, "/therapies/", "Comes from", "name") + side("Yours", [("/notebook/", "Your notebook")]) + HELP_SIDE
    page(f"/practices/{s}/", d["title"], d["line"], hero("", e(d["title"]), d["line"], [("/practices/", "Practices"), ("", f'{KINDS.get(d["kind"], "")} · {d["minutes"]:g} min')][:1]) + f'<div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/practices/")

# ---------- grow
body = hero("Grow", "Getting better at living.", "For when nothing is wrong and you want more. What the research says, with each claim graded, and what to do with it this week.") + '<div class="wrap"><section class="blk"><div class="grid wide">' + "".join(card(f"/grow/{s}/", d["title"], d["line"]) for s, d in GROW.items()) + "</div></section></div>"
page("/grow/", "Grow", "Meaning, habits, courage, attention, relationships and learning: what the research says and what to do with it.", body, "/grow/")
for s, d in GROW.items():
    main = part("What it is", paras(d["what"]))
    main += part("What the research says", '<div class="items">' + "".join(finding(x) for x in d["science"]) + "</div>")
    main += part("What to do", do_items(d["do"]))
    main += part("Where it goes wrong", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in d["watch_out"]) + "</ul>")
    main += film_card(d.get("film")) + sources(d["sources"])
    aside = side_parts("grow", s, "Grows these parts") + side("Practices", [(f"/practices/{p}/", PRACTICES[p]["title"]) for p in dict.fromkeys([x.get("practice") for x in d["do"]]) if p in PRACTICES]) + side_refs(d, "struggles", STRUGGLES, "/heal/", "If something hurts") + side_areas(d)
    page(f"/grow/{s}/", d["title"], d["line"], hero("", e(d["title"]), d["line"], [("/grow/", "Grow")]) + f'<div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/grow/")

# ---------- therapies
body = hero("Therapies", "What happens in the room.", "The main psychological therapies: what each one believes about suffering and change, what you would actually do, what it is used for and how good the evidence is.") + '<div class="wrap"><section class="blk"><div class="grid wide">' + "".join(card(f"/therapies/{s}/", d["name"], d["line"], d.get("abbr", "")) for s, d in THERAPIES.items()) + "</div></section></div>"
page("/therapies/", "Therapies", f"{len(THERAPIES)} psychological therapies explained: the idea, what happens in sessions, what it treats and the evidence.", body, "/therapies/")
for s, d in THERAPIES.items():
    main = part("The idea", paras(d["idea"]))
    main += part("What happens in the room", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in d["room"]) + "</ul>")
    main += part("What it is used for", '<div class="tags">' + "".join(f"<span>{e(x)}</span>" for x in d["for"]) + "</div>")
    main += part("How good is the evidence", paras(d["evidence"]))
    main += part("Length and origins", paras([d["length"], d["origins"]]))
    main += sources(d["sources"])
    aside = side_refs(d, "practices", PRACTICES, "/practices/", "Try a piece of it") + side_refs(d, "struggles", STRUGGLES, "/heal/", "Used for") + side_areas(d)
    ttl = d["name"] + (f' ({d["abbr"]})' if d.get("abbr") and d["abbr"] != d["name"] else "")
    page(f"/therapies/{s}/", ttl, d["line"], hero("", e(ttl), d["line"], [("/therapies/", "Therapies")]) + f'<div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/therapies/")

# ---------- map
pathlinks = "".join(f'<a href="/map/{c}/">{e(AREAS[c]["name"])}</a>' for c in PATH if c in AREAS)
body = hero("The science", "The science behind the map.", f"The {len(AREAS)} top-level categories of the APA PsycInfo classification, the system used to index the research literature, in six groups of our own. Open a tile for the core ideas, the landmark findings with their replication status, the people and what you can use.") + f'<div class="wrap"><section class="blk">{themap()}</section><section class="blk"><div class="sec-head"><div><span class="eyebrow">New to psychology</span><h2>A reading order</h2><p>Nine stops that cover what a first-year course covers, from what the field is to how it checks itself.</p></div></div><div class="path">{pathlinks}</div></section></div>'
page("/map/", "The science", f"The {len(AREAS)} areas of psychology by the APA PsycInfo classification: ideas, findings, people and methods for each.", body, "/map/")
for c, a in AREAS.items():
    main = part("What it studies", paras(a["summary"]))
    main += part("Core ideas", '<div class="items two">' + "".join(f'<div class="item"><h3>{e(x["name"])}</h3><p>{e(x["text"])}</p></div>' for x in a["ideas"]) + "</div>")
    main += part("Landmark findings", '<div class="prose"><p>Each finding is marked by how well it has held up: robust, mixed or contested.</p></div><div class="items">' + "".join(finding(x) for x in a["findings"]) + "</div>")
    main += part("What you can use", '<div class="items">' + "".join(f'<div class="item"><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p></div>' for x in a["use"]) + "</div>")
    main += part("Open questions", '<ul class="ticks">' + "".join(f"<li>{e(x)}</li>" for x in a["questions"]) + "</ul>")
    main += part("People", '<ul class="people">' + "".join(f'<li><div><b>{e(x["name"])}</b><span>{e(x.get("years", ""))}</span></div><i>{e(x["for"])}</i></li>' for x in a["people"]) + "</ul>")
    main += part("Read further", '<ul class="sources">' + "".join(f"<li>{e(x)}</li>" for x in a["reading"]) + "</ul>")
    rel = a.get("related") or {}
    aside = f'<div class="side"><h3>How it is studied</h3><div class="tags">' + "".join(f"<span>{e(x)}</span>" for x in a["methods"]) + "</div></div>"
    aside += side_refs(rel, "struggles", STRUGGLES, "/heal/", "Heal") + side_refs(rel, "practices", PRACTICES, "/practices/", "Practices") + side_refs(rel, "therapies", THERAPIES, "/therapies/", "Therapies", "name") + side_refs(rel, "grow", GROW, "/grow/", "Grow")
    codes = list(AREAS)
    i = codes.index(c)
    aside += side("Next on the map", [(f"/map/{codes[(i + 1) % len(codes)]}/", AREAS[codes[(i + 1) % len(codes)]]["name"])])
    page(f"/map/{c}/", a["name"], a["line"], f'<div class="{HUE[c]}">' + hero("", e(a["name"]), a["line"], [("/map/", "The science"), ("/map/", f"{GROUPNAME[c]} · {c}")][:1]) + f'</div><div class="wrap article"><div>{main}</div><aside>{aside}</aside></div>', "/map/")

# ---------- evidence
order = {"contested": 0, "mixed": 1, "robust": 2}
rows = "".join(finding(x, f' &middot; <a href="{h}">{e(t)}</a>') for x, h, t in sorted(ALL_FINDINGS, key=lambda r: (order[r[0]["status"]], r[0]["claim"])))
body = hero("Evidence", "What held up.", f"Every finding cited on this site, {len(ALL_FINDINGS)} in all, with our reading of how it has fared: {N_ST['robust']} robust, {N_ST['mixed']} mixed, {N_ST['contested']} contested. Robust means replicated many times or supported by large meta-analyses. Mixed means real but smaller or narrower than first claimed. Contested means failed replications or a live dispute.")
body += f'<div class="wrap"><section class="blk ev"><div class="filters"><input id="ev-q" type="search" placeholder="Search findings" aria-label="Search findings"><button class="chip" data-st-btn="" aria-pressed="true">All</button><button class="chip" data-st-btn="robust" aria-pressed="false">Robust</button><button class="chip" data-st-btn="mixed" aria-pressed="false">Mixed</button><button class="chip" data-st-btn="contested" aria-pressed="false">Contested</button><span class="dim" id="ev-n" style="color:var(--ink-faint);font-size:14px"></span></div><div class="items" id="ev">{rows}</div></section></div>'
page("/evidence/", "Evidence: what held up", f"{len(ALL_FINDINGS)} findings from across psychology, each marked robust, mixed or contested.", body, "/evidence/")

# ---------- films
tiles = "".join(f'<button class="ft" type="button" data-slug="{f["slug"]}" data-yt="{f["yt"]}" data-title="{e(f["title"])}"><img src="https://i.ytimg.com/vi/{f["yt"]}/mqdefault.jpg" alt="" loading="lazy"><b>{e(f["title"])}</b><span>{e(f["blurb"])}</span></button>' for f in FILMS.values())
body = hero("Films", "Watch instead.", f"{len(FILMS)} short films on fear, shame, envy, attachment, burnout, memory and attention. They play from YouTube when you press play.") + f'<div class="wrap"><section class="blk"><div class="player" id="player"></div><h2 id="now" style="margin-top:18px"></h2><div class="filmgrid">{tiles}</div><p style="margin-top:24px"><a class="btn" href="https://learn.renaissancelabs.eu/minds/">Transcripts and sources on Learn &rarr;</a></p></section></div>'
page("/films/", "Films", f"{len(FILMS)} short films on how minds work and how people heal.", body, "/films/")

# ---------- notebook
titles = json.dumps({s: d["title"] for s, d in PRACTICES.items()}, ensure_ascii=False)
body = hero("Your notebook", "Your notebook.", "Everything you have saved in a practice on this site. It is stored in this browser on this device and nowhere else, so it will not follow you to another device, and clearing your browser data removes it.") + f'<div class="wrap"><section class="blk"><div class="cta-row" style="margin:0 0 20px"><button class="btn" id="nb-export" type="button">Download as a file</button><button class="btn ghost" id="nb-clear" type="button">Delete everything</button></div><script type="application/json" id="titles">{titles}</script><div id="notebook"><p>The notebook needs JavaScript.</p></div></section></div>'
page("/notebook/", "Your notebook", "What you have saved in the practices, kept in your browser only.", body)

# ---------- help
HELP = [
    ("112", "Emergency, all of the EU", "Ambulance, police, fire. Call if a life is in danger, including your own."),
    ("116 123", "Emotional support, much of Europe", "The harmonised European number for emotional support helplines. It is answered in many EU countries, and by Samaritans in the UK and Ireland, free and at any hour there."),
    ("90101", "Sweden: Mind Självmordslinjen", "Phone and chat for anyone with thoughts of suicide. Open around the clock."),
    ("1177", "Sweden: Vårdguiden", "Nurses answer at any hour and can tell you where to go for care."),
    ("116 111", "Children and teenagers, much of Europe", "The European child helpline number. In Sweden it reaches Bris."),
    ("988", "United States and Canada", "The Suicide and Crisis Lifeline, by call or text."),
]
body = hero("Help now", "If you need help now.", "If you are thinking about ending your life, or you cannot keep yourself or someone else safe, do not wait and do not handle it alone. Call one of these. Telling one person today is enough of a first step.")
body += '<div class="wrap"><section class="blk"><div class="items two helpgrid">' + "".join(f'<div class="item"><b class="num">{e(n)}</b><h3>{e(t)}</h3><p>{e(x)}</p></div>' for n, t, x in HELP) + '</div></section><section class="blk"><div class="prose"><p>Somewhere else: <a href="https://findahelpline.com">findahelpline.com</a> lists crisis lines by country.</p><p>If it is not an emergency and you want treatment, your family doctor or local primary care center is the usual way in. Describe what you have been living with and for how long, and ask what psychological treatment is available. The <a href="/therapies/">therapies pages</a> explain what the names mean.</p><p>If you are worried about someone else: ask them directly whether they are thinking about suicide. Asking does not put the idea in their head. Stay with them, and call with them.</p></div></section></div>'
page("/help/", "Help now", "Crisis numbers for Europe, Sweden and elsewhere, and how to find treatment.", body, "/help/")

# ---------- about
body = hero("About", "About this site.", "What is here, where it comes from and what has not been checked yet.")
body += f"""<div class="wrap"><section class="blk"><div class="prose">
<p><b>The portrait.</b> The {N_Q} questions are our own wording and have not been validated as a test. They are a way to look at yourself: for each part, what you believe and what you did, with a diamond where the two differ by two steps or more. The idea of separating belief from action comes from Eir Self, a self-understanding prototype by the same author. Answers are stored in this browser only.</p>
<p><b>The map of parts.</b> The {len(PARTS)} parts and {len(LAYERS)} layers are our own teaching division, drawn from mainstream psychology and neuroscience. The brain does not come in separate boxes, and each part named here is many systems working together. Six parts have a demonstration you can run on yourself; each is a classic experiment and is cited under the figure.</p>
<p>Renaissance Labs Self is one of the Renaissance Labs sites, beside <a href="https://learn.renaissancelabs.eu">Learn</a>, <a href="https://math.renaissancelabs.eu">Mathematics</a>, <a href="https://code.renaissancelabs.eu">Code</a> and <a href="https://practice.renaissancelabs.eu">Practice</a>. It has two jobs: to teach the field of psychology, and to help a person use it on their own life.</p>
<p><b>The science.</b> The {len(AREAS)} areas under The science are the top-level categories of the APA PsycInfo Classification Categories and Codes, the scheme the American Psychological Association uses to index the psychological literature. The six groups and the reading order are ours. The subcategories of the scheme are not shown yet.</p>
<p><b>Heal.</b> The {len(STRUGGLES)} pages follow the standard clinical models for each problem, the ones taught in clinical training and used in treatment manuals. The cycle on each page is a simplified drawing of that model. They are named in the sources at the foot of each page.</p>
<p><b>Practices.</b> The {len(PRACTICES)} practices are taken from manualized therapies. What you type is stored in your browser's local storage and is never sent to a server. This site has no accounts, no analytics and no cookies. Films load from YouTube only when you press play; thumbnails come from YouTube's image server.</p>
<p><b>Evidence labels.</b> Robust, mixed and contested are our reading of the replication record and the meta-analyses, in three coarse steps. They are judgments, and a specialist may place a finding differently.</p>
<p><b>How it was written, and what is not checked.</b> The text was drafted with a language model to a fixed schema, from the established literature. Citations were written from memory and have not yet each been checked against the paper. The site is being reviewed page by page by Birger Moëll, licensed clinical psychologist and founder of Renaissance Labs. If you find an error, tell us on the <a href="https://renaissancelabs.eu/#join">Discord</a>.</p>
<p><b>What it cannot do.</b> A website cannot know you. If what you are living with is severe, has lasted long or is getting worse, the pages will say so and point you to the kind of help that fits. If it is urgent, go to <a href="/help/">Help now</a>.</p>
</div></section></div>"""
page("/about/", "About", "What is on Renaissance Labs Self, where it comes from and what has not been checked.", body)
page("/404.html", "Not found", "Page not found.", hero("404", "This page is not here.", "It may have moved.", extra='<div class="cta-row"><a class="btn primary" href="/">Go to the start</a></div>'))

# ---------- search
idx = []
for kind, coll, base, name in (("Heal", STRUGGLES, "/heal/", "title"), ("Practice", PRACTICES, "/practices/", "title"), ("Grow", GROW, "/grow/", "title"), ("Therapy", THERAPIES, "/therapies/", "name"), ("The field", AREAS, "/map/", "name")):
    for sl, d in coll.items():
        extra = " ".join([d.get("abbr") or ""] + [x.get("name", "") for x in d.get("ideas", [])] + [x.get("claim", "") for x in d.get("findings", []) + d.get("science", [])] + [x.get("name", "") for x in d.get("people", [])] + d.get("feels", []) + d.get("for", []))
        idx.append({"u": f"{base}{sl}/", "t": d[name], "d": d["line"], "k": kind, "x": extra})
for sl, p in PARTS.items():
    idx.append({"u": f"/mind/{sl}/", "t": p["name"], "d": p["short"], "k": "Part of the mind", "x": " ".join(p["does"] + p["sounds"] + [x["name"] for x in DEEP.get(sl, {}).get("ideas", [])] + [x["claim"] for x in DEEP.get(sl, {}).get("findings", [])])})
(OUT / "search.json").write_text(json.dumps(idx, ensure_ascii=False))
body = hero("Search", "Search.", "Search every page: what hurts, practices, therapies, ideas, findings and people.") + '<div class="wrap"><section class="blk"><div class="filters"><input id="sq" type="search" placeholder="Try: worry, Bowlby, working memory, sleep" aria-label="Search the site" autofocus></div><div class="items" id="sr" aria-live="polite"></div></section></div>'
page("/search/", "Search", "Search Renaissance Labs Self.", body)

# ---------- static files
for f in ("styles.css", "app.js", "onion.js"):
    shutil.copy(SRC / f, OUT / f)
(OUT / "CNAME").write_text("self.renaissancelabs.eu\n")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{BASE}{p}</loc></url>\n" for p in pages) + "</urlset>\n")
ll = [f"# {SITE}", "", "> All of psychology in one place: what hurts and what helps, practices to do in the browser, therapies explained, and the areas of the science with findings graded by how well they held up.", ""]
for title, coll, base, name, line in (("Heal", STRUGGLES, "/heal/", "title", "line"), ("Practices", PRACTICES, "/practices/", "title", "line"), ("Grow", GROW, "/grow/", "title", "line"), ("Therapies", THERAPIES, "/therapies/", "name", "line"), ("The field", AREAS, "/map/", "name", "line")):
    ll += [f"## {title}", ""] + [f"- [{d[name]}]({BASE}{base}{s}/): {d[line]}" for s, d in coll.items()] + [""]
(OUT / "llms.txt").write_text("\n".join(ll))
print(f"built {len(pages)} pages: {len(AREAS)} areas, {len(STRUGGLES)} struggles, {len(PRACTICES)} practices, {len(THERAPIES)} therapies, {len(GROW)} grow, {len(ALL_FINDINGS)} findings")
