"""Checks the built pages. Reads only. Fails on broken things, and only mentions matters of taste.
Run: python3 src/seansolves/check.py"""
import collections, html, pathlib, re, sys

OUT = pathlib.Path(__file__).parent.parent.parent / "sites/seansolves.com"
broken, notes, titles, seen = [], [], {}, collections.defaultdict(set)
TASTE = {"staged contrast": r"\b(isn’t|aren’t|wasn’t|not) [^.?!]{3,60}\. (It|They|That)(’s|’re| is| are| was) ", "worn word": r"\b(honest\w*|seamless\w*|leverage\w*|empower\w*|transform\w*|solutions|simply|truly)\b"}

for f in sorted(OUT.rglob("index.html")):
    name = str(f.relative_to(OUT).parent)
    if name.startswith("demos") or name == "edit" or name.startswith("go/"): continue
    page = f.read_text()
    if len(re.findall(r"<h1[ >]", page)) != 1: broken.append(f"{name}: needs exactly one h1")
    for need in ("rel=\"canonical\"", "name=\"description\"", "og:image"):
        if need not in page: broken.append(f"{name}: missing {need}")
    share = re.search(r'og:image" content="https://seansolves\.com/([^"]+)', page)
    if share and not (OUT / share[1]).is_file(): broken.append(f"{name}: no sharing picture, run og.js")
    title = re.search(r"<title>(.*?)</title>", page)[1]
    if title in titles: broken.append(f"{name}: same title as {titles[title]}")
    titles[title] = name
    for tag in re.findall(r"<img[^>]*>", page):
        if "alt=" not in tag: broken.append(f"{name}: picture without alt text")
    for link in re.findall(r'(?:href|src)="(/[^"]*)"', page):
        path, _, anchor = html.unescape(link).partition("#")
        path = path.split("?")[0]
        to = OUT / path.lstrip("/") / ("index.html" if path.endswith("/") else "")
        if not to.is_file(): broken.append(f"{name}: nothing at {link}")
        elif anchor and not anchor.startswith("tour-") and f'id="{anchor}"' not in to.read_text(): broken.append(f"{name}: no {link}")
    text = html.unescape(re.sub(r"<[^>]+>", "|", re.sub(r"<script.*?</script>", "", re.search(r"<main.*?</main>", page, re.S)[0], flags=re.S)))
    for bit in text.split("|"):
        if len(bit.split()) > 7: seen[bit.strip()].add(name)
        for kind, pattern in TASTE.items():
            for m in re.finditer(pattern, bit): notes.append(f"{kind} in {name}: ...{bit[max(0, m.start() - 30):m.end() + 30].strip()}...")

notes += [f"on {len(p)} pages: {t[:90]}" for t, p in seen.items() if len(p) > 2]
print("Worth a look:", *notes or ["nothing"], sep="\n  ")
print("Broken:", *broken or ["nothing"], sep="\n  ")
sys.exit(bool(broken))
