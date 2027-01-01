"""Checks the built pages. Reads only. Fails on broken things, and only mentions matters of taste.
Run: python3 src/seansolves/check.py"""
import collections, html, json, pathlib, re, sys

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

# What products.json allows: the same status everywhere, no price until it's approved, one menu for every page.
main = lambda path: re.search(r"<main.*?</main>", (OUT / path.lstrip("/") / "index.html").read_text(), re.S)[0]
STATUS = r'class="status \w+">([^<]+)<'
shelf = main("/tools/")
for p in json.loads((pathlib.Path(__file__).parent / "products.json").read_text())["products"]:
    page = main(p["url"])
    said = set(re.findall(STATUS, page))
    if said != {p["status"]}: broken.append(f"{p['name']}: its page says {said or 'nothing'}, products.json says {p['status']}")
    row = re.search(r'<h3><a href="' + p["url"] + r'">.*?</li>', shelf, re.S)
    if not row or p["status"] not in row[0]: broken.append(f"{p['name']}: the tools page has a different status")
    ok = set(p.get("approved_prices", []))
    for x in p.get("plans", []):
        cut = round(x["year"] * (1 - p["founding_discount"])); ok |= {f"${n:,}" for n in (x["year"], x["setup"], cut)}
        for want in (f'data-up-to="{x["up_to"]}" data-year="{x["year"]}" data-setup="{x["setup"]}"', f'<b>${x["year"]:,}</b>', f'${x["setup"]:,}</td>', f'<b>${cut:,}</b>'):
            if want not in page: broken.append(f"{p['name']}: {x['name']} doesn't match products.json ({want})")
    if "plans" in p and f"From ${p['plans'][0]['year']:,} a year" not in main("/"): broken.append(f"the home page's {p['name']} price doesn't match products.json")
    for price in set(re.findall(r"\$[\d,]*\d", page)) - ok: broken.append(f"{p['name']}: {price} isn't an approved price")
    for k in ("demo", "inquiry", "assessment"):
        if k in p and html.escape(p[k]) not in page: broken.append(f"{p['name']}: no link to its {k}")
tops = collections.Counter(re.search(r'<header class="top">.*?</header>', f.read_text(), re.S)[0] for f in OUT.rglob("index.html") if not {"demos", "edit", "go"} & set(f.relative_to(OUT).parts))
if len(tops) != 1: broken.append(f"the menu differs between pages ({len(tops)} versions)")

notes += [f"on {len(p)} pages: {t[:90]}" for t, p in seen.items() if len(p) > 2]
print("Worth a look:", *notes or ["nothing"], sep="\n  ")
print("Broken:", *broken or ["nothing"], sep="\n  ")
sys.exit(bool(broken))
