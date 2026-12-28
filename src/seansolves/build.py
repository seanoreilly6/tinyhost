"""Builds seansolves.com. Edit the words here and in content.py, then run: python3 src/seansolves/build.py"""
import html, json, pathlib, re
from content import GROUPS, RESOURCES, STATUS, TOOLS, WORK

OUT = pathlib.Path(__file__).parent.parent.parent / "sites/seansolves.com"
SITE = "https://seansolves.com"
MAIL = "hello@seansolves.com"
pages = []
BY = {t["slug"]: t for t in TOOLS}

# Two lines that become one: the mark, and the idea.
MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 6c9 0 9 10 16 10M4 26c9 0 9-10 16-10h9" fill="none" stroke="#BB603A" stroke-width="4" stroke-linecap="round"/></svg>'

def img(name, alt, eager=False):
    from PIL import Image
    w, h = Image.open(OUT / f"img/{name}.webp").size
    return f'<img src="/img/{name}.webp" width="{w}" height="{h}" alt="{html.escape(alt)}"{"" if eager else " loading=lazy"}>'

def status(t):
    return f'<span class="status {t["status"]}">{STATUS[t["status"]][0]}</span>'

def nav():
    groups = "".join(f"<div><p>{g}</p>" + "".join(f'<a href="/tools/{t["slug"]}/">{t["name"]}<span>{t["short"]}</span></a>' for t in TOOLS if t["group"] == i) + "</div>" for i, g in enumerate(GROUPS))
    return f'''<header class="top"><nav class="wrap" aria-label="Main">
  <a class="brand" href="/">{MARK}Sean Solves</a>
  <details><summary>Tools</summary><div class="menu"><div class="wrap">{groups}<a href="/tools/">See all tools</a></div></div></details>
  <a href="/services/">Services</a><a href="/work/">Work</a><a href="/about/">About</a><a class="talk" href="/contact/">Let's talk</a>
</nav></header>'''

FOOTER = f'''<footer><div class="wrap cols">
  <div><a class="brand" href="/">{MARK}Sean Solves</a><p>Practical technology and thoughtful consulting for organizations that exist to serve people.</p><p>And yes, I know a name like Sean Solves is a lot of pressure.</p></div>
  <div><h2>Explore</h2><ul><li><a href="/tools/">All tools</a></li><li><a href="/work/">Problems I've solved</a></li><li><a href="/resources/">Free resources</a></li><li><a href="/lab/">The Lab</a></li></ul></div>
  <div><h2>Work together</h2><ul><li><a href="/services/">Services</a></li><li><a href="/services/#how">How I work</a></li><li><a href="/privacy/">Data and privacy</a></li><li><a href="/contact/">Contact</a></li></ul></div>
  <div><h2>Contact</h2><ul><li><a href="mailto:{MAIL}">{MAIL}</a></li></ul></div>
</div><div class="wrap"><p class="small gap">Sean Solves is independent. It isn't affiliated with or endorsed by any school, employer or agency, including the Wisconsin Department of Public Instruction. ACT is a registered trademark of ACT, Inc., which isn't affiliated with this site.</p></div></footer>'''

ASK = '''<section class="band dark"><div class="wrap split"><h2>What isn't working as well as it should?</h2><div><p class="lead">You don't need to know what software you need. Just tell me what's happening.</p><p><a class="btn" href="/contact/">Tell me the problem</a></p></div></div></section>'''

def page(path, title, desc, body, ld=None, image="home", index=True, script=""):
    url = f"{SITE}/{path}"
    data = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld or [])
    out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
{f'<link rel="canonical" href="{url}">' if index else '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="Sean Solves"><meta property="og:url" content="{url}">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{SITE}/og/{image}.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
{data}
</head>
<body>
<a class="skip" href="#main">Skip to the main content</a>
{nav()}
<main id="main">
{body}
</main>
{FOOTER}
<script>
const tools = document.querySelector('.top details');
document.addEventListener('click', e => {{ if (!e.target.closest('.top details')) tools.open = false; }});
document.addEventListener('keydown', e => {{ if (e.key === 'Escape' && tools.open) {{ tools.open = false; tools.querySelector('summary').focus(); }} }});
{script}
</script>
</body>
</html>
'''
    f = OUT / path / "index.html"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(out)
    if index: pages.append(url)

def flow(steps, short=False):
    return f'<ol class="flow{" short" if short else ""}">' + "".join(f"<li><b>{a}</b>{'' if short else b}</li>" for a, b in steps) + "</ol>"

def faq(items):
    return '<div class="faq">' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in items) + "</div>"

HOW = [("Understand", "I learn how your organization works, where the friction is, and who feels it."), ("Simplify", "We work out whether it needs a new process, a tool that already exists, or something built for you."), ("Build", "I make it with the people who will use it, in small pieces you can try."), ("Improve", "We watch how it's really used, fix what isn't working, and I stay around to help.")]

OFFERS = [("Ready-to-use tools", "Purpose-built software for common school and nonprofit problems.", "For when you know the problem and want it handled."),
          ("Custom solutions", "Software, dashboards, websites and workflows built around how you work.", "For problems off-the-shelf software doesn't solve."),
          ("Consulting", "Practical help with data, operations and technology.", "For when you need a better way forward and aren't sure what it is.")]

PERSON = {"@context": "https://schema.org", "@type": "Person", "name": "Sean O'Reilly", "url": f"{SITE}/about/", "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Marquette University"}, {"@type": "CollegeOrUniversity", "name": "The Fletcher School at Tufts University"}]}
ORG = {"@context": "https://schema.org", "@type": "ProfessionalService", "name": "Sean Solves", "url": SITE, "email": MAIL, "slogan": "Less busywork. More mission.", "description": "School software and nonprofit technology consulting.", "areaServed": "US", "founder": {"@type": "Person", "name": "Sean O'Reilly"}, "image": f"{SITE}/og/home.png"}

MERGE = '''<div class="merge"><div><h3>Before</h3><ul><li>A spreadsheet</li><li>Email threads</li><li>Shared folders</li><li>Reminders in someone's head</li><li>Everyone's own calendar</li></ul></div>
<svg viewBox="0 0 300 240" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#BB603A" stroke-width="3" vector-effect="non-scaling-stroke"><path d="M20 24C150 24 130 120 210 120H285M20 72C130 72 130 120 210 120M20 120H210M20 168C130 168 130 120 210 120M20 216C150 216 130 120 210 120"/></g></svg>
<div><h3>After</h3><p class="lead">One shared place for the documents, the deadlines, and who has what.</p><p>Less time coordinating the work. More time doing it.</p></div></div>'''

# ---- Home
def feature(slug, big=False):
    t = BY[slug]
    pic = f'<a href="/tools/{slug}/" class="shot" style="display:block" tabindex="-1" aria-hidden="true">{img(t["shot"][0], "")}</a>'
    text = f'<h3>{t["name"]}</h3><p class="lead">{t["tag"]}</p><p>{t["lead"]}</p>{flow(t["flow"], True) if big else ""}<p style="margin-top:1.25rem"><a href="/tools/{slug}/">Explore {t["name"]}</a></p>'
    return f'<div class="split" style="align-items:center"><div>{text}</div>{pic}</div>' if big else f'<div>{pic}<div style="margin-top:1.5rem">{text}</div></div>'

page("", "Sean Solves | School software and nonprofit technology consulting", "Thoughtful software and practical help for schools and nonprofits, built by someone who understands the work firsthand. Less busywork. More mission.", f'''
<section class="hero"><div class="wrap"><div><h1>Less busywork.<br>More mission.</h1>
<p class="lead">Thoughtful software and practical solutions for schools and nonprofits. Built by someone who understands the work firsthand.</p>
<p><a class="btn" href="/tools/">Explore the tools</a><a class="btn line" href="/contact/">Tell me your problem</a></p></div>
<div class="screens"><div class="shot">{img("attendance", "Attendance tool showing the students missing the most school, with sample data", True)}</div><div class="shot phone">{img("choiceready-phone", "A parent's phone showing one document still needed for an application, with sample data", True)}</div></div></div></section>

<section class="band sage"><div class="wrap"><h2>What could work better?</h2><div class="cols three">
<div class="rule"><h3>Running a school</h3><p>Applications pile up. Deadlines live in one person's head. The audit is coming.</p><p><a href="/tools/#running-a-school">Tools for running a school</a></p></div>
<div class="rule"><h3>Supporting students</h3><p>You find out a student is struggling later than you should have, and nobody is sure who's following up.</p><p><a href="/tools/#supporting-students">Tools for supporting students</a></p></div>
<div class="rule"><h3>Leading an organization</h3><p>Good people are doing the wrong jobs, and you can't quite prove the program works.</p><p><a href="/tools/#leading-an-organization">Tools for leading an organization</a></p></div></div></div></section>

<section class="band"><div class="wrap"><h2>Sean solves Choice season, deadlines and absences.</h2><p class="lead">Three tools, each built around a problem I've worked with up close. You can try every one right now, with made-up data and no sales call.</p>
<div style="margin-top:3rem">{feature("choiceready", True)}</div><div class="cols two" style="margin-top:4.5rem">{feature("compliance-tracker")}{feature("attendance")}</div>
<p class="gap"><a class="btn line" href="/tools/">See all seven tools</a></p></div></section>

<section class="band sage"><div class="wrap"><h2>What a better process looks like</h2>{MERGE}<p style="margin-top:2rem"><a href="/resources/busywork-calculator/">What is busywork costing you? Try the calculator</a></p></div></section>

<section class="band"><div class="wrap split"><div><h2>Problems I've solved</h2><p>What was going wrong, what I built, and what I still can't claim.</p></div><ul class="list">{"".join(f'<li style="display:block"><h3><a href="/work/#{w["id"]}">{w["title"]}</a></h3><p>{w["who"]}</p></li>' for w in WORK)}</ul></div></section>

<section class="band dark"><div class="wrap split"><h2>I'm Sean. I like making things work better.</h2><div><p class="lead">Growing up on a Vermont farm taught me to make the most of what's available. Serving in the Peace Corps in Kyrgyzstan taught me that even simple technology can make a real difference when it solves the right problem.</p><p>Today I'm a school leader who builds tools. I've sat on your side of the table, with the deadline and the spreadsheet.</p><p><a href="/about/">More about me</a></p></div></div></section>

<section class="band"><div class="wrap"><h2>Three ways to work together</h2><div class="cols three">{"".join(f'<div class="rule"><h3>{a}</h3><p>{b}</p><p>{c}</p></div>' for a, b, c in OFFERS)}</div><p style="margin-top:1.5rem"><a href="/services/">How it works and what to expect</a></p>
<h2 class="gap">Start with the problem, not the technology</h2>{flow(HOW)}<p class="lead" style="margin-top:2.5rem">Sometimes the best solution is software. Sometimes it's a better spreadsheet. Sometimes it's simply doing things differently.</p></div></section>
{ASK}''', [ORG, PERSON])

# ---- Tools
rows = "".join(f'<h2 class="gap" id="{g.lower().replace(" ", "-")}">{g}</h2><ul class="list">' + "".join(f'<li><div><h3><a href="/tools/{t["slug"]}/">{t["name"]}</a></h3><p style="margin-top:.6rem">{status(t)}</p></div><div><p class="lead">{t["tag"]}</p><p style="margin-top:.5rem">{t["why"][0][1]}</p></div></li>' for t in TOOLS if t["group"] == i) + "</ul>" for i, g in enumerate(GROUPS))
page("tools/", "Software for schools and nonprofits | Sean Solves", "Seven practical tools for running a school, supporting students and leading an organization. Try each one with made-up data.", f'''
<section class="band"><div class="wrap"><h1>Tools</h1><p class="lead">Each one started with a real problem. Try any of them now, with made-up data. No account, no sales call.</p>{rows}
<h2 class="gap">What the labels mean</h2><dl class="cols three">{"".join(f'<div class="rule"><dt><b>{a}</b></dt><dd style="margin:0">{b}</dd></div>' for a, b in STATUS.values())}</dl><p style="margin-top:1.5rem">I'd rather be clear about what's finished than have you find out later.</p></div></section>{ASK}''')

for t in TOOLS:
    live = t["demo"] in ("groundtruth", "team-skills")
    first = {"team-skills": "team-skills/assessment/demo/", "groundtruth": "groundtruth/"}.get(t["demo"], f'{t["demo"]}/index.html')
    pics = "".join(f'<figure><div class="shot{" phone" if "phone" in n else ""}">{img(n, a)}</div><figcaption>{c}</figcaption></figure>' for n, a, c in t["shots"])
    cmp = ""
    if "compare" in t:
        a, b, r = t["compare"]
        cmp = f'<section class="band"><div class="wrap"><h2>What changes</h2><div class="scroll" tabindex="0" role="region" aria-label="Comparison"><table><thead><tr><th>{a}</th><th>{b}</th></tr></thead><tbody>' + "".join(f"<tr><td>{x}</td><td>{y}</td></tr>" for x, y in r) + "</tbody></table></div></div></section>"
    page(f'tools/{t["slug"]}/', f'{t["name"]}: {t["title"]}', t["desc"], f'''
<section class="band"><div class="wrap"><p><a href="/tools/">All tools</a></p><h1>{t["name"]}</h1><p>{status(t)} <span class="small">{STATUS[t["status"]][1]}</span></p><p class="lead" style="font:500 clamp(1.5rem,3vw,2.1rem)/1.25 var(--serif)">{t["tag"]}</p><p class="lead">{t["lead"]}</p><p><a class="btn" href="#try">Try the demo</a><a class="btn line" href="/contact/?about={t["slug"]}">Talk to me about it</a></p><div class="shot" style="margin-top:2.5rem">{img(t["shot"][0], t["shot"][1] + ", with sample data", True)}</div></div></section>
<section class="band sage"><div class="wrap split"><h2>The problem</h2><p class="lead">{t["problem"]}</p></div></section>
<section class="band"><div class="wrap"><h2>How it works</h2>{flow(t["flow"])}<div class="{"phones" if len(t["shots"]) == 3 else "cols two" if len(t["shots"]) == 2 else ""} gap">{pics}</div></div></section>
{cmp}<section class="band sage"><div class="wrap"><h2>Who it helps</h2><ul class="list">{"".join(f"<li><p>{a}</p><h3>{b}</h3></li>" for a, b in t["why"])}</ul></div></section>
{t.get("extra", "").replace('class="band sage"', 'class="band"')}
<section class="band dark" id="try"><div class="wrap"><h2>Explore {t["name"]}</h2><p class="lead">{"This is the working app, with a made-up organization." if live else "These are copies of the real screens, with a made-up school. Links work. Saving and searching don't."} You'll never be asked for an account or personal information.</p><div class="cols three" style="margin-top:2rem">
<div class="rule"><h3>Take a guided tour</h3><p>Follow the story in about three minutes.</p><p><a class="btn" href="/demos/{first}#tour-1">Start the tour</a></p></div>
<div class="rule"><h3>Explore on your own</h3><p>Look around and start over any time.</p><p><a class="btn" href="/demos/{first}">Open the demo</a></p></div>
<div class="rule"><h3>See it for your organization</h3><p>I'll walk you through it and answer the hard questions.</p><p><a class="btn" href="/contact/?about={t["slug"]}">Ask for a walkthrough</a></p></div></div></div></section>
<section class="band"><div class="wrap split"><h2>Fair questions</h2><div>{faq(t["faq"] + [("How is our data handled?", f'See <a href="/privacy/#{t["slug"]}">how {t["name"]} handles data</a>, including what still needs work.')])}</div></div></section>
{ASK}''', [{"@context": "https://schema.org", "@type": "SoftwareApplication", "name": t["name"], "applicationCategory": "BusinessApplication", "operatingSystem": "Web", "description": t["desc"], "url": f'{SITE}/tools/{t["slug"]}/', "image": f'{SITE}/img/{t["shot"][0]}.webp', "creator": {"@type": "Person", "name": "Sean O'Reilly"}}], t["slug"])

# ---- Services
page("services/", "School operations and data consulting | Sean Solves", "Ready-to-use tools, custom software and practical consulting for schools and nonprofits. How it works, who owns what, and what happens if we part ways.", f'''
<section class="band"><div class="wrap"><h1>Services</h1><p class="lead">A consultant can tell you what to change. A software company can sell you what it has. I learn the problem from the inside, then build what fixes it.</p>
<ul class="list gap"><li><div><h2>Ready-to-use tools</h2></div><div><p class="lead">Software for common school and nonprofit problems, set up for you.</p><p>I bring your data in, train your team and stay close while you settle in. Some tools are ready now and some are looking for a first partner. <a href="/tools/">Each one says which.</a></p></div></li>
<li><div><h2>Custom solutions</h2></div><div><p class="lead">Built around how your organization works.</p><p>Attendance, admissions, budgets, hiring, accreditation, board reports: if it lives in six spreadsheets, it can probably live in one place. This includes dashboards that pull your data together, and clear, fast websites, built and hosted for you.</p></div></li>
<li><div><h2>Consulting</h2></div><div><p class="lead">A second set of hands and a fresh pair of eyes.</p><p>I can map a process that takes too long, sort out messy data, help choose a tool someone else makes, or lead a <a href="/tools/team-skills/">team strengths workshop</a>.</p></div></li></ul></div></section>
<section class="band sage" id="how"><div class="wrap"><h2>How I work</h2>{flow(HOW)}<p class="lead" style="margin-top:2.5rem">Sometimes the best solution is software. Sometimes it's a better spreadsheet. Sometimes it's simply doing things differently. If you don't need me to build anything, I'll say so.</p></div></section>
<section class="band"><div class="wrap split"><h2>What you're buying</h2><div>{faq([
 ("What does it cost?", "It depends on the size of the problem, so I don't post prices yet. After a first conversation you get a clear price in writing before any work starts."),
 ("Who owns what we build?", "Your data is always yours. For custom work, we agree in writing up front who owns the code, so nobody is surprised later."),
 ("Do you host and look after it?", "I can. Or I can set it up in your own accounts. We'll choose what makes sense for your team, and write it down."),
 ("What does getting started look like?", "A conversation, then a short written plan: the problem, what we'll try first, who's involved, and how we'll know it helped. We practice with made-up data before any real data comes in."),
 ("What if we stop working together, or something happens to you?", "It's a fair thing to ask of a small company. Before any real data goes in, the agreement covers how you get your data out, how it's deleted, and who can keep things running."),
 ("Can you work with tools we already have?", "Yes, and I'd rather. A connection between two systems you already pay for often beats a third one.")])}</div></div></section>{ASK}''')

# ---- Work
page("work/", "Problems I've solved | Sean Solves", "Three stories about real school problems: Choice applications, ACT scores that don't match grades, and attendance reports nobody could act on.", f'''
<section class="band"><div class="wrap"><h1>Problems I've solved</h1><p class="lead">What was going wrong, who it was hard on, and what I built. I haven't published results yet. When I have numbers worth trusting, they'll go here.</p></div></section>
''' + "".join(f'''<section class="band{" sage" if i % 2 == 0 else ""}" id="{w["id"]}"><div class="wrap"><h2>{w["title"]}</h2><p class="lead">{w["who"]}</p><div class="cols two" style="margin-top:2rem">{"".join(f'<div class="rule"><h3>{a}</h3><p>{b}</p></div>' for a, b in w["parts"])}</div>
<div class="split gap" style="align-items:center"><div><h3>What I can't claim yet</h3><p>How many hours it saves, or how much outcomes improve. That takes careful measuring, and I won't guess.</p><p><a href="/tools/{w["tool"]}/">Explore {BY[w["tool"]]["name"]}</a></p></div><div class="shot">{img(BY[w["tool"]]["shot"][0], BY[w["tool"]]["shot"][1] + ", with sample data")}</div></div></div></section>''' for i, w in enumerate(WORK)) + ASK)

# ---- About
page("about/", "About Sean | Sean Solves", "Sean is a school leader, builder and former Peace Corps volunteer who makes practical tools for schools and nonprofits.", f'''
<section class="band"><div class="wrap"><h1>I'm Sean. I like making things work better.</h1></div></section>
<section class="band sage"><div class="wrap split"><h2>It started with apples</h2><div><p class="lead">As a Peace Corps volunteer in Kyrgyzstan, I helped villagers use a simple Google search to find the best temperature for storing their apples, so the harvest would last longer.</p><p>It taught me that technology is most valuable when it solves real problems for real people.</p></div></div></section>
<section class="band"><div class="wrap split"><h2>From a farm to a school</h2><div><p>Growing up on a Vermont farm taught me to make the most of what's available. I studied economics at Marquette University and international affairs at the Fletcher School at Tufts University.</p><p>Today, as a school leader, I build tools that help educators recognize struggling students sooner, give admissions teams more time with families, and make complicated responsibilities easier to manage.</p><p>Through Sean Solves, I bring that same approach to schools and nonprofits: understand the problem, build something useful, and make more room for the work that matters.</p></div></div></section>
<section class="band dark"><div class="wrap"><h2>What I believe</h2><div class="cols two" style="margin-top:2rem"><div class="rule"><h3>People come first</h3><p>Technology should never get between people. At its best, it takes the busywork so they have more time for each other.</p></div><div class="rule"><h3>Learn the history first</h3><p>Things are usually the way they are for a reason. I ask before I change them.</p></div><div class="rule"><h3>Trust comes from being useful</h3><p>I'll show you the working thing, and tell you what it can't do.</p></div><div class="rule"><h3>Everyone goes home on time</h3><p>Good work shouldn't cost anyone their family's evening. That goes for your team, and for mine.</p></div></div></div></section>
{ASK.replace("band dark", "band sage")}''', [PERSON])

# ---- Contact
opts = "".join(f'<option value="{t["slug"]}">{t["name"]}</option>' for t in TOOLS)
page("contact/", "Tell me the problem | Sean Solves", "You don't need to know what software you need. Tell Sean what isn't working and what a better outcome would look like.", f'''
<section class="band"><div class="wrap split"><div><h1 style="font-size:clamp(2.6rem,5vw,4rem)">What isn't working as well as it should?</h1><p class="lead">You don't need to know what software you need. Just tell me what's happening.</p><p>Prefer plain email? <a href="mailto:{MAIL}">{MAIL}</a></p></div>
<form id="ask"><fieldset class="field pick"><legend>I work at a...</legend><label><input type="radio" name="org" value="School or school network">School or school network</label><label><input type="radio" name="org" value="Nonprofit">Nonprofit</label><label><input type="radio" name="org" value="Another organization">Another organization</label></fieldset>
<div class="field"><label for="tool">Is this about one of the tools?</label><select id="tool"><option value="">Not sure, or something else</option>{opts}</select></div>
<div class="field"><label for="problem">What's the problem?</label><textarea id="problem" required></textarea></div>
<div class="field"><label for="better">What would a better outcome look like?</label><textarea id="better"></textarea></div>
<p class="small">Please leave out names and details about real students or families.</p>
<p><button class="btn" type="submit">Write my email</button><button class="btn line" type="button" id="copy">Copy it instead</button></p>
<p class="small">This opens your own email app with everything filled in. Nothing is sent or saved until you press send.</p><p id="said" role="status"></p></form></div></section>''', image="home", script=f'''
const $ = id => document.getElementById(id), said = $('said'), about = new URLSearchParams(location.search).get('about');
if (about && [...$('tool').options].some(o => o.value === about)) $('tool').value = about;
const letter = () => {{ const org = document.querySelector('[name=org]:checked')?.value, tool = $('tool').value && $('tool').selectedOptions[0].text;
  return ['Hi Sean,', org && 'I work at: ' + org, tool && 'About: ' + tool, "What isn't working:\\n" + $('problem').value.trim(), $('better').value.trim() && 'What better would look like:\\n' + $('better').value.trim()].filter(Boolean).join('\\n\\n'); }};
$('ask').addEventListener('submit', e => {{ e.preventDefault(); said.textContent = "Your email app should open now. If it doesn't, use Copy it instead and send it to {MAIL}."; location.href = 'mailto:{MAIL}?subject=' + encodeURIComponent('A problem to solve') + '&body=' + encodeURIComponent(letter()); }});
$('copy').addEventListener('click', async () => {{ if (!$('ask').reportValidity()) return; try {{ await navigator.clipboard.writeText(letter()); said.textContent = 'Copied. Paste it into an email to {MAIL}.'; }} catch {{ said.textContent = "Copying didn't work here. You can email {MAIL} directly."; }} }});''')

# ---- Data and privacy
DATA = [
 ("choiceready", ["Each school gets its own separate database, file storage and keys.", "Staff sign in with a password and a code from their phone. Families use a one-time code.", "Uploaded documents are encrypted, and every view and download is recorded.", "Encrypted backups are designed to run every day.", "No AI is used."], ["An outside security test hasn't been done.", "Virus scanning of uploads has to be set up for each school.", "How long to keep records needs a legal review."]),
 ("compliance-tracker", ["The database itself keeps one school's records separate from another's.", "People see and change only what their role allows, and changes are logged.", "An optional assistant can use AI to answer questions from the rule library. It's off unless it's turned on."], ["It hasn't been run with a real school's data yet.", "An outside security test hasn't been done."]),
 ("attendance", ["Staff sign in with their school Google account.", "The database limits each person to the campuses they work with.", "It reads from your student system and doesn't change it.", "No AI is used."], ["An outside security test hasn't been done.", "Each new school needs its own connection to its student system."]),
 ("pbis", ["What people can see depends on their role and the students they work with today.", "Mistakes are marked and kept, never quietly erased.", "Optional writing help uses AI. It's off until a school turns it on, it's built to remove names first, and a person reads everything."], ["Removing names automatically isn't perfect, so staff are told to leave them out.", "It needs work before a second school could use it."]),
 ("act-prep", ["Practice records use a code instead of the student's name.", "AI writes practice questions. It gets the skill and general patterns of mistakes, never a student's name, email or number."], ["Schools should review the AI provider's terms for use with minors before students start.", "It needs work before a second school could use it."]),
 ("team-skills", ["Leaders see strengths and patterns, never raw answers.", "Team patterns stay closed until at least three people respond.", "AI writes the personal summaries. It receives scores, any written answers, and a first name if the person gives one."], ["People should leave private matters out of written answers."]),
 ("groundtruth", ["Your results file is read and totaled in your own browser.", "Work is saved in your browser, or to your account if you sign in.", "AI drafts wording and groups comments only when you ask. It receives your plan, the totals and a sample of written comments."], ["Take names out of written comments before you ask for themes."]),
]
page("privacy/", "Data and privacy | Sean Solves", "Where data lives, who can see it, where AI is used, and what still needs work, for each Sean Solves tool.", f'''
<section class="band"><div class="wrap"><h1>Data and privacy</h1><p class="lead">Schools and nonprofits hold information people trusted them with. Here's what each tool does today, and what it doesn't do yet.</p><p class="small">Last reviewed December 28, 2026.</p></div></section>
<section class="band sage"><div class="wrap"><h2>Before any real data goes in</h2><p>We put these in writing:</p><div class="cols two" style="margin-top:1.5rem">{"".join(f'<div class="rule"><h3>{a}</h3><p>{b}</p></div>' for a, b in [("Your data is yours", "How you get a copy, in a format you can open, and how it's deleted when you're done."), ("Where it lives", "The tools run on established hosting services, mainly Vercel and Supabase. We'll name each company that would hold your data, and where."), ("Who can see it", "Which of your people have access, and when I would ever need it to help you."), ("What happens if", "How you'd be told about a problem, how backups are restored, and how things keep running if I can't.")])}</div></div></section>
<section class="band"><div class="wrap"><h2>Tool by tool</h2><ul class="list">{"".join(f'<li id="{s}"><div><h3>{BY[s]["name"]}</h3><p style="margin-top:.6rem">{status(BY[s])}</p></div><div><p><b>What it does</b></p><ul>{"".join(f"<li>{x}</li>" for x in do)}</ul><p style="margin-top:1rem"><b>What to know</b></p><ul>{"".join(f"<li>{x}</li>" for x in todo)}</ul></div></li>' for s, do, todo in DATA)}</ul></div></section>
<section class="band sage"><div class="wrap split"><h2>About AI</h2><div><p>Some tools use it for drafting. None of them let it make a decision about a person. Where it's used, it's listed above.</p><p>The provider is Anthropic. Its commercial terms say it doesn't train its models on business customers' data. You can ask for a tool with those features turned off.</p></div></div></section>
<section class="band"><div class="wrap split"><h2>This website</h2><div><p>There are no cookies, ads or trackers here. The contact page writes an email in your own email app and saves nothing.</p><p>The demos use made-up people. What you type in the Groundtruth and Team Skills demos stays in your browser.</p></div></div></section>{ASK}''')

# ---- Resources
page("resources/", "Free tools and templates for schools and nonprofits | Sean Solves", "Free planners, trackers and calculators for schools and nonprofits, including a Wisconsin private school compliance planner.", f'''
<section class="band"><div class="wrap"><h1>Free resources</h1><p class="lead">Useful on their own, whether or not we ever work together. No email address required. Share them with anyone.</p>
<h2 class="gap">Try it here</h2><ul class="list"><li><h3><a href="/resources/busywork-calculator/">Busywork calculator</a></h3><p>What does a repetitive process cost your team in a year?</p></li><li><h3><a href="/resources/sample-impact-report/">Sample impact report</a></h3><p>What an honest report looks like, using a made-up food pantry.</p></li></ul>
<h2 class="gap">Take it with you</h2><ul class="list">{"".join(f'<li><h3><a href="/files/{f}" download>{a}</a></h3><p>{b} <span class="small">Excel</span></p></li>' for a, b, f in RESOURCES)}</ul><p style="margin-top:1.5rem">They open in Excel or Google Sheets.</p></div></section>{ASK}''')

page("resources/busywork-calculator/", "Busywork calculator: what does it cost? | Sean Solves", "Estimate the staff time and money a repetitive process costs your school or nonprofit each year.", f'''
<section class="band"><div class="wrap"><p><a href="/resources/">All resources</a></p><h1 style="font-size:clamp(2.6rem,6vw,4.5rem)">What is busywork costing you?</h1><p class="lead">Pick one repetitive process. Your numbers stay on this page.</p><div class="split" style="margin-top:2.5rem">
<form id="calc"><div class="field"><label for="p">People involved</label><input id="p" type="number" inputmode="numeric" min="0" value="5"></div><div class="field"><label for="h">Hours per person, each week</label><input id="h" type="number" inputmode="decimal" min="0" step="0.25" value="3"></div><div class="field"><label for="w">Working weeks a year</label><input id="w" type="number" inputmode="numeric" min="0" max="52" value="40"></div><div class="field"><label for="r">Cost per hour, with benefits ($)</label><input id="r" type="number" inputmode="decimal" min="0" value="35"></div><div class="field"><label for="c">How much of it could go away? (%)</label><input id="c" type="number" inputmode="numeric" min="0" max="100" value="50"></div></form>
<output id="out" for="p h w r c" class="rule"></output></div><p class="small gap">These are estimates, not guaranteed savings. Most organizations don't cut the cost. They give the time back to the people they serve.</p></div></section>{ASK}''', script='''
const v = id => Math.max(0, +document.getElementById(id).value || 0), n = x => Math.round(x).toLocaleString('en-US');
const calc = () => { const hours = v('p') * v('h') * Math.min(52, v('w')), cost = hours * v('r'), cut = Math.min(100, v('c')) / 100;
  document.getElementById('out').innerHTML = `<p>Each year, this takes</p><p class="big">${n(hours)} hours</p><p class="lead">and costs about $${n(cost)} in staff time.</p><p style="margin-top:2rem">If ${n(cut * 100)}% of it went away, you'd get back</p><p class="big">${n(hours * cut)} hours</p><p class="lead">worth about $${n(cost * cut)}. That's ${n(hours * cut / 8)} eight-hour days for your mission.</p>`; };
document.getElementById('calc').addEventListener('input', calc); document.getElementById('calc').addEventListener('submit', e => e.preventDefault()); calc();''')

def meter(l, k): return f'<div class="meter">{l}: <b>{k} of 40</b><i style="--w:{k / .4}%"></i></div>'
page("resources/sample-impact-report/", "Sample nonprofit impact report | Sean Solves", "A complete, made-up example of an honest impact report for a food pantry, including what the evidence can't show.", f'''
<section class="band"><div class="wrap"><p><a href="/tools/groundtruth/">Groundtruth</a></p><h1 style="font-size:clamp(2.6rem,6vw,4.5rem)">Do families worry less about food?</h1><p class="lead">Neighborhood Food Pantry, a sample report. The pantry, the people and the numbers are all made up.</p></div></section>
<section class="band sage"><div class="wrap split"><h2>The short answer</h2><p class="lead">People who come to the pantry say they worry about food less than before. Of the 40 who answered, 30 said they used to worry often or always. Now 5 do.</p></div></section>
<section class="band sage" style="padding-top:0"><div class="wrap cols two"><div><h3>Before the pantry</h3>{meter("Always", 10)}{meter("Often", 20)}{meter("Sometimes", 10)}{meter("Rarely", 0)}{meter("Never", 0)}</div><div><h3>In the last month</h3>{meter("Always", 0)}{meter("Often", 5)}{meter("Sometimes", 15)}{meter("Rarely", 15)}{meter("Never", 5)}</div></div></section>
<section class="band"><div class="wrap split"><h2>What else we learned</h2><div><p>Ten of the 40 still put off a bill last month to buy food. Three weren't sure.</p><p>In their own words, many people talked about calmer weeks at home: "Sundays are calmer now." Several said the hours are hard: "I work until six so I miss it most weeks."</p></div></div></section>
<section class="band dark"><div class="wrap split"><h2>What this can't tell us</h2><div><ul><li>That the pantry caused the change. Nobody outside the pantry was asked.</li><li>How people who stopped coming feel.</li><li>Exactly how things were before. People were remembering.</li></ul></div></div></section>
<section class="band"><div class="wrap split"><h2>What we'll do next</h2><div><ul><li>Try one evening pickup and see who comes.</li><li>Ask the same questions again in three months.</li><li>Call a few families who stopped coming.</li></ul><p style="margin-top:1.5rem"><a class="btn" href="/files/groundtruth-sample-survey-xlsform.xlsx" download>Download the survey form</a><a class="btn line" href="/tools/groundtruth/">Make your own with Groundtruth</a></p></div></div></section>''', image="groundtruth")

# ---- Lab
page("lab/", "The Lab: experiments and works in progress | Sean Solves", "Experiments, open-source tools and ideas in progress from Sean Solves. Not products, just things worth trying.", f'''
<section class="band"><div class="wrap"><h1>The Lab</h1><p class="lead">Things I'm trying out. They aren't products, and some of them will turn out to be bad ideas. That's the point.</p><h2 class="gap">What's on the bench</h2><ul class="list">
<li><h3><a href="https://github.com/seanoreilly6/tinyhost">tinyhost</a></h3><p>The small tool that hosts this website. A few files, one inexpensive server, and no dashboard. It's open for anyone to use.</p></li>
<li><h3>Wisconsin Schools Explorer</h3><p>A way to look through Wisconsin's public school data: test results, report cards and a map of nearby schools. <a href="/contact/">Ask me for a look.</a></p></li>
<li><h3><a href="/resources/busywork-calculator/">Busywork calculator</a></h3><p>One question, answered honestly: what does this process cost us?</p></li></ul></div></section>{ASK}''')

(OUT / "favicon.svg").write_text(MARK.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', "").replace("<path", '<rect width="32" height="32" rx="6" fill="#21483D"/><path').replace("#BB603A", "#F7F5EE").replace('stroke-width="4"', 'stroke-width="3.5"'))
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(f"<url><loc>{u}</loc></url>" for u in pages) + "\n</urlset>\n")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
print(len(pages), "pages")
