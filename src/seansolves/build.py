"""Builds seansolves.com. Edit the words here and in content.py, then run: python3 src/seansolves/build.py"""
import collections, html, json, pathlib, re
import openpyxl
from PIL import Image
from content import DATA, GROUPS, RESOURCES, STATUS, TOOLS

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / "sites/seansolves.com"
SITE, MAIL = "https://seansolves.com", "hello@seansolves.com"
BY = {t["slug"]: t for t in TOOLS}
pages = []

for png in (OUT / "img").glob("*.png"):  # new screenshots from shots.js
    Image.open(png).convert("RGB").save(png.with_suffix(".webp"), quality=80, method=6); png.unlink()

# Two lines that become one: the mark, and the idea.
MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 6c9 0 9 10 16 10M4 26c9 0 9-10 16-10h9" fill="none" stroke="#BB603A" stroke-width="4" stroke-linecap="round"/></svg>'

def join(parts, result):
    """Several separate things becoming one. Only for a real before and after."""
    n = len(parts)
    lines = "".join(f'<path d="M0 {i + .5}C45 {i + .5} 45 {n / 2} 72 {n / 2}H100"/>' for i in range(n))
    return f'<div class="join" style="--n:{n}"><ul>{"".join(f"<li>{p}</li>" for p in parts)}</ul><svg viewBox="0 0 100 {n}" preserveAspectRatio="none" aria-hidden="true">{lines}</svg><div>{result}</div></div>'

def img(name, alt, eager=False):
    w, h = Image.open(OUT / f"img/{name}.webp").size
    return f'<img src="/img/{name}.webp" width="{w}" height="{h}" alt="{html.escape(alt)}"{" fetchpriority=high" if eager else " loading=lazy"}>'

def shot(name, alt, cap="", eager=False, phone=False):
    """A picture that opens larger. The caption says what to notice."""
    return f'<figure><a class="shot{" phone" if phone else ""}" href="/img/{name}.webp">{img(name, alt, eager)}</a>{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure>'

def hero_shot(t, eager=True):
    h = t["hero"]
    if len(h) == 2: return shot(*h, t["cap"] + " Sample data.", eager)
    return f'<figure><div class="pair"><a class="shot" href="/img/{h[0]}.webp">{img(h[0], h[1], eager)}</a><a class="shot phone" href="/img/{h[2]}.webp">{img(h[2], h[3], eager)}</a></div><figcaption>{t["cap"]} Sample data.</figcaption></figure>'

def photo(name, alt, cap=""):
    """Sean's photos. Save one as img/<name>.webp and it appears; until then nothing shows."""
    return shot(name, alt, cap) if (OUT / f"img/{name}.webp").exists() else ""

def status(t): return f'<span class="status {t["status"]}">{STATUS[t["status"]][0]}</span>'
def tour(t): return "/demos/" + {"team-skills": "team-skills/assessment/demo/", "groundtruth": "groundtruth/", "pbis": "pbis/pbis-00b1.html"}.get(t["demo"], t["demo"] + "/index.html") + "#tour-1"
def demo(t): return "/demos/" + {"team-skills": "team-skills/assessment/demo/", "groundtruth": "groundtruth/"}.get(t["demo"], t["demo"] + "/index.html")
def ask(t): return f'/contact/?about={t["slug"]}&amp;for={STATUS[t["status"]][3]}'
def faq(items): return '<div class="faq">' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in items) + "</div>"
def steps(items, across=False): return f'<ol class="steps{" across" if across else ""}">' + "".join(f"<li><b>{a}</b>{b}</li>" for a, b in items) + "</ol>"
def helps(items): return '<dl class="helps">' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in items) + "</dl>"
def bullets(items): return "<ul>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>"
def slug(s): return s.lower().replace(" ", "-")

NAV = [("services", "Services"), ("work", "Work"), ("resources", "Resources"), ("about", "About")]

def header(path):
    here = path.split("/")[0]
    groups = "".join(f"<div><p>{g}</p>" + "".join(f'<a href="/tools/{t["slug"]}/">{t["name"]}<span>{t["short"]}</span></a>' for t in TOOLS if t["group"] == i) + "</div>" for i, g in enumerate(GROUPS))
    now = lambda p: ' aria-current="true"' if p == here else ""
    return f'''<header class="top"><div class="wrap">
  <a class="brand" href="/">{MARK}Sean Solves</a>
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main"><details><summary{now("tools")}>Tools<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></summary><div class="menu"><div class="wrap">{groups}<div><a class="more" href="/tools/" style="text-decoration:underline">Compare all the tools</a></div></div></div></details>
  {"".join(f'<a href="/{p}/"{now(p)}>{n}</a>' for p, n in NAV)}</nav>
  <a class="btn" href="/contact/">Let's talk</a>
</div></header>'''

def footer(path):
    joke = "<p>And yes, I know a name like Sean Solves is a lot of pressure.</p>" if path in ("", "about/", "contact/") else ""
    return f'''<footer><div class="wrap"><div class="cols">
  <div><a class="brand" href="/">{MARK}Sean Solves</a><p>Software and consulting for schools and nonprofits.</p>{joke}</div>
  <div><h2>Explore</h2><ul class="plain"><li><a href="/tools/">All tools</a></li><li><a href="/work/">Work</a></li><li><a href="/resources/">Free resources</a></li><li><a href="/lab/">The Lab</a></li></ul></div>
  <div><h2>Work together</h2><ul class="plain"><li><a href="/services/">Services</a></li><li><a href="/privacy/">Data and privacy</a></li><li><a href="/about/">About Sean</a></li></ul></div>
  <div><h2>Contact</h2><ul class="plain"><li><a href="/contact/">Talk with Sean</a></li><li><a href="mailto:{MAIL}">{MAIL}</a></li></ul></div>
</div><p class="small gap">Sean Solves is an independent business. It isn't affiliated with or endorsed by any school, employer or agency, including the Wisconsin Department of Public Instruction. ACT is a registered trademark of ACT, Inc., which isn't affiliated with this site.</p></div></footer>'''

def closing(title, words, href="/contact/", button="Talk with Sean", dark=False):
    """The next step for this page. Only the home page gets the dark band."""
    return f'<section class="band {"dark" if dark else "next"}"><div class="wrap split"><h2>{title}</h2><div><p class="lead">{words}</p><p><a class="btn" href="{href}">{button}</a></p></div></div></section>'

SCRIPT = '''const top_ = document.querySelector('.top'), tools = document.querySelector('.top details'), menu = document.querySelector('.menu-button');
const openMenu = on => { top_.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => openMenu(!top_.classList.contains('open')));
document.addEventListener('click', e => { if (!e.target.closest('.top')) { tools.open = false; openMenu(false); } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (tools.open) { tools.open = false; tools.querySelector('summary').focus(); } else if (top_.classList.contains('open')) { openMenu(false); menu.focus(); } });
document.addEventListener('click', e => { const a = e.target.closest('a.shot'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  const d = document.createElement('dialog'), i = a.querySelector('img').cloneNode(); i.removeAttribute('loading'); d.setAttribute('aria-label', 'Larger picture'); d.innerHTML = '<form method="dialog"><button class="btn">Close</button></form>'; d.append(i); document.body.append(d);
  d.addEventListener('click', x => { if (x.target === d) d.close(); }); d.addEventListener('close', () => { d.remove(); a.focus(); }); d.showModal(); });'''

def page(path, title, desc, body, ld=None, image="home", script=""):
    url = f"{SITE}/{path}"
    data = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld or [])
    f = OUT / path / "index.html"
    f.parent.mkdir(parents=True, exist_ok=True)
    title, desc = quotes(title), quotes(desc)
    body = re.sub(r'<script.*?</script>|<[^>]+>|[^<]+', lambda m: m[0] if m[0][0] == '<' else quotes(m[0]), body, flags=re.S)
    body = re.sub(r'<div class="scroll".*?</table>', stack, body, flags=re.S)
    f.write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Sean Solves"><meta property="og:url" content="{url}">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{SITE}/og/{image}.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script>document.documentElement.classList.add('js')</script>
{data}
</head>
<body>
<a class="skip" href="#main">Skip to the main content</a>
{header(path)}
<main id="main">
{body}
</main>
{footer(path)}
<script>
{SCRIPT}
{script}
</script>
</body>
</html>
''')
    pages.append(url)

def quotes(t):
    """Proper curly quotes and apostrophes."""
    t = t.replace("&#x27;", "'").replace("&quot;", '"')
    return re.sub(r"(^|[\s(])'", "\\1‘", re.sub(r'(^|[\s(])"', "\\1“", t)).replace('"', "”").replace("'", "’")

def stack(m):
    """Lets a table turn into short blocks on a phone, each cell labeled with its column."""
    heads = re.findall(r"<th>(.*?)</th>", m[0])
    row = lambda r: "<tr>" + "".join(f'<td data-h="{html.escape(h)}">{c}</td>' for h, c in zip(heads, re.findall(r"<td>(.*?)</td>", r[1], re.S))) + "</tr>"
    return re.sub(r"<tr>((?:<td>.*?</td>)+)</tr>", row, m[0], flags=re.S).replace('class="scroll"', 'class="scroll stack"')

def top(title, lead, more=""): return f'<section class="page"><div class="wrap"><h1>{title}</h1><p class="lead">{lead}</p>{more}</div></section>'

PERSON = {"@context": "https://schema.org", "@type": "Person", "name": "Sean O'Reilly", "url": f"{SITE}/about/", "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Marquette University"}, {"@type": "CollegeOrUniversity", "name": "The Fletcher School at Tufts University"}]}
ORG = {"@context": "https://schema.org", "@type": "ProfessionalService", "name": "Sean Solves", "url": SITE, "email": MAIL, "slogan": "Less busywork. More mission.", "description": "School software and nonprofit technology consulting.", "areaServed": "US", "founder": {"@type": "Person", "name": "Sean O'Reilly"}, "image": f"{SITE}/og/home.png"}

# ---- Home
cr, at, gt, an = BY["choiceready"], BY["attendance"], BY["groundtruth"], BY["analytics"]
CR_JOIN = join(["Emailed attachments", "Paper copies", "Photos sent by text", "Reviewers' notes", "Someone's reminder list"], f'<p>{status(cr)}</p><h3>One record in ChoiceReady</h3><p>It holds the documents, both reviews and the messages to the family. It\'s for Wisconsin private schools in the Choice programs.</p><p><a class="more" href="{tour(cr)}">Follow one application through the tour</a><br><a class="more" href="/tools/choiceready/">Read about ChoiceReady</a></p>')

page("", "Sean Solves | School software and nonprofit technology consulting", "Sean O'Reilly is a school leader who builds software for schools and nonprofits: admissions, attendance, compliance and program evaluation.", f'''
<section class="home"><div class="wrap hero"><div><h1>Less busywork.<br>More mission.</h1>
<p class="lead">I'm Sean O'Reilly, a school leader, and I build software for schools and nonprofits. My work has covered admissions, student data and compliance. The tools here are for the jobs that take staff away from students, families and the people they serve.</p>
<p><a class="btn" href="/contact/">Talk with Sean</a><a class="btn line" href="/tools/">Explore the tools</a></p></div>{hero_shot(cr)}</div></section>

<section class="band sage"><div class="wrap split"><h2>Jobs I can help with</h2><ul class="plain answers">
<li><b>Application documents come in from everywhere</b><a href="/tools/choiceready/">Review Choice documents in one place</a></li>
<li><b>One person remembers all the deadlines</b><a href="/tools/compliance-tracker/">Track compliance deadlines</a></li>
<li><b>Nobody is sure who called home</b><a href="/tools/attendance/">Coordinate attendance follow-up</a></li>
<li><b>A funder asks what difference the program made</b><a href="/tools/groundtruth/">Evaluate a program</a></li>
<li><b>Someone rebuilds the same report every month</b><a href="/tools/analytics/">Connect your school's data in one place</a></li></ul></div></section>

<section class="band"><div class="wrap"><h2>One application, five sources of paperwork</h2><div style="margin-top:2rem">{CR_JOIN}</div></div></section>

<section class="band sage"><div class="wrap"><div class="wide"><div><p>{status(an)}</p><h2>Connect your school's data in one place</h2><p>School Analytics reads from the systems a school already has, so one question can cross admissions, grades, attendance, testing, the budget and hiring.</p><p><a class="more" href="{tour(an)}">Take the Analytics tour</a><br><a class="more" href="/tools/analytics/">See what it can bring together</a></p></div>{shot("an-funnel", "An enrollment page listing what stands out above the figures behind it", "The enrollment page, with made-up numbers.")}</div></div></section>

<section class="band"><div class="wrap">
<div class="wide"><div><p>{status(at)}</p><h2>A list of who needs a call</h2><p>Attendance puts the students who have missed the most at the top. Open a name to see which letters went home and what your school does next.</p><p><a class="more" href="{tour(at)}">Take the Attendance tour</a><br><a class="more" href="/tools/attendance/">Read about Attendance</a></p></div>{shot("at-roster", "Students listed by absences, with days late and attendance rate", "Sample data.")}</div>
<div class="split" style="margin-top:4rem;align-items:center"><div><p>{status(gt)}</p><h2>A summary that says what it can't prove</h2><p>Groundtruth helps a nonprofit write a short survey and read the answers. Every summary lists the limits of the evidence.</p><p><a class="more" href="/resources/sample-impact-report/">Read a sample report</a><br><a class="more" href="/tools/groundtruth/">Read about Groundtruth</a></p></div>{shot("gt-limits", "A plain summary above a list of what the survey cannot show", "From a made-up food pantry.")}</div>
<p style="margin-top:3rem"><a class="btn line" href="/tools/">See all eight tools</a></p></div></section>

<section class="band near"><div class="wrap split"><div><h2>Working with me</h2><p>If an existing tool fits, I'll help you set it up. If it doesn't, we can work out whether a simpler process or custom software makes sense.</p><p><a class="more" href="/services/">Services, cost and ownership</a></p></div>
{helps([("Set up a tool", "Your data brought in, your wording, and training for the people who'll use it."), ("Custom software and reporting", "Reports, dashboards, small applications and websites."), ("Consulting", "Advice on a process, your data or something you're about to buy.")])}</div></section>

<section class="band near"><div class="wrap {"story" if photo("sean", "") else ""}">{photo("sean", "Sean O'Reilly")}<div class="narrow"><h2>Where the tools come from</h2><p class="lead">Attendance began with a report. It said who was absent. It didn't say who had called home.</p><p>Most of what I build starts that way, with something a school has to do every week and a system that only does part of it. <a href="/work/">Read how three of the tools came about</a>, or <a href="/about/">more about me</a>.</p></div></div></section>
{closing("Is there a school or nonprofit process you'd like to fix?", "Describe it in a few sentences. If the answer is something you already own, I'll tell you.", button="Tell Sean about it", dark=True)}''', [ORG, PERSON])

# ---- Tools
def tool_row(t):
    return f'<li><div class="thumb">{img(t["thumb"], "")}</div><div><h3><a href="/tools/{t["slug"]}/">{t["name"]}</a></h3><p>{t["does"]}</p><p class="small">{t["who"]}</p><p>{status(t)}</p><p><a href="{tour(t)}">Take the tour<span hidden> of {t["name"]}</span></a> &nbsp; <a href="{demo(t)}">Try the demo<span hidden> of {t["name"]}</span></a></p></div></li>'.replace("<span hidden>", '<span style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">')
page("tools/", "Software for schools and nonprofits | Sean Solves", "Eight practical tools for running a school, supporting students and leading an organization. Try each one with made-up data.",
     top("Tools for schools and nonprofits", "There are eight. Each has a guided tour and an open demo with made-up data, and none of them ask you to sign up.") + '<section class="band"><div class="wrap">' +
     "".join(f'<div class="split" style="margin-bottom:3rem"><h2 id="{slug(g)}">{g}</h2><ul class="plain rows">{"".join(tool_row(t) for t in TOOLS if t["group"] == i)}</ul></div>' for i, g in enumerate(GROUPS)) +
     f'<div class="split"><h2>What the labels mean</h2><dl class="helps">{"".join(f"""<div><dt style="font:inherit"><span class="status {k}">{v[0]}</span></dt><dd>{v[1]}</dd></div>""" for k, v in STATUS.items())}</dl></div></div></section>' +
     closing("Looking for something else?", "I also build reports, dashboards and small applications to order.", "/contact/?about=custom", "Describe what you need"))

for t in TOOLS:
    live = t["demo"] in ("groundtruth", "team-skills")
    phones = f'<div class="phones">{"".join(shot(*p, phone=True) for p in t["phones"])}</div>' if "phones" in t else ""
    pilot = f'''<section class="band sage" id="pilot"><div class="wrap split"><h2>Becoming a pilot partner</h2><div>{helps([("Who it's for", t["pilot"][0]), ("How it begins", t["pilot"][1]), ("What we agree on", "Before real data goes in, we write down the cost, the support you'll get, what I'd ask of your team, and what happens when the pilot ends.")])}<p style="margin-top:1rem"><a class="btn" href="{ask(t)}">{t["cta"]}</a></p></div></div></section>''' if "pilot" in t else ""
    page(f'tools/{t["slug"]}/', f'{t["name"]}: {t["title"]}', t["desc"], f'''
<section><div class="wrap hero"><div><p class="name">{t["name"]}</p><h1>{t["tag"]}</h1><p class="lead">{t["lead"]}</p><p class="small">{t["who"]}<br>{status(t)}</p>
<p><a class="btn" href="{tour(t)}">Take the guided tour</a><a class="btn line" href="{demo(t)}">Explore the demo</a></p><p><a class="more" href="{ask(t)}">{t["cta"]}</a></p></div>{hero_shot(t)}</div>
<div class="wrap"><nav class="jump" aria-label="On this page"><a href="#how">How it works</a><a href="#who">Who it helps</a>{'<a href="#pilot">Pilot</a>' if pilot else ""}<a href="#data">Your data</a><a href="#questions">Questions</a></nav></div></section>
<section class="band"><div class="wrap"><p class="lead" style="max-width:44rem;margin-bottom:3rem">{t["problem"]}</p><div class="story"><div><h2 id="how">How it works</h2>{steps(t["flow"])}{phones}</div><div style="display:grid;gap:2.25rem">{"".join(shot(*f) for f in t["figs"])}</div></div></div></section>
{t.get("extra", "")}
<section class="band{"" if "sage" in t.get("extra", "").split("</section>")[-2:][0] else " near" if "extra" not in t or t["slug"] in ("pbis", "groundtruth") else ""}" id="who"><div class="wrap split"><h2>Who it helps</h2>{helps(t["helps"])}</div></section>
{pilot}
<section class="band{"" if pilot else " near"}"><div class="wrap story"><div id="data"><h2>Your data</h2>{bullets(t["data"])}<p><a href="/privacy/#{t["slug"]}">See all the details, including what needs setup</a></p><p class="small">The demo is separate. {"It runs in your browser with a made-up organization, and what you type stays there." if live else "It's a set of copied screens with a made-up school. It has no database behind it, and it saves nothing."}</p></div><div id="questions"><h2>Questions</h2>{faq(t["faq"])}</div></div></section>
{closing(t["next"], t["next_words"], ask(t), t["cta"])}''',
    [{"@context": "https://schema.org", "@type": "SoftwareApplication", "name": t["name"], "applicationCategory": "BusinessApplication", "operatingSystem": "Web", "description": t["desc"], "url": f'{SITE}/tools/{t["slug"]}/', "image": f'{SITE}/img/{t["hero"][0]}.webp', "creator": {"@type": "Person", "name": "Sean O'Reilly"}}], t["slug"])

# ---- Services
HOW = [("First conversation", "You describe the problem. I ask who does the work now and what they've already tried."), ("Written scope and price", "You see what I'd do, what it costs and who owns the result before any work starts."), ("Prototype or setup", "Your staff try it with made-up data, and we change what doesn't work."), ("Handover and support", "Training, a written guide, and the support we agreed on.")]
page("services/", "School operations and data consulting | Sean Solves", "Ready-to-use tools, custom software and practical consulting for schools and nonprofits. What each one involves, and how to begin.",
 top("What you can hire me for", "Setting up one of my tools, building something for you, or advice. You'll have a price in writing before any work starts.") + f'''
<section class="band" id="tools"><div class="wrap split"><h2>Set up a tool</h2><div><p class="lead">For schools and nonprofits with a problem I've already built for.</p>{helps([("Getting started", "Try the demo, then we talk about your setup and practice with made-up data."), ("Setup", "I connect your data, adjust the settings and wording, and train the people who'll use it."), ("Where tools stand", "Available tools can start soon. Pilot tools need a partner willing to give feedback. Tools in development need more work first.")])}<p style="margin-top:1rem"><a class="btn" href="/tools/">Compare the tools</a></p></div></div></section>
<section class="band sage" id="custom"><div class="wrap"><h2>Custom software and reporting</h2><p class="lead">For work that ends up in a spreadsheet because no product quite fits.</p><div class="story" style="margin-top:2rem"><div><h3>Problems this fits</h3><ul class="plain" style="font:500 1.3rem/1.35 var(--serif)">{"".join(f'<li style="margin:.8rem 0">{q}</li>' for q in ["Admissions is spread across several spreadsheets", "Someone compiles the same report by hand every month", "Staff can't get to information the school already has", "The software doesn't match how the work is done", "Nobody has time to look after the website"])}</ul></div>
<div><h3>What you could get</h3>{helps([("A better process", "Fewer steps, with a clear owner for each one."), ("Reports and dashboards", "Numbers that update themselves and open to the detail behind them."), ("Connections", "Two systems you already pay for, sharing information."), ("A small application", "Built around your process, and tested by the people who'll use it."), ("A website", "Clear and fast, built and hosted for you.")])}<p style="margin-top:1rem"><a class="btn" href="/contact/?about=custom">Describe your problem</a></p></div></div></div></section>
<section class="band" id="consulting"><div class="wrap split"><h2>Consulting</h2><div><p class="lead">For a decision or a process you'd like a second opinion on.</p><p>I can map a slow process, sort out messy data, look over something you're about to buy, or lead a <a href="/tools/team-skills/">team strengths workshop</a>. You'll have a written recommendation at the end, and no obligation to hire me for the rest.</p><p><a class="btn" href="/contact/?about=consulting">Talk through a problem</a></p></div></div></section>
<section class="band sage" id="how"><div class="wrap"><h2>How a project goes</h2>{steps(HOW, True)}</div></section>
<section class="band"><div class="wrap split"><div><h2>Cost, ownership and support</h2></div>{faq([
 ("What does it cost?", "It depends on the size of the problem. After a first conversation, you get a clear price in writing before any work starts."),
 ("Who owns what we build?", "Your data is always yours. For custom work, we agree in writing up front who owns the code."),
 ("Who hosts it and looks after it?", "I can, or I can set it up in your own accounts. We choose what suits your team and write it down."),
 ("What if you're not available?", "You shouldn't depend on one person, including me. Before real data goes in, we write down where everything is hosted, how to get your data out in a format you can open, and who else could keep it running."),
 ("What if we stop working together?", "You get your data, a handover, and confirmation of what's been deleted. The details are in the agreement before we begin."),
 ("Can you work with tools we already have?", "Yes. Connecting two systems you already pay for is often enough.")])}</div></section>{closing('Start with a conversation', "Tell me what the job is and who does it now. I'll tell you which of the three fits, or whether you need me at all.")}''')

# ---- Work
page("work/", "Work: how three school tools came about | Sean Solves", "How scattered Choice paperwork, puzzling ACT scores and unread attendance reports each became something people could use.",
 top("How three school tools came about", "The problem behind each one, what I built, and where it stands now.") + f'''
<section class="band" id="enrollment"><div class="wrap"><h2>From enrollment paperwork to welcoming families</h2><div class="story"><div><p class="lead">The hard part was keeping track of the paperwork.</p><p>A family's proof of address might come by email, on paper or as a photo in a text. Staff checked it against dates and rules, then wrote down what they decided somewhere else. When the auditor asked, someone had to put the story back together.</p></div><div><p>The state's system takes the application. The school's side of the work happens around it. ChoiceReady keeps that side as one record per application, holding the document, the rule, the decision and the reason.</p><p>Parents see one request in plain words. Two reviewers work separately, which helps catch mistakes. By the time the auditor picks a sample, the file is mostly assembled.</p></div></div>
<div style="margin:2.5rem 0">{join(["Documents, from five directions", "Questions from families", "Two reviewers' decisions", "The auditor's sample"], '<h3>One record per application</h3><p>Admissions staff can see what is missing. Families know what to send. The auditor gets an index.</p>')}</div>
<p class="small"><b>Where it stands:</b> working software, accepting pilot partners. Results will be measured with the first schools. <a href="/tools/choiceready/">See ChoiceReady</a></p></div></section>
<section class="band sage" id="act"><div class="wrap story flip"><div><h2>When strong grades don't become strong test scores</h2><p class="lead">Some students with excellent grades were earning lower ACT scores than you'd expect.</p><p>The score alone doesn't say why. A student might be running out of time, meeting an unfamiliar kind of question, or missing two or three specific skills. Those need different kinds of practice.</p><p>My guess was that practicing the missing skill would help more than practicing everything. ACT Prep looks at performance skill by skill, keeps sessions short, and explains the likely mistake behind each miss. Skills return days later to see whether they stuck.</p><p class="small"><b>Where it stands:</b> in development. My guess still needs a fair test with a school. <a href="/tools/act-prep/">See ACT Prep</a></p></div>{shot("ac-miss", "A missed algebra question with the right answer explained", "What a student sees after a miss. Sample data.")}</div></section>
<section class="band" id="attendance"><div class="wrap"><h2>Turning attendance data into action</h2><p class="lead">The report said who was absent. It didn't say who had called home.</p><div class="cols three" style="margin:2rem 0 2.5rem"><p>Follow-up is the part that gets lost: who reached the family, what they said, and what should happen next.</p><p>The tool puts the students with the most absences first, drafts the letter your school would send at that point, and keeps the letters and steps for each student on one page.</p><p>The goal is to reach a family while the problem is still small. Whether it does that is something a pilot school and I would measure.</p></div>
<div class="story" style="align-items:center">{shot("at-roster", "Students with the most absences listed first", "Students with the most absences come first.")}{shot("at-steps", "One student's steps: letters sent and what comes next", "One student's letters, and the step that comes next. Sample data.")}</div>
<p class="small" style="margin-top:2rem"><b>Where it stands:</b> working software, accepting pilot partners. Its effect on attendance hasn't been evaluated. <a href="/tools/attendance/">See Attendance</a></p></div></section>
<section class="band sage"><div class="wrap split"><div><h2>Other problems I've worked on</h2><p>Many of these came together in <a href="/tools/analytics/">School Analytics</a>. Each one could also be built on its own.</p></div><div>{helps([("Student data", "Attendance, grades and test results in one view."), ("Admissions", "How many families move from first question to first day, and where they leave."), ("Budget reporting", "Spending against plan, by department."), ("Accreditation", "Standards, evidence and owners in one place."), ("Hiring", "Open roles and candidates, shared with the hiring team."), ("Organizational goals", "Yearly goals, with an owner and progress for each."), ("Public school data", "Wisconsin test results, report cards and a map of nearby schools.")])}<p style="margin-top:1rem"><a class="more" href="/contact/?about=custom">Ask about something similar</a></p></div></div></section>{closing('Running into something similar?', 'Tell me how it works at your school or nonprofit today.')}''')

# ---- About
page("about/", "About Sean O'Reilly | Sean Solves", "Sean O'Reilly is a school leader and former Peace Corps volunteer who builds software for schools and nonprofits.", f'''
<section class="page"><div class="wrap {"hero" if photo("sean", "") else ""}" style="padding-top:0;padding-bottom:0"><div><h1>I'm Sean. I like making things work better.</h1><p class="lead">I'm a school leader who builds software. Sean Solves is how I do that for other schools and nonprofits.</p></div>{photo("sean", "Sean O'Reilly")}</div></section>
<section class="band"><div class="wrap split"><div><h2>Apples in Kyrgyzstan</h2>{photo("kyrgyzstan", "Sean in Kyrgyzstan as a Peace Corps volunteer")}</div><div><p class="lead">As a Peace Corps volunteer in Kyrgyzstan, I helped villagers use a simple Google search to find the best temperature for storing their apples, so the harvest would last longer.</p><p>Before that, I wasn't someone people there came to with questions. Afterward, many in the village did. It taught me that technology is most valuable when it solves real problems for real people.</p></div></div></section>
<section class="band near"><div class="wrap split"><div><h2>Vermont to a school office</h2>{photo("vermont", "The Vermont farm where Sean grew up")}</div><div><p>I grew up in Vermont on an old dairy farm that had become a bed and breakfast and family resort, so I spent a lot of my childhood farming and working with my hands. I studied Japanese and Mandarin in high school and spent much of my younger years traveling in Asia. Later came economics at Marquette University and international affairs at the Fletcher School at Tufts.</p>
<p>Today I work in a school. My job has covered admissions, student data, compliance and daily operations, and most of <a href="/tools/">the tools here</a> started there. <a href="/tools/choiceready/">ChoiceReady</a> came from checking application documents that arrived by email, on paper and by text. <a href="/tools/attendance/">Attendance</a> came from a report that listed absences and left out what anyone had done about them. <a href="/work/">The Work page</a> tells those stories properly.</p></div></div></section>
<section class="band sage"><div class="wrap split"><h2>How I like to work</h2><div><p>I think technology should take on time-consuming work and leave people more time for each other. It shouldn't replace them.</p><p>Before I change something, I ask how it came to be that way. Then I'll show you a working version early and tell you what it can't do.</p><p>I try to do today what can be done today, and then go home. I'd like the same for your team.</p></div></div></section>
{closing("Want to compare notes?", "I'm glad to talk with other people who run schools and nonprofits, whether or not there's a project in it.")}''', [PERSON])

# ---- Contact
opts = "".join(f'<option value="{t["slug"]}">{t["name"]}</option>' for t in TOOLS)
page("contact/", "Talk to Sean | Sean Solves", "Write to Sean O'Reilly about a school or nonprofit problem, a pilot, a tool or custom work.", f'''
<section class="page"><div class="wrap split" style="padding-bottom:var(--pad)"><div><h1>Talk to Sean</h1><p class="lead">Tell me what's happening, in as much detail as you like. This page turns it into an email for you to check and send.</p><p>Or write to me directly:<br><a href="mailto:{MAIL}">{MAIL}</a></p></div>
<form id="ask" novalidate>
<div class="cols two"><div class="field"><label for="name">Your name</label><input id="name" autocomplete="name"></div><div class="field"><label for="org">Organization</label><input id="org" autocomplete="organization"></div>
<div class="field"><label for="role">Your role <span>(optional)</span></label><input id="role" autocomplete="organization-title"></div><div class="field"><label for="tool">What's it about?</label><select id="tool"><option value="">A problem I'd like to talk through</option><option value="custom">Something custom</option><option value="consulting">Advice or consulting</option><optgroup label="One of the tools">{opts}</optgroup></select></div></div>
<p id="why" class="small" hidden></p>
<div class="field"><label for="problem">What's happening?</label><textarea id="problem" required aria-describedby="oops care"></textarea><p id="oops" class="bad" role="alert"></p><p class="small" id="care">Please leave out names and details about real students or families.</p></div>
<div class="field"><label for="better">What would better look like? <span>(optional)</span></label><textarea id="better" style="min-height:4.5rem"></textarea></div>
<p><button class="btn" type="submit">Open email draft</button><button class="btn line" type="button" data-web="gmail">Open in Gmail</button><button class="btn line" type="button" data-web="outlook">Open in Outlook</button><button class="btn line" type="button" id="copy">Copy message</button></p>
<p id="said" role="status"></p><p class="small">Your email opens with everything filled in, and it goes nowhere until you press send. This site doesn't receive or store what you type.</p></form></div></section>''', script=f'''const $ = id => document.getElementById(id), said = $('said'), q = new URLSearchParams(location.search);
if ([...$('tool').options].some(o => o.value === q.get('about'))) $('tool').value = q.get('about');
if (q.get('problem')) $('problem').value = q.get('problem').slice(0, 1000);
const why = {{ pilot: 'Becoming a pilot partner', start: 'Using it at my organization', interest: 'Following its progress' }}[q.get('for')];
const about = () => $('tool').value && $('tool').selectedOptions[0].text;
const showWhy = () => {{ $('why').hidden = !(why && $('tool').value === q.get('about')); $('why').textContent = 'Your email will mention: ' + why + '.'; }};
showWhy(); $('tool').addEventListener('change', showWhy);
const letter = () => ['Hi Sean,', $('problem').value.trim(), $('better').value.trim() && 'What better would look like:\\n' + $('better').value.trim(),
  [about() && 'About: ' + about(), !$('why').hidden && 'Interested in: ' + why, $('org').value.trim() && 'Organization: ' + $('org').value.trim(), $('role').value.trim() && 'Role: ' + $('role').value.trim()].filter(Boolean).join('\\n'), $('name').value.trim()].filter(Boolean).join('\\n\\n');
const ready = () => {{ const ok = !!$('problem').value.trim(); $('oops').textContent = ok ? '' : 'Please add a sentence about what\\'s happening.'; $('problem').setAttribute('aria-invalid', !ok); if (!ok) $('problem').focus(); return ok; }};
const subject = () => about() ? about() + ': a question' : 'A problem to solve', e_ = encodeURIComponent;
$('ask').addEventListener('submit', e => {{ e.preventDefault(); if (!ready()) return; said.textContent = "Your email app should open now. If nothing happens, choose Gmail, Outlook or Copy message."; location.href = `mailto:{MAIL}?subject=${{e_(subject())}}&body=${{e_(letter())}}`; }});
document.querySelectorAll('[data-web]').forEach(b => b.addEventListener('click', () => {{ if (!ready()) return;
  open(b.dataset.web === 'gmail' ? `https://mail.google.com/mail/?view=cm&fs=1&to={MAIL}&su=${{e_(subject())}}&body=${{e_(letter())}}` : `https://outlook.office.com/mail/deeplink/compose?to={MAIL}&subject=${{e_(subject())}}&body=${{e_(letter())}}`, '_blank', 'noopener');
  said.textContent = 'A draft is opening in a new tab. Press send there when it looks right.'; }}));
$('copy').addEventListener('click', async () => {{ if (!ready()) return; try {{ await navigator.clipboard.writeText(letter()); said.textContent = 'Copied. Paste it into an email to {MAIL}.'; }} catch {{ said.textContent = "Copying didn't work here. You can email {MAIL} directly."; }} }});''')

# ---- Data and privacy
page("privacy/", "Data and privacy | Sean Solves", "How each Sean Solves tool handles data: what's in place, what needs setup for your organization, and what isn't there yet.",
 top("Data and privacy", "Schools and nonprofits hold information people trusted them with. Here's how each tool handles it, checked against the code.", '<p class="small">Last checked December 28, 2026.</p>') + f'''
<section class="band"><div class="wrap"><h2>Three separate things</h2><div class="cols three"><div><h3>This website</h3><p>Pages only. No cookies, ads or trackers. The contact page writes an email in your own email app and saves nothing.</p></div><div><h3>The demos</h3><p>Made-up people throughout. They aren't connected to any real system. What you type in the Groundtruth and Team Skills demos stays in your browser.</p></div><div><h3>The real tools</h3><p>Set up separately for each organization, on established hosting services, mainly Vercel and Supabase.</p></div></div></div></section>
<section class="band sage"><div class="wrap split"><h2>Agreed before any real data goes in</h2><div>{helps([("Your data", "How you get a copy in a format you can open, and how it's deleted when you're done."), ("Where it lives", "Each company that would hold it, and where."), ("Who can see it", "Which of your people have access, and when I'd need it to help you."), ("If something goes wrong", "How you'd be told, how backups are restored, and who can keep things running if I can't.")])}<p class="small" style="margin-top:1rem">None of these tools has been certified or tested by an outside security firm.</p></div></div></section>
<section class="band"><div class="wrap"><h2>Tool by tool</h2>{"".join(f"""<details class="fold" id="{s}"><summary>{BY[s]["name"]}</summary><p>{status(BY[s])}</p><div class="cols three" style="padding-bottom:1.75rem"><div><h3>In place</h3>{bullets(a)}</div><div><h3>Set up for each organization</h3>{bullets(b)}</div><div><h3>Not there yet</h3>{bullets(c)}</div></div>{f'<p style="padding-bottom:1.5rem"><b>Good to know:</b> {d}</p>' if d else ""}</details>""" for s, (a, b, c, d) in DATA.items())}</div></section>
<section class="band sage"><div class="wrap split"><h2>About AI</h2><div><p>Some tools use it for drafting or summarizing. None of them let it make a decision about a person. Where it's used, it's listed above, along with what it receives.</p><p>The provider is Anthropic. We'd review its current terms together before your data is involved. You can ask for a tool with those features turned off.</p></div></div></section>{closing("Have a question this didn't answer?", "Ask me anything about how your information would be handled.", button="Ask about data")}''',
 script="const openHash = () => { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } }; openHash(); addEventListener('hashchange', openHash);")

# ---- Resources
reqs = json.loads((HERE / "requirements.json").read_text())
AREAS = [("Parental Choice", "Parental Choice programs"), ("SNSP", "Special Needs Scholarship Program"), ("School meals", "School meals"), ("Other", "Everything else")]
def sheet(r):
    ws = openpyxl.load_workbook(OUT / "files" / r["file"]).worksheets[0]
    head = [ws.cell(4, c + 1).value for c in r["cols"]]
    rows = r.get("rows") or [[ws.cell(5 + i, c + 1).value for c in r["cols"]] for i in range(3)]
    fmt = lambda v: "" if v is None else "60%" if str(v) == '=IF(B5=0,"",B6/B5)' else "67%" if str(v) == '=IF(B6=0,"",B7/B6)' else html.escape(str(v))
    return f'<div class="scroll sheet" tabindex="0" role="region" aria-label="Preview of {r["name"]}"><table><thead><tr>{"".join(f"<th>{h}</th>" for h in head)}</tr></thead><tbody>{"".join("<tr>" + "".join(f"<td>{fmt(v)}</td>" for v in row) + "</tr>" for row in rows)}</tbody></table></div>'
def resource(r):
    rel = f' Goes with <a href="/tools/{r["tool"]}/">{BY[r["tool"]]["name"]}</a>.' if r["tool"] else ""
    return f'<div class="story" style="margin-bottom:3.5rem" id="{r["file"][:-5]}"><div><h2>{r["name"]}</h2><p>{r["solves"]}</p><p class="small"><b>For</b> {r["who"][0].lower() + r["who"][1:] if not r["who"].startswith("Nonprofit") else "nonprofit" + r["who"][9:]}.<br><b>Inside:</b> {r["has"]}<br><b>To use it:</b> {r["use"]}<br><b>Keep in mind:</b> {r["limit"]}</p><p><a class="btn" href="/files/{r["file"]}" download>Download<span style="position:absolute;clip-path:inset(50%)"> {r["name"]}</span></a> <span class="small">Excel, also opens in Google Sheets. Updated December 2026.{rel}</span></p></div>{sheet(r)}</div>'
PLAN = "/resources/wisconsin-private-school-compliance-planner/"
page("resources/", "Free tools and templates for schools and nonprofits | Sean Solves", "Free planners, trackers and calculators for schools and nonprofits, including a Wisconsin private school compliance planner.",
 top("Free spreadsheets and templates for school and nonprofit work", "Download what you need. I won't ask for your email, and you can share them with anyone.") + f'''
<section class="band"><div class="wrap"><div class="cols three"><div><h2 style="font-size:1.6rem"><a href="{PLAN}">Wisconsin private school compliance planner</a></h2><p>One hundred requirements, each with its official source and room for an owner.</p></div><div><h2 style="font-size:1.6rem"><a href="/resources/busywork-calculator/">Busywork calculator</a></h2><p>See what a repetitive process takes from your team each year.</p></div><div><h2 style="font-size:1.6rem"><a href="/resources/sample-impact-report/">Sample impact report</a></h2><p>A complete report for a made-up food pantry, including what it can't show.</p></div></div></div></section>
<section class="band near"><div class="wrap">{"".join(resource(r) for r in RESOURCES)}<p>Looking for things I'm still experimenting with? <a href="/lab/">Visit the Lab.</a></p></div></section>''')

count = collections.Counter(r["area"] for r in reqs)
def area(key, name):
    seen = "".join(f'<li>{html.escape(r["title"])}. <a href="{html.escape(r["url"])}">Official source<span style="position:absolute;clip-path:inset(50%)"> for {html.escape(r["title"])}</span></a></li>' for r in reqs if r["area"] == key)
    return f'<details class="fold"><summary>{name} ({count[key]})</summary><ul style="padding-bottom:1rem">{seen}</ul></details>'
page(PLAN[1:], "Wisconsin private school compliance planner (free) | Sean Solves", "A free spreadsheet of 100 Wisconsin private school requirements: Choice programs, SNSP, school meals and more, each linked to its official source.", f'''
<section class="page"><div class="wrap story"><div><p><a href="/resources/">All resources</a></p><h1>Wisconsin private school compliance planner</h1><p class="lead">One hundred requirements in one spreadsheet, each with its official source and room for an owner, a backup and your own deadline.</p><p><a class="btn" href="/files/wisconsin-private-school-compliance-planner.xlsx" download>Download the planner</a></p><p class="small">Excel, also opens in Google Sheets. Free, with no sign-up. Sources last checked November 13, 2026.</p></div>
{sheet(dict(name="the compliance planner", file="wisconsin-private-school-compliance-planner.xlsx", cols=(1, 3, 4, 6), rows=[[reqs[0]["title"], "January 5", "Business manager", "In progress"]] + [[r["title"], "", "", "Not started"] for r in reqs[1:3]]))}</div></section>
<section class="band"><div class="wrap split"><h2>How to use it</h2>{steps([("Cross off what doesn't apply", "Set the status to \"Does not apply\" for programs your school isn't in."), ("Give each row an owner and a backup", "Two names mean one absence won't cause a missed deadline."), ("Set your own deadline", "Open the official source, confirm the date, then choose one a week or two earlier."), ("Note where the proof is saved", "Write down the folder or link, so next year starts there.")])}</div></section>
<section class="band sage"><div class="wrap split"><div><h2>What's in it</h2><p>Written for principals, business managers and Choice administrators.</p></div><div>{"".join(area(*a) for a in AREAS)}</div></div></section>
<section class="band"><div class="wrap split"><h2>What it isn't</h2><div><p>It's a starting point, not legal advice, and it may not include every rule that applies to your school. Requirements change. Always confirm the current date and details at the official source.</p><p>Found something out of date? <a href="/contact/?about=compliance-tracker">Tell me</a> and I'll fix it.</p><p>If you'd like reminders, owners and proof in one shared place, that's what <a href="/tools/compliance-tracker/">Compliance Tracker</a> is being built for.</p></div></div></section>''', image="compliance-tracker")

page("resources/busywork-calculator/", "Busywork calculator: what does it cost? | Sean Solves", "Estimate the staff time a repetitive process takes from your school or nonprofit each year, and how much you could get back.", f'''
<section class="page"><div class="wrap" style="padding-bottom:var(--pad)"><p><a href="/resources/">All resources</a></p><h1>What is busywork costing you?</h1><p class="lead">Pick one repetitive process. Start from an example or use your own numbers.</p>
<div class="chips" role="group" aria-label="Examples" id="examples"><button type="button" data-v="Application processing,5,3,40,35,50">Application processing</button><button type="button" data-v="Attendance follow-up,3,4,38,35,40">Attendance follow-up</button><button type="button" data-v="Manual reporting,2,5,50,40,60">Manual reporting</button><button type="button" data-v="Compliance coordination,4,2,48,40,35">Compliance coordination</button></div>
<div class="story"><form id="calc"><div class="cols two"><div class="field"><label for="p">People involved</label><input id="p" type="number" inputmode="numeric" min="0" max="1000" value="5"></div><div class="field"><label for="h">Hours each, per week</label><input id="h" type="number" inputmode="decimal" min="0" max="60" step="0.25" value="3"></div><div class="field"><label for="w">Weeks per year</label><input id="w" type="number" inputmode="numeric" min="0" max="52" value="40"></div><div class="field"><label for="r">Cost per hour, with benefits ($)</label><input id="r" type="number" inputmode="decimal" min="0" max="500" value="35"></div></div><div class="field"><label for="c">Share that could go away: <output id="cv" for="c">50%</output></label><input id="c" type="range" min="0" max="100" step="5" value="50" style="padding:0;accent-color:var(--green)"></div>
<p><button class="btn line" type="button" id="again">Reset</button></p><p class="small">The examples are made-up starting points. Change anything.</p></form>
<div class="dark" style="padding:clamp(1.25rem,3vw,2.25rem);border-radius:.4rem"><div id="out" aria-live="polite"></div><p style="margin-top:1.5rem"><button class="btn" type="button" id="copy">Copy this summary</button><a class="btn" id="talk" href="/contact/">Talk about this process</a></p><p id="said" role="status"></p></div></div>
<p class="small gap">These are estimates, not promised savings. Your numbers stay on this page.</p></div></section>''', script='''const $ = id => document.getElementById(id), ids = ['p', 'h', 'w', 'r', 'c'], n = x => Math.round(x).toLocaleString('en-US');
let name = 'this process', words = '';
const v = id => { const e = $(id), x = parseFloat(e.value); return Number.isFinite(x) ? Math.min(+e.max, Math.max(0, x)) : 0; };
const days = h => { const d = h / 8; return d === Math.round(d) ? n(d) : 'about ' + n(d); };
const calc = () => { const all = v('p') * v('h') * v('w'), cut = v('c') / 100, back = all * cut, cost = all * v('r'); $('cv').textContent = v('c') + '%';
  $('out').innerHTML = `<p>You could get back</p><p class="big">${n(back)} hours a year</p><p>That’s ${days(back)} eight-hour days.</p><div class="bar" role="img" aria-label="${n(back)} of ${n(all)} hours could come back"><i style="--w:${v('c')}%"></i></div><p class="small">The filled part is time you could get back, out of ${n(all)} hours spent now.</p><p>Today it takes about $${n(cost)} of staff time each year. The part you could get back is worth about $${n(cost * cut)}.</p>`;
  words = `We spend about ${n(all)} hours a year on ${name.toLowerCase()} (${v('p')} people, ${v('h')} hours a week, ${v('w')} weeks), or about $${n(cost)} of staff time. If ${v('c')}% of it went away, we'd get back about ${n(back)} hours.`;
  $('talk').href = '/contact/?about=custom&problem=' + encodeURIComponent(words); $('said').textContent = ''; };
const mark = b => document.querySelectorAll('#examples button').forEach(x => x.setAttribute('aria-pressed', x === b));
$('examples').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [label, ...x] = b.dataset.v.split(','); name = label; ids.forEach((id, i) => { $(id).value = x[i]; }); mark(b); calc(); });
$('again').addEventListener('click', () => { $('calc').reset(); name = 'this process'; mark(); calc(); });
$('calc').addEventListener('input', calc); $('calc').addEventListener('submit', e => e.preventDefault());
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(words + ' (Estimate from seansolves.com)'); $('said').textContent = 'Copied.'; } catch { $('said').textContent = words; } });
mark(); calc();''')

def meter(l, k): return f'<div class="meter">{l}: <b>{k} of 40</b><i style="--w:{k / .4}%"></i></div>'
page("resources/sample-impact-report/", "Sample nonprofit impact report | Sean Solves", "A complete, made-up example of an honest impact report for a food pantry, including what the evidence can't show.",
 '<section class="page"><div class="wrap"><p><a href="/resources/">All resources</a></p><h1>Do families worry less about food?</h1><p class="lead">Neighborhood Food Pantry, a sample report. The pantry, the people and the numbers are all made up.</p></div></section>' + f'''
<section class="band"><div class="wrap split"><h2>The short answer</h2><p class="lead">People who come to the pantry say they worry about food less than before. Of the 40 who answered, 30 said they used to worry often or always. Now 5 do.</p></div></section>
<section class="band sage"><div class="wrap cols two"><div><h3>Before the pantry</h3>{meter("Always", 10)}{meter("Often", 20)}{meter("Sometimes", 10)}{meter("Rarely", 0)}{meter("Never", 0)}</div><div><h3>In the last month</h3>{meter("Always", 0)}{meter("Often", 5)}{meter("Sometimes", 15)}{meter("Rarely", 15)}{meter("Never", 5)}</div></div></section>
<section class="band"><div class="wrap split"><h2>What else we learned</h2><div><p>Ten of the 40 still put off a bill last month to buy food. Three weren't sure.</p><p>In their own words, many people talked about calmer weeks at home: "Sundays are calmer now." Several said the hours are hard: "I work until six so I miss it most weeks."</p></div></div></section>
<section class="band dark"><div class="wrap split"><h2>What this can't tell us</h2>{bullets(["That the pantry caused the change. Nobody outside the pantry was asked.", "How people who stopped coming feel.", "Exactly how things were before. People were remembering."])}</div></section>
<section class="band"><div class="wrap split"><h2>What we'll do next</h2><div>{bullets(["Try one evening pickup and see who comes.", "Ask the same questions again in three months.", "Call a few families who stopped coming."])}<p style="margin-top:1.5rem"><a class="btn" href="/files/groundtruth-sample-survey-xlsform.xlsx" download>Download the survey form</a><a class="btn line" href="/tools/groundtruth/">Make your own with Groundtruth</a></p></div></div></section>''', image="groundtruth")

# ---- Lab
def bench(title, ask_, does, now): return f'<div class="split" style="padding:1.75rem 0;border-top:1px solid var(--line)"><div><h2 style="font-size:1.6rem">{title}</h2><p class="small"><b>Status:</b> {now}</p></div><div><p style="font:500 1.3rem/1.35 var(--serif)">{ask_}</p><p>{does}</p></div></div>'
page("lab/", "The Lab: experiments and works in progress | Sean Solves", "Things Sean is building or trying before they become products.",
 top("The Lab", "Things I'm building or trying before they become products. I don't support them the way I do the tools.") + '<section class="band"><div class="wrap">' +
 bench("tinyhost", "How small can a website host be?", 'It\'s a few files on one inexpensive server. When I save a change, it\'s live within a minute. It runs this website, and <a href="https://github.com/seanoreilly6/tinyhost">the code is open to anyone</a>.', "In daily use here.") +
 bench("Wisconsin Schools Explorer", "What could parents and leaders see if public school data were easy to read?", 'Test results, report cards and nearby schools, from data the state already publishes. <a href="/contact/?about=custom">Ask me for a look.</a>', "Working, not yet public.") +
 bench("Busywork calculator", "What does one repetitive process take from a team in a year?", '<a href="/resources/busywork-calculator/">Try it with your own numbers.</a>', "Free to use.") + "</div></section>")

(OUT / "favicon.svg").write_text(MARK.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', "").replace("<path", '<rect width="32" height="32" rx="6" fill="#21483D"/><path').replace("#BB603A", "#F7F5EE").replace('stroke-width="4"', 'stroke-width="3.5"'))
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(f"<url><loc>{u}</loc></url>" for u in pages) + "\n</urlset>\n")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
print(len(pages), "pages")
