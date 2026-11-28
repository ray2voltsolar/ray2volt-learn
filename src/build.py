#!/usr/bin/env python3
"""Build the single-file site.

    python3 src/build.py            -> writes ../index.html
    python3 src/build.py OUT.html   -> writes OUT.html (for previews)
    python3 src/build.py OUT.html --only=s2   -> preview with only Section 2's lessons, css and js

Everything (fonts, CSS, JS, icons, lessons) is inlined so the page works offline.
"""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
read = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8-sig").read()
files = lambda pat: sorted(glob.glob(os.path.join(HERE, pat)))

def lesson_key(path):
    s, t = re.match(r"s(\d+)-t(\d+)\.html$", os.path.basename(path)).groups()
    return int(s), int(t)

args = [a for a in sys.argv[1:] if not a.startswith("--only=")]
only = next((a[7:] for a in sys.argv[1:] if a.startswith("--only=")), None)  # e.g. --only=s2 (preview one section)
def keep(path):
    m = re.match(r"\d+-(s\d+)\.", os.path.basename(path)) or re.match(r"(s\d+)-t", os.path.basename(path))
    return not only or not m or m.group(1) == only

css = "\n".join(open(f, encoding="utf-8-sig").read() for f in files("css/*.css") if keep(f))
js = "\n".join(open(f, encoding="utf-8-sig").read() for f in files("js/*.js") if keep(f))
lessons = "\n".join(
    '<template id="lesson-s%d-t%d">%s</template>' % (*lesson_key(f), open(f, encoding="utf-8-sig").read().strip())
    for f in sorted(filter(keep, files("lessons/s*-t*.html")), key=lesson_key)
)
assert "</script" not in js.lower(), "a JS file contains </script"
assert "</style" not in css.lower(), "a CSS file contains </style"
for f in filter(keep, files("lessons/s*-t*.html")):
    assert "</template" not in open(f, encoding="utf-8-sig").read().lower(), "%s contains </template" % f
page = read("page.html")
parts = {"FONTS": read("fonts.css"), "CSS": css, "SPRITE": read("sprite.svg"), "LESSONS": lessons, "JS": js}
for key in parts:
    assert page.count("<!--%s-->" % key) == 1, key
page = re.sub(r"<!--(FONTS|CSS|SPRITE|LESSONS|JS)-->", lambda m: parts[m.group(1)], page)
out = args[0] if args else os.path.join(HERE, "..", "index.html")
open(out, "w", encoding="utf-8").write(page)
print("built %s  %.0f KB  %d lessons" % (os.path.relpath(out), len(page.encode()) / 1024, len(list(filter(keep, files("lessons/s*-t*.html"))))))
