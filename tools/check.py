#!/usr/bin/env python3
"""Validate content JSON against AUTHORING.md. Usage: python3 tools/check.py [kind ...]"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "data"

STRUGGLES = "anxiety-and-worry panic low-mood burnout shame-and-self-criticism loneliness grief trauma sleep anger social-anxiety procrastination relationships-and-attachment rumination attention-and-focus obsessions-and-compulsions health-anxiety habits-and-cravings perfectionism envy-and-comparison".split()
PRACTICES = "slow-breathing grounding-54321 muscle-relaxation body-scan breathing-space self-compassion-break loving-kindness compassionate-letter leaves-on-a-stream urge-surfing name-the-feeling thought-record worry-time problem-solving activity-plan fear-ladder opposite-action values-compass if-then-plans three-good-things expressive-writing best-possible-self sleep-window mood-check-in reaching-out".split()
THERAPIES = "cbt behavioral-activation exposure-therapy act dbt compassion-focused-therapy mindfulness-based-cognitive-therapy emdr trauma-focused-cbt psychodynamic-therapy interpersonal-therapy schema-therapy emotionally-focused-therapy motivational-interviewing cbt-for-insomnia family-and-systemic-therapy person-centered-therapy".split()
GROW = "values-and-meaning self-compassion habits attention-and-flow courage secure-relationships emotional-skill body-basics goals-and-motivation gratitude-and-savoring learning-how-to-learn creativity strengths perspective-and-wisdom".split()
AREAS = [str(c) for c in range(2100, 4300, 100)]
FILMS = "act-first attachment-heal burnout emotion-regulation envy fool future how-the-mind-processes-information memory mind-making-up-stories not-alone old-friend present intelligence".split()
PARTS = "language inner-voice thinking imagination self-story values control temperament attachment other-minds belonging attention perception memory learning alarm drive soothing emotions energy sleep body-sense".split()
SLUGS = {"parts": PARTS, "struggles": STRUGGLES, "practices": PRACTICES, "therapies": THERAPIES, "grow": GROW, "areas": AREAS}
STATUS = {"robust", "mixed", "contested"}
BANNED = ["journey", "toolkit", "powerful", "delve", "navigate", "unlock", "embrace", "tapestry", "landscape", "crucial", "transformative"]

errs = []


def err(f, m):
    errs.append(f"{f}: {m}")


def strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, list):
        for v in x:
            yield from strings(v)
    elif isinstance(x, dict):
        for k, v in x.items():
            if k != "sources" and k != "source" and k != "reading":
                yield from strings(v)


def need(f, d, key, typ, lo=None, hi=None):
    v = d.get(key)
    if not isinstance(v, typ) or (isinstance(v, (str, list)) and not v):
        err(f, f"missing or empty `{key}`")
        return None
    if isinstance(v, list) and lo is not None and not (lo <= len(v) <= (hi or 99)):
        err(f, f"`{key}` has {len(v)} items, want {lo}-{hi}")
    return v


def refs(f, d, key, kind, required=False):
    v = d.get(key, [])
    if required and not v:
        err(f, f"`{key}` is empty")
    if not isinstance(v, list):
        err(f, f"`{key}` must be a list"); return
    for s in v:
        if s not in SLUGS[kind]:
            err(f, f"`{key}`: unknown {kind} slug `{s}`")


def film(f, d):
    v = d.get("film")
    if v is not None and v not in FILMS:
        err(f, f"unknown film `{v}`")


def prac(f, item, where):
    p = item.get("practice")
    if p is not None and p not in PRACTICES:
        err(f, f"{where}: unknown practice `{p}`")


def findings(f, lst, where):
    for i, x in enumerate(lst or []):
        for k in ("claim", "detail", "source"):
            if not isinstance(x.get(k), str) or not x.get(k):
                err(f, f"{where}[{i}] missing `{k}`")
        if x.get("status") not in STATUS:
            err(f, f"{where}[{i}] bad status `{x.get('status')}`")


def check_widget(f, w):
    if not isinstance(w, dict):
        err(f, "missing widget"); return
    t = w.get("type")
    if t == "breath":
        for k in ("inhale", "exhale", "minutes"):
            if not isinstance(w.get(k), (int, float)): err(f, f"breath widget needs `{k}`")
    elif t == "guided":
        st = w.get("steps") or []
        if not 6 <= len(st) <= 16: err(f, f"guided widget has {len(st)} steps")
        for s in st:
            if not isinstance(s.get("text"), str): err(f, "guided step without text")
            if "seconds" in s and not isinstance(s["seconds"], (int, float)): err(f, "guided seconds must be a number")
    elif t == "worksheet":
        fs = w.get("fields") or []
        if not 2 <= len(fs) <= 8: err(f, f"worksheet has {len(fs)} fields")
        ids = set()
        for x in fs:
            if not x.get("id") or not x.get("label"): err(f, "worksheet field needs id and label")
            if x.get("id") in ids: err(f, f"duplicate field id {x.get('id')}")
            ids.add(x.get("id"))
            if x.get("type") not in ("text", "textarea", "scale", "choice"): err(f, f"bad field type {x.get('type')}")
            if x.get("type") == "scale" and not (isinstance(x.get("min"), int) and isinstance(x.get("max"), int)): err(f, "scale needs min and max")
            if x.get("type") == "choice" and not x.get("options"): err(f, "choice needs options")
    elif t == "writing":
        if not isinstance(w.get("minutes"), (int, float)) or not w.get("prompt"): err(f, "writing needs minutes and prompt")
    elif t == "values":
        if not 6 <= len(w.get("domains") or []) <= 12: err(f, "values needs 6-12 domains")
    elif t == "feelings":
        fam = w.get("families") or []
        if not 5 <= len(fam) <= 9: err(f, "feelings needs 5-9 families")
        for x in fam:
            if not x.get("name") or not 4 <= len(x.get("words") or []) <= 10: err(f, "feelings family needs name and 4-10 words")
    elif t in ("ladder", "sleep", "mood"):
        pass
    else:
        err(f, f"unknown widget type `{t}`")


def check(kind):
    seen = set()
    for p in sorted((D / kind).glob("*.json")):
        f = f"{kind}/{p.name}"
        try:
            d = json.loads(p.read_text())
        except Exception as e:
            err(f, f"invalid JSON: {e}"); continue
        key = "code" if kind == "areas" else "slug"
        if d.get(key) != p.stem or p.stem not in SLUGS[kind]:
            err(f, f"`{key}` must equal file name and be a known slug")
        seen.add(p.stem)
        for s in strings(d):
            if "—" in s: err(f, f"em dash in: {s[:60]}")
            if re.search(r"<[a-z/]|\*\*|\]\(", s): err(f, f"markup in: {s[:60]}")
            low = s.lower()
            for b in BANNED:
                if re.search(r"\b" + b, low): err(f, f"banned word `{b}` in: {s[:70]}")
        if kind == "parts":
            need(f, d, "how", list, 3, 4)
            for i, x in enumerate(need(f, d, "ideas", list, 5, 7) or []):
                if not x.get("name") or not x.get("text"): err(f, f"ideas[{i}] needs name and text")
            findings(f, need(f, d, "findings", list, 4, 6), "findings")
            need(f, d, "brain", list, 1, 2); need(f, d, "life", list, 1, 2)
            for i, x in enumerate(need(f, d, "myths", list, 2, 4) or []):
                if not x.get("myth") or not x.get("truth"): err(f, f"myths[{i}] needs myth and truth")
            need(f, d, "notice", list, 4, 6); need(f, d, "with_others", list, 1, 1); need(f, d, "reading", list, 2, 4)
        elif kind == "areas":
            for k in ("name", "short", "line"): need(f, d, k, str)
            need(f, d, "summary", list, 2, 3); need(f, d, "questions", list, 4, 6)
            for i, x in enumerate(need(f, d, "ideas", list, 7, 10) or []):
                if not x.get("name") or not x.get("text"): err(f, f"ideas[{i}] needs name and text")
            findings(f, need(f, d, "findings", list, 6, 8), "findings")
            for i, x in enumerate(need(f, d, "people", list, 5, 8) or []):
                if not x.get("name") or not x.get("for"): err(f, f"people[{i}] needs name and for")
            need(f, d, "methods", list, 4, 7)
            for i, x in enumerate(need(f, d, "use", list, 2, 4) or []):
                if not x.get("title") or not x.get("text"): err(f, f"use[{i}] needs title and text")
            rel = d.get("related") or {}
            for k in ("struggles", "practices", "therapies", "grow"): refs(f, rel, k, k)
            need(f, d, "reading", list, 3, 5)
        elif kind == "struggles":
            for k in ("title", "line"): need(f, d, k, str)
            need(f, d, "feels", list, 5, 7); need(f, d, "sense", list, 2, 3)
            loop = need(f, d, "loop", list, 4, 5) or []
            for i, x in enumerate(loop):
                if not x.get("label") or not x.get("text"): err(f, f"loop[{i}] needs label and text")
                prac(f, x, f"loop[{i}]")
            if sum(1 for x in loop if x.get("practice")) < 2: err(f, "loop needs at least two steps with a practice")
            for i, x in enumerate(need(f, d, "helps", list, 4, 6) or []):
                if not x.get("title") or not x.get("text"): err(f, f"helps[{i}] needs title and text")
                prac(f, x, f"helps[{i}]")
            need(f, d, "someone", list, 1, 2); need(f, d, "more_help", list, 1, 2)
            refs(f, d, "therapies", "therapies", True); refs(f, d, "grow", "grow"); refs(f, d, "areas", "areas", True)
            film(f, d); need(f, d, "sources", list, 3, 6)
        elif kind == "practices":
            for k in ("title", "line", "evidence"): need(f, d, k, str)
            if d.get("kind") not in ("body", "attention", "thinking", "doing", "writing", "connection"): err(f, "bad kind")
            if not isinstance(d.get("minutes"), (int, float)): err(f, "minutes must be a number")
            need(f, d, "why", list, 2, 2); need(f, d, "steps", list, 3, 6); need(f, d, "tips", list, 2, 4)
            refs(f, d, "struggles", "struggles", True); refs(f, d, "therapies", "therapies")
            need(f, d, "sources", list, 2, 4); check_widget(f, d.get("widget"))
        elif kind == "therapies":
            for k in ("name", "line", "length", "origins"): need(f, d, k, str)
            need(f, d, "idea", list, 2, 3); need(f, d, "room", list, 4, 6); need(f, d, "for", list, 3, 7)
            need(f, d, "evidence", list, 1, 2)
            refs(f, d, "struggles", "struggles", True); refs(f, d, "practices", "practices"); refs(f, d, "areas", "areas", True)
            need(f, d, "sources", list, 3, 5)
        elif kind == "grow":
            for k in ("title", "line"): need(f, d, k, str)
            need(f, d, "what", list, 2, 2)
            findings(f, need(f, d, "science", list, 3, 5), "science")
            for i, x in enumerate(need(f, d, "do", list, 4, 6) or []):
                if not x.get("title") or not x.get("text"): err(f, f"do[{i}] needs title and text")
                prac(f, x, f"do[{i}]")
            need(f, d, "watch_out", list, 2, 3)
            refs(f, d, "struggles", "struggles"); refs(f, d, "areas", "areas", True); film(f, d)
            need(f, d, "sources", list, 3, 6)
    missing = [s for s in SLUGS[kind] if s not in seen]
    return missing


if __name__ == "__main__":
    kinds = sys.argv[1:] or list(SLUGS)
    for k in kinds:
        n0 = len(errs)
        missing = check(k)
        if missing: print(f"{k}: not yet written: {', '.join(missing)}")
        if len(errs) == n0 and not missing: print(f"{k}: OK")
    for e in errs: print("ERR", e)
    sys.exit(1 if errs else 0)
