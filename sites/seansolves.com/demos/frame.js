// The bar on every demo: says it's sample data, runs the guided tour, and explains buttons a copy can't run.
(() => {
  const tag = document.currentScript || document.querySelector('script[data-name]');
  const name = tag.dataset.name, live = tag.dataset.live; // live: the real app is running here
  const slug = (live || location.pathname).match(/demos\/([a-z-]+?)(-family(-es)?)?\//)?.[1] || '';
  const page = { compliance: 'compliance-tracker' }[slug] || slug;
  // Each step: [address inside /demos/ (null = stay here), text to spotlight, smallest height to spotlight, title, words, buttons to press first]
  const TOURS = {
    choiceready: { scene: 'It’s late December at Alder Hollow, a made-up school with two campuses. Families have until January 5 to send their documents.', steps: [
      ['choiceready/index.html', '7 applications to review', 100, 'Start with what needs you', 'Seven applications are waiting for a review. Below them is everything else that needs a person. Click any line to open it.'],
      ['choiceready-family/index.html', 'We are waiting for your proof', 260, 'What a parent sees', 'Noah’s parent opens a link on a phone and sees one thing to do: send proof of address. Español is one tap away.'],
      ['choiceready-family/portal-requirements-cmyc5rc120u3l7d2uhri5yla4-upload-122e.html', 'What we need', 110, 'No guessing', 'The page says exactly what will be accepted, including the dates. The parent takes a photo and sends it.'],
      ['choiceready/review-cmyc5qsif0qfe7d2ucrur2bsr-a6c1.html', 'Aug 1, 2026', 40, 'A reviewer checks the dates', 'This is another family’s bill. It’s dated June 15, and only bills from August 1 on are allowed. The allowed dates sit beside the document.'],
      [null, 'Document date not accepted', 150, 'The problem gets written down', 'The reviewer picks what’s wrong, and can add a note the family will read.', ['Needs correction']],
      ['choiceready/review-cmyc5oe8r07ol7d2up3o2drbn-4012.html', 'First review: Approved', 40, 'Two people, separately', 'Here’s one Priya and Sam finished. The second reviewer couldn’t see the first decision until they’d made their own.'],
      ['choiceready/audit-selections-cmyc5rqu40xwh7d2ubwgafpi7-a946.html', 'Completeness pre-check', 200, 'Ready for the auditor', 'The auditor picks a sample of students. The tool lists what each file has, and any gaps, before you make the package.']],
      end: 'One application went from a parent’s phone, through two reviews, to an organized audit file, with each decision on record.' },
    compliance: { scene: 'You’ve just joined the office at Alder Hollow School, which has two campuses. The person who kept track of deadlines left in June.', steps: [
      ['compliance/index.html', '90', 150, 'See where things stand', '228 requirements this year. 90 are done and 3 are overdue. You didn’t have to ask anyone.'],
      ['compliance/app-requirements-view-overdue-4ae4.html', '141 days overdue', 30, 'Find out who has it', 'Overdue opens to a list with a due date and an owner on every line.'],
      ['compliance/app-requirements-5e3693-d445.html', 'Official deadline', 120, 'Understand one requirement', 'The official deadline, the person responsible and the schools it applies to. Further down: what to do, and the official source.'],
      ['compliance/app-calendar-55fc.html', 'Sun', 300, 'Plan the months ahead', 'The same work on a calendar. Official deadlines are kept apart from the earlier ones you set yourself.'],
      ['compliance/app-reports-ce69.html', 'Completion history', 60, 'Keep the history', 'Who did what, and when, stays with the school. The next person can pick it up from there.']],
      end: 'A year of requirements became one shared list, with a deadline, an owner and a source for each.' },
    analytics: { scene: 'You lead Alder Hollow School. The board meets Thursday, and you have questions that sit in five different systems.', steps: [
      ['analytics/index.html', 'What stands out', 120, 'Start with what stands out', 'The enrollment page reads admissions records and points out what’s unusual. Here, grade 9 turned down the most offers.'],
      ['analytics/enrollment-seats.html', 'New students who came back', 90, 'Follow the question', 'Do new families stay? This page adds the student system, so you can compare new students with everyone else.'],
      ['analytics/grades.html', 'Alpha, Ana', 30, 'Move to another system', 'These grades come from the gradebook and are matched with teams and activities.'],
      ['analytics/student.html', 'Behavior', 120, 'Get to one student', 'Behavior, attendance and grades for a single student. Names show only to people who are allowed to see them.'],
      ['analytics/hiring-sources.html', 'What stands out', 100, 'Ask about something else entirely', 'Hiring works the same way. This page compares where applicants come from with who gets hired.'],
      ['analytics/accreditation.html', 'Wisconsin Religious', 200, 'Get ready for a visit', 'Evidence is counted by standard, so you can see what’s missing long before the visit.']],
      end: 'Admissions, enrollment, grades, attendance, hiring and accreditation answered questions from the same place, in one sitting.' },
    attendance: { scene: 'You’re Dana Park, dean of students at Alder Hollow School. It’s Monday, and you have half an hour for attendance.', steps: [
      ['attendance/index.html', 'Hill, Ines', 30, 'Who is missing the most?', 'Students with the most absences come first, so you know where to begin.'],
      ['attendance/students-b00000-52e7.html', 'Absence pathway', 200, 'Read one student’s story', 'Sam has missed 16 days. You can see which letters went home, when, and which step comes next.'],
      ['attendance/letters-11d8.html', 'Lane, Milo', 30, 'See who needs to hear from you', 'When a student reaches a step your school set, a letter is drafted and waits here.'],
      ['attendance/letters-s-letter-fa09.html', 'We are writing to inform you', 200, 'Read it before it goes', 'A person reads every letter and decides whether to send it. In this demo, sending is simulated.'],
      ['attendance/reports-s-drill-9a89.html', 'Banks, Abel', 200, 'Look behind a percentage', 'In Reports, a rate opens to the students behind it.']],
      end: 'A list of absences became a short list of families to reach, with the letters drafted and the history in one place.' },
    pbis: { scene: 'You’re on the support team at Alder Hollow’s high school, with Dana Park. Several teachers are worried about the same student.', steps: [
      ['pbis/pbis-00b1.html', 'Eli', 60, 'It starts in class', 'A teacher picks a student from their own class list. Eli is in this one.'],
      ['pbis/pbis-s-recognize-cf8d.html', 'What did you see?', 150, 'Say what went well', 'Recognizing a student takes a few taps. Noting a concern works the same way.'],
      ['pbis/index.html', 'students to look at', 40, 'Notice who has nobody', 'Ten students have reached a point your school set, and no adult has taken them on yet.'],
      ['pbis/pbis-support-view-review-who-none-45f3.html', 'Great with younger students', 110, 'Look closer, together', 'Eli is on the list, with the records behind it. Now someone can ask how Eli is doing.'],
      ['pbis/pbis-students-cfd9894453-b969.html', 'What Eli does well', 120, 'Begin with strengths', 'Eli’s page opens with what Eli does well. There are no scores and no rankings.']],
      end: 'Separate notes from several adults became one student with a clear need, ready for someone to take on.' },
    'act-prep': { scene: 'You’re Sam, a junior at Alder Hollow School with good grades and ten free minutes.', steps: [
      ['act-prep/index.html', 'Start with a short check', 130, 'One clear next step', 'Sam starts with a short, untimed check. It finds where to begin. It isn’t a score.'],
      ['act-prep/act-prep-q1-70ce.html', 'what is the value of', 30, 'Practice one skill', 'The questions stay on skills Sam needs. This one is linear equations.'],
      ['act-prep/act-prep-q1-ansB-d70c.html', 'Why C is right', 60, 'Learn from a miss', 'Sam picked B. The page shows how to get to C, and further down, the mistake that leads to B.'],
      ['act-prep/act-prep-progress-af7a.html', 'Your skill map', 40, 'See it skill by skill', 'Practice fills in this map. It’s never turned into a predicted ACT score.']],
      end: 'Ten minutes went to a skill Sam needed, with an explanation for the question Sam missed.' },
    groundtruth: { scene: 'You run the Alder Hollow Food Pantry, a few streets from the school. A funder asks whether it’s making a difference.', steps: [
      ['groundtruth/', 'Find out if the thing', 60, 'Begin with a fair question', 'This is the working app. It helps you plan, ask and read the answers.'],
      [null, 'Alder Hollow Food Pantry', 62, 'Your plan is saved', 'The pantry’s plan is kept here, ready to pick up again. Surveys download in a format that free collection tools can open.', ['Saved work']],
      [null, 'Worry about food, last month', 80, 'Count the answers', '40 families answered. These totals are calculated in your browser.', ['Analyze results', 'Use 40 sample answers']],
      [null, 'Choose what to share', 200, 'Decide what leaves your browser', 'A written summary needs help from an AI service. You pick what it sees and can read the exact text first. Columns that look like names or phone numbers start off.', ['Analyze results', 'Use 40 sample answers', 'Interpret the results']],
      [null, 'cannot tell you', 80, 'Say what you don’t know', 'The summary always comes with this panel.', ['Analyze results', 'Use 40 sample answers', 'Interpret the results', 'Share these and write']]],
      end: 'A funder’s question became a short survey, honest totals and a summary that states its limits. In this demo, the written summary is a prepared example.' },
    website: { scene: 'You’re Hannah Olsen, and you look after the website for Alder Hollow School.', steps: [
      ['website/', 'Parents keep asking', 60, 'Talk about it on the page', 'Lena, one of the principals, left a comment on the home page. Visitors never see these.', ['Comments']],
      [null, 'Draft by Lena Marsh', 40, 'See who’s working on what', 'Lena has also started changing the Families page. The live page stays as it is until someone publishes.', ['Pages']],
      [null, 'Load an older version', 150, 'Go back to any version', 'Each publish is kept, with a name and a time. Loading an old one changes nothing until you publish it.', ['Versions']],
      [null, 'needs Spanish', 60, 'Keep the Spanish page current', 'It lists any text on this page that has no Spanish yet.', ['Spanish']],
      [null, 'Now you', 30, 'Now try it yourself', 'Tap any words on the page to change them, then press Publish. Under More you’ll find the site checkup, visitor activity, closing notices and the rest.', ['Pages']]],
      end: 'Drafts, comments, Spanish and old versions, all beside the page itself. You can change and publish anything here. It starts over when you reload.' },
    'team-skills': { scene: 'You lead the Alder Hollow Community Center. Everyone is busy, and the work isn’t spread the way it could be.', steps: [
      ['team-skills/assessment/demo/', 'A family event is six weeks away', 150, 'Each person reflects', 'This is the working app. Eight short questions about what gives you energy, with no wrong answers.'],
      ['team-skills/dashboard/demo/', 'Capability matrix', 250, 'See strengths side by side', 'You see each person’s strengths. You never see their answers.'],
      [null, 'Where people lean strongest', 150, 'Look at the whole team', 'This team has several analytical people, and nobody who leads with storytelling. That’s worth a conversation.', ['Team patterns']],
      [null, 'Conversation starters', 100, 'Talk about it', 'It ends with questions for the team.', ['Team patterns']]],
      end: 'Eight questions each became a shared picture of the team, and a good place to start talking.' }
  };
  // The tools all belong to one made-up place, so each tour can lead to the next.
  const ORDER = [['website', 'the website', 'website/'], ['choiceready', 'Choice applications', 'choiceready/index.html'], ['analytics', 'the leadership team’s numbers', 'analytics/index.html'], ['attendance', 'the dean’s Monday', 'attendance/index.html'], ['pbis', 'the support team', 'pbis/pbis-00b1.html'], ['act-prep', 'a student’s ten minutes', 'act-prep/index.html'], ['compliance', 'the year’s deadlines', 'compliance/index.html'], ['groundtruth', 'the food pantry', 'groundtruth/'], ['team-skills', 'the community center', 'team-skills/assessment/demo/']];
  const next = ORDER[(ORDER.findIndex(o => o[0] === slug) + 1) % ORDER.length];
  const tour = TOURS[slug], steps = tour ? tour.steps : [];
  const [ask, reason] = { choiceready: ['Request a personalized demo', 'demo'], attendance: ['Become a pilot partner', 'pilot'], groundtruth: ['Talk about using it', 'start'], website: ['Request a website proposal', 'proposal'], 'team-skills': ['Talk about using it', 'start'] }[slug] || ['Tell Sean you’re interested', (page === 'analytics' ? 'data' : 'interest')];
  const contact = `/contact/?about=${page}&for=${reason}`, home = live || (slug ? `/demos/${slug}/index.html` : 'index.html');
  let step = -1, target = null; // step === steps.length is the summary
  const m = location.hash.match(/^#tour-(\d+)$/);
  if (m && steps.length) step = Math.min(+m[1] - 1, steps.length);

  const make = (tag, cls, label) => { const e = document.createElement(tag); e.className = cls; if (label) e.setAttribute('aria-label', label); return e; };
  const bar = make('section', 'ss-bar', 'Demo controls'), card = make('section', 'ss-card', 'Guided tour'), spot = make('div', 'ss-spot');
  card.tabIndex = -1;
  const style = document.createElement('style');
  style.textContent = `.ss-bar,.ss-card{all:initial;box-sizing:border-box;position:fixed;z-index:2147483002;color:#F7F5EE;background:#21483D;font:16px/1.45 system-ui,sans-serif}
.ss-bar{left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;padding:10px 16px;box-shadow:0 -4px 16px #0003}
.ss-card{width:350px;max-height:80vh;overflow:auto;padding:18px 20px;border-radius:6px;box-shadow:0 12px 40px #0006}
.ss-bar *,.ss-card *{all:unset;font:inherit;color:inherit}.ss-bar p{display:block;flex:1 1 320px}.ss-card p{display:block;margin:0 0 10px}.ss-card h2{display:block;font-weight:700;font-size:20px;line-height:1.25;margin:0 0 6px}.ss-card small{display:block;font-size:15px;color:#CBD8CF;margin:0 0 6px}
.ss-card div{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;margin-top:12px}.ss-bar b{font-weight:700}
.ss-bar a,.ss-bar button,.ss-card a,.ss-card button{cursor:pointer;text-decoration:underline;padding:6px 0}
.ss-bar .go,.ss-card .go{background:#F7F5EE;color:#21483D;text-decoration:none;font-weight:700;padding:9px 16px;border-radius:4px}
.ss-bar :focus-visible,.ss-card :focus-visible,.ss-card:focus-visible{outline:3px solid #E9A17F;outline-offset:2px}
.ss-spot{position:fixed;z-index:2147483001;pointer-events:none;border:3px solid #BB603A;border-radius:6px;box-shadow:0 0 0 200vmax #222b2780}
.ss-note{position:fixed;z-index:2147483003;left:50%;bottom:130px;transform:translateX(-50%);max-width:88vw;padding:10px 16px;border-radius:6px;background:#222B27;color:#F7F5EE;font:16px/1.4 system-ui,sans-serif}
@media (max-width:760px){.ss-card{left:0!important;right:0;top:auto!important;bottom:0!important;width:auto;max-height:55vh;border-radius:6px 6px 0 0}.ss-card.up{top:0!important;bottom:auto!important}}`;

  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('.ss-bar,.ss-card,script,style,select,[inert]'); };
  const holding = text => { const t = text.toLowerCase(), all = [...document.body.querySelectorAll('*')].filter(e => e.textContent.toLowerCase().includes(t) && shown(e)); return all.find(e => !all.some(c => c !== e && e.contains(c))); };
  const find = (text, min) => { let e = holding(text); while (e && e.parentElement !== document.body && e.getBoundingClientRect().height < min) e = e.parentElement; return e?.closest('td')?.closest('tr') || e; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Put the card beside the spotlight if there's room, otherwise under or over it, otherwise in the corner.
  const place = () => {
    const on = target && target.isConnected && step >= 0 && step < steps.length;
    spot.hidden = !on; spot.style.display = on ? '' : 'none';
    const w = card.offsetWidth, h = card.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight;
    if (!on) { Object.assign(card.style, step >= steps.length ? { left: (W - w) / 2 + 'px', top: Math.max(16, (H - h) / 2) + 'px' } : { left: W - w - 16 + 'px', top: H - h - 16 + 'px' }); return; }
    const r = target.getBoundingClientRect(), x1 = Math.max(4, r.left - 6), y1 = Math.max(4, r.top - 6), x2 = Math.min(W - 4, r.right + 6), y2 = Math.min(H - 4, r.bottom + 6);
    Object.assign(spot.style, { left: x1 + 'px', top: y1 + 'px', width: Math.max(0, x2 - x1 - 6) + 'px', height: Math.max(0, y2 - y1 - 6) + 'px' });
    const across = Math.min(Math.max(16, x1), W - w - 16), down = Math.min(Math.max(16, y1), H - h - 16);
    const [left, top] = W - x2 > w + 28 ? [x2 + 14, down] : x1 > w + 28 ? [x1 - w - 14, down] : H - y2 > h + 24 ? [across, y2 + 14] : y1 > h + 24 ? [across, y1 - h - 14] : [W - w - 16, H - h - 16];
    Object.assign(card.style, { left: left + 'px', top: top + 'px' });
  };
  const draw = () => {
    const t = steps[step], last = step === steps.length;
    bar.style.display = step < 0 ? '' : 'none'; card.style.display = step < 0 ? 'none' : ''; spot.style.display = 'none';
    bar.innerHTML = `<p><b>${name}</b> ${/ground|team/.test(slug) ? 'in Alder Hollow, a made-up neighborhood' : 'at Alder Hollow, a made-up school'}. ${live ? 'This is the working app. What you type stays in this browser.' : 'These are copies of the real screens. Links work. Saving, searching and sending are switched off.'}</p>${steps.length ? '<button type="button" class="go" data-ss="start">Take the tour</button>' : ''}<button type="button" data-ss="reset">Start over</button><a href="/tools/${page}/">Leave demo</a>`;
    if (t) card.innerHTML = `<small>Step ${step + 1} of ${steps.length}</small><h2>${t[3]}</h2>${step ? '' : `<p>${tour.scene}</p>`}<p>${t[4]}</p><div><button type="button" class="go" data-ss="next">${step + 1 < steps.length ? 'Next' : 'Finish'}</button>${step ? '<button type="button" data-ss="back">Back</button>' : ''}<button type="button" data-ss="end">End tour</button></div>`;
    if (last) card.innerHTML = `<small>That’s the tour</small><h2>What you just saw</h2><p>${tour.end}</p><div><button type="button" class="go" data-ss="reset">Explore on your own</button><a href="/demos/${next[2]}#tour-1">Next in Alder Hollow: ${next[1]}</a><a href="${contact}">${ask}</a><a href="/tools/${page}/">Back to the overview</a><button type="button" data-ss="back">Back</button></div>`;
  };
  // Show a step: press what needs pressing, then find the part of the screen it talks about.
  const show = async () => {
    const mine = step, t = steps[step];
    target = null; card.classList.remove('up'); draw();
    if (step < 0) return;
    place(); card.focus({ preventScroll: true });
    if (!t) return;
    const press = t[5] || [];
    for (let tries = 0, done = -1; press.length && done < press.length - 1 && tries < 20; tries++) {
      for (let i = press.length - 1; i > done; i--) { const b = holding(press[i]); if (b) { b.click(); done = i; break; } }
      await wait(350);
      if (step !== mine) return;
    }
    for (let tries = 0; tries < 24 && !(target = find(t[1], t[2])); tries++) { await wait(250); if (step !== mine) return; }
    if (!target) return place();
    const small = innerWidth <= 760, r = target.getBoundingClientRect(), room = innerHeight - (small ? card.offsetHeight : 0);
    if (small) document.querySelectorAll('body *').forEach(e => { if (getComputedStyle(e).position === 'sticky' && e.offsetHeight > 200) e.style.position = 'static'; }); // tall pinned filters would hide the spotlight
    const top = small || r.height > room - 60;
    target.style.scrollMarginTop = '70px';
    if (top || r.top < 20 || r.bottom > room - 20) target.scrollIntoView({ block: top ? 'start' : 'center', behavior: 'instant' });
    card.classList.toggle('up', small && target.getBoundingClientRect().top > room - 60); // still hidden behind the card, so move the card
    place(); setTimeout(place, 500); // again, once fonts and motion settle
  };
  const go = n => {
    step = n;
    if (n < 0) { history.replaceState(null, '', location.pathname + location.search); return show(); }
    let at = n >= steps.length ? null : steps[n][0]; // a step that stays put belongs to the nearest page before it
    for (let i = Math.min(n, steps.length - 1); !at && i >= 0; i--) at = steps[i][0];
    const hash = '#tour-' + (n + 1), here = location.pathname.replace(/^.*\/demos\//, '').replace(/index\.html$/, '');
    if (at.replace(/index\.html$/, '') !== here) location.href = '/demos/' + at + hash;
    else { history.replaceState(null, '', hash); show(); }
  };
  const press = e => {
    const b = e.target.closest('[data-ss]');
    if (!b) return;
    e.stopPropagation();
    ({ start: () => go(0), next: () => go(step + 1), back: () => go(step - 1), end: () => go(-1),
      reset: () => { if (live) { localStorage.clear(); sessionStorage.clear(); } if (location.pathname + location.search === home.replace(/index\.html$/, '') || location.pathname === home) { history.replaceState(null, '', location.pathname); location.reload(); } else location.href = home; } })[b.dataset.ss]();
  };
  bar.addEventListener('click', press); card.addEventListener('click', press);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && step >= 0) go(-1); });
  addEventListener('scroll', () => step >= 0 && place(), true); addEventListener('resize', () => step >= 0 && place());
  const add = () => { if (!bar.isConnected) { document.head.append(style); document.body.append(spot, card, bar); document.body.style.paddingBottom = '110px'; } };
  add(); if (live) draw(); else show();
  document.documentElement.style.overflowX = document.body.style.overflowX = 'clip';
  if (live) { [600, 1500, 3000].forEach(t => setTimeout(add, t)); if (step >= 0) setTimeout(show, 900); return; } // these apps can redraw the page as they start

  // Everything below is for copied screens only.
  const note = document.createElement('div');
  note.className = 'ss-note'; note.hidden = true; note.setAttribute('role', 'status'); document.body.append(note);
  let timer;
  const say = text => { note.textContent = text; note.hidden = false; clearTimeout(timer); timer = setTimeout(() => { note.hidden = true; }, 3200); };
  const unfold = (part, open) => { part.toggleAttribute('data-open', open); part.inert = !open; };
  document.addEventListener('change', e => { if (e.target.name === 'decision') for (const [id, v] of [['review-why', 'FLAG_ERROR'], ['review-unsure', 'ESCALATE']]) { const part = document.getElementById(id); if (part) unfold(part, e.target.value === v); } });
  const menu = document.getElementById('demo-menu'); // the app's own phone menu, kept when the page was copied
  document.addEventListener('click', e => {
    if (e.target.closest('.ss-bar,.ss-card')) return;
    const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    const fold = e.target.closest('button[aria-expanded][aria-controls]'), part = fold && document.getElementById(fold.getAttribute('aria-controls'));
    if (part && part.classList.contains('ui-expand')) { const open = !part.hasAttribute('data-open'), row = fold.closest('.ui-item'); unfold(part, open); fold.setAttribute('aria-expanded', open); if (row) row.toggleAttribute('data-open', open); return stop(); } // ChoiceReady's lines open in place
    if (menu && e.target.closest('[data-demo-menu]')) { menu.hidden = !menu.hidden; return stop(); }
    if (menu && !menu.hidden && !e.target.closest('#demo-menu a[href]')) { menu.hidden = true; return stop(); }
    const jump = e.target.closest('[data-go]'), back = document.body.dataset.back, b = e.target.closest('button,a[data-off],[role=button]');
    if (jump) { location.href = jump.dataset.go; return stop(); }
    if (!b || b.closest('summary') || b.disabled) return;
    const label = (b.textContent + ' ' + (b.getAttribute('aria-label') || '')).trim();
    if (back && /close|cancel|×|✕|not now/i.test(label)) { location.href = back; return stop(); }
    say(/\bsend\b/i.test(label) ? 'Simulated. No message was sent.' : 'That works in the real tool. This copy shows the main screens.');
    stop();
  }, true);
  document.addEventListener('submit', e => { e.preventDefault(); say('That works in the real tool. This copy shows the main screens.'); });
})();
