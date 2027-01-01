#!/usr/bin/env python3
"""find-dates.py: list every hand-written date on the site, so a date change misses nothing.

Dates inside <!--COHORT:...--> markers are skipped: scripts/cohorts.mjs fills those
from cohorts.json. Everything this prints has to be changed by hand (see DATES.md).

    python3 scripts/find-dates.py              # every hand-written date, by file
    python3 scripts/find-dates.py "Feb 19"     # only lines mentioning one date (any spelling: Feb 19, February 19)
    python3 scripts/find-dates.py --summary    # counts per file
"""
import os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MON = r"(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?"
DATE = re.compile(MON + r"\s+\d{1,2}(?:\s*[-–]\s*\d{1,2})?\b|\b20\d\d-\d\d-\d\d\b")
SKIP_DIRS = {".git", "node_modules", "images", "pdfs", "certificate", ".vercel"}
EXTS = (".html", ".txt", ".js", ".json", ".mjs", ".md")
SKIP_FILES = {"DATES.md", "find-dates.py", "sitemap.xml", "q4_content_plan.json", "q4_schedule.json"}

args = [a for a in sys.argv[1:] if not a.startswith("--")]
summary = "--summary" in sys.argv
want = None
if args:
    m = re.match(r"([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})", args[0])
    want = re.compile(rf"\b{m.group(1)}[a-z]*\.?\s+{m.group(2)}\b", re.I) if m else re.compile(re.escape(args[0]), re.I)

def auto(line, pos):
    pre = line[:pos]
    return pre.rfind("<!--COHORT:") > pre.rfind("<!--/-->")

hits = {}
for root, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    for f in files:
        if not f.endswith(EXTS) or f in SKIP_FILES or f.endswith("_results.json"):
            continue
        path = os.path.relpath(os.path.join(root, f), ROOT)
        for n, line in enumerate(open(os.path.join(root, f), errors="ignore"), 1):
            for m in DATE.finditer(line):
                if auto(line, m.start()) or (want and not want.search(line)):
                    continue
                s = max(0, m.start() - 70)
                snippet = re.sub(r"<[^>]+>", " ", line[s:m.end() + 70])
                hits.setdefault(path, []).append((n, re.sub(r"\s+", " ", snippet).strip()))
                break

order = sorted(hits, key=lambda p: (p.startswith("blog/"), -len(hits[p])))
for p in order:
    if summary:
        print(f"{len(hits[p]):4}  {p}")
        continue
    print(f"\n== {p} ({len(hits[p])})")
    for n, snip in hits[p]:
        print(f"  {n:5}: {snip[:170]}")
print(f"\n{sum(len(v) for v in hits.values())} lines in {len(hits)} files. Also check the off-site list in DATES.md.")
