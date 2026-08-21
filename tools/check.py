#!/usr/bin/env python3
"""Static checks for the concept pages.

Catches the mistakes that are easy to make by hand and tedious to spot: pages
missing the scaffolding app.js populates, broken internal links, stray
non-typographic characters from copy-paste, and pages that are thin compared
with the rest of the set.

    python3 tools/check.py            # every page
    python3 tools/check.py waf.html   # just these
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Characters we deliberately use. Anything else non-ASCII is almost always an
# accidental paste (a stray CJK glyph, a smart quote from a word processor).
ALLOWED_NON_ASCII = set("·×–—…←→↔↗⚠°±≈≠≪≫−┆₹🔴🔵🟢🟣")

# Pages below this read as an overview rather than the depth an interview wants.
# Advisory only: it reports, it does not fail the run.
THIN_WORDS = 1500

# Scaffolding every concept page needs so app.js can drive it.
CONCEPT_REQUIRED = [
    "<nav></nav>",
    "data-eyebrow",
    "data-prevnext",
    'src="assets/app.js"',
    'href="assets/style.css"',
    'id="bPlay"',
    'id="bNext"',
    'id="bPrev"',
    'id="bReset"',
    'id="dots"',
    'id="stepTitle"',
    'id="stepBody"',
    "new Stepper",
]

EXTRA_PAGES = {"index.html", "market.html", "interview-prep.html", "resources.html"}

LINK_RE = re.compile(r'href="([^"]+)"')
TAG_RE = re.compile(r"<[^>]*>")
SCRIPT_STYLE_RE = re.compile(r"<(script|style)\b.*?</\1>", re.S | re.I)


def concepts_from_appjs():
    """Read the site map so the checker and the site cannot disagree."""
    src = (ROOT / "assets" / "app.js").read_text()
    block = re.search(r"const CONCEPTS = \[(.*?)\n\];", src, re.S)
    if not block:
        return []
    return re.findall(r"f:\s*'([^']+)'", block.group(1))


def prose_words(html):
    """Visible words only: drop script/style, then tags."""
    body = SCRIPT_STYLE_RE.sub(" ", html)
    return len(TAG_RE.sub(" ", body).split())


def check(path, site_map):
    html = path.read_text()
    name = path.name
    problems = []

    is_concept = name in site_map

    if is_concept:
        for token in CONCEPT_REQUIRED:
            if token not in html:
                problems.append(f"missing scaffolding: {token}")

    # Internal links must resolve. Skip hrefs built at runtime from data —
    # several pages render their link lists from a JS array.
    for href in LINK_RE.findall(html):
        if href.startswith(("http://", "https://", "mailto:", "#")):
            continue
        if "${" in href or "'+" in href or '"+' in href:
            continue
        target = href.split("#")[0].split("?")[0]
        if target and not (ROOT / target).exists():
            problems.append(f"broken link: {href}")

    # Stray characters.
    stray = {c for c in html if ord(c) > 127} - ALLOWED_NON_ASCII
    if stray:
        problems.append("stray non-ASCII: " + " ".join(sorted(stray)))

    # Duplicate element ids break the Stepper wiring in confusing ways.
    ids = re.findall(r'\sid="([^"]+)"', html)
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        problems.append("duplicate id: " + ", ".join(sorted(dupes)))

    words = prose_words(html)
    thin = is_concept and words < THIN_WORDS

    return words, problems, thin


def main():
    site_map = concepts_from_appjs()
    if not site_map:
        print("could not read CONCEPTS from assets/app.js")
        return 1

    wanted = sys.argv[1:]
    pages = [ROOT / w for w in wanted] if wanted else sorted(ROOT.glob("*.html"))

    missing_files = [p.name for p in pages if not p.exists()]
    if missing_files:
        print("no such file: " + ", ".join(missing_files))
        return 1

    # Pages the site map references but which do not exist yet.
    absent = [f for f in site_map if not (ROOT / f).exists()]

    failed = 0
    thin_pages = []
    print(f"{'page':30} {'words':>6}  notes")
    print("-" * 72)
    for path in pages:
        words, problems, thin = check(path, site_map)
        tag = "" if path.name in site_map else "  (extra)"
        print(f"{path.name:30} {words:>6}{tag}")
        for p in problems:
            print(f"{'':30} {'':>6}    ! {p}")
            failed += 1
        if thin:
            thin_pages.append((path.name, words))

    if absent:
        print()
        print("in the site map but not yet written:")
        for f in absent:
            print(f"  - {f}")

    if thin_pages:
        print()
        print(f"thin relative to the rest of the set (under {THIN_WORDS} words of prose):")
        for name, words in sorted(thin_pages, key=lambda x: x[1]):
            print(f"  {words:>5}  {name}")

    print()
    if failed:
        print(f"{failed} problem(s) found.")
        return 1
    print("No problems found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
