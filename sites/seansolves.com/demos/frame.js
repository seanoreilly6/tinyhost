// The bar on every demo: says it's sample data, runs the guided tour, and explains buttons a copy can't run.
(() => {
  const tag = document.currentScript || document.querySelector('script[data-name]');
  const name = tag.dataset.name, live = tag.dataset.live; // live: the real app is running here
  const slug = (live || location.pathname).match(/demos\/([a-z-]+?)(-family(-es)?)?\//)?.[1] || '';
  const page = { compliance: 'compliance-tracker' }[slug] || slug;
  // [address inside /demos/ (null = stay on this screen), what to notice]
  const TOURS = {
    choiceready: [
      ['choiceready/index.html', 'It’s late December. Of the 20 applications in this period, 16 need attention. Let’s follow one kind of problem from start to finish.'],
      ['choiceready-family/index.html', 'First, the family’s side. A parent opens this on a phone and sees one thing to do: send proof of address. Tap Español to see it in Spanish.'],
      ['choiceready-family/portal-requirements-cmy7kltp10uc17dttv3kjh3yv-upload-f81f.html', 'The parent sees exactly what will be accepted, then takes a photo. No trip to the office.'],
      ['choiceready/review-cmy7kl1l90qkp7dtttgrn7wpq-for-cmy7kkjzy0lty7dtt6khlkc-7ba6.html', 'Now the school’s side, with another family. This bill is dated June 15, before the allowed dates listed on the left. A reviewer catches it.'],
      ['choiceready/issues-id-cmy7klb9x0ry57dttqkxne31x-queue-all-1ea4.html', 'The problem is recorded with the rule behind it and what the family should send instead.'],
      ['choiceready/review-cmy7ki1sn07pm7dtteuv3mg5c-for-cmy7kh7e7009i7dttl00ifh-143d.html', 'Here’s one that went well. Two different people approved it, and the second couldn’t see the first decision until they made their own.'],
      ['choiceready/audit-selections-cmy7kmdez0y3u7dttlqgg8yd1-cbc7.html', 'When the auditor picks a sample, the evidence is already organized. You can download a sample package from the ChoiceReady page.']],
    compliance: [
      ['compliance/index.html', 'One school year, 228 requirements, and 3 overdue. A leader can see where things stand without asking anyone.'],
      ['compliance/app-requirements-view-overdue-4ae4.html', 'Tap Overdue and you get the list, with a name next to each one.'],
      ['compliance/app-requirements-5e3693-d445.html', 'Every requirement explains itself: the official deadline, who has it, which schools it applies to, and what to do.'],
      ['compliance/app-calendar-55fc.html', 'The same work on a calendar, with official deadlines kept separate from your own earlier ones.'],
      ['compliance/app-reports-ce69.html', 'When someone new takes over, the history, evidence and reports are still here.']],
    attendance: [
      ['attendance/index.html', 'Every student, with the ones missing the most school at the top.'],
      ['attendance/reports-s-drill-9a89.html', 'In Reports, any percentage opens to the students behind it.'],
      ['attendance/students-b00000-52e7.html', 'One student’s whole story: how many days, which letters have gone home, and what comes next.'],
      ['attendance/letters-11d8.html', 'Letters that are due are already waiting. Nobody had to count.'],
      ['attendance/letters-s-letter-fa09.html', 'A person reads each letter before it goes. In this demo, sending is simulated.']],
    pbis: [
      ['pbis/index.html', 'Look at “Today.” Ten students may need support, and nobody has them yet. That’s the number that matters most.'],
      ['pbis/pbis-00b1.html', 'It starts in the classroom. A teacher picks a student from their own class.'],
      ['pbis/pbis-s-recognize-cf8d.html', 'Recognizing something good takes a few seconds. Noting a concern works the same way.'],
      ['pbis/pbis-support-view-review-who-none-45f3.html', 'When concerns add up, the student appears here for a person to look at. It’s a reason to ask how they are, not a verdict.'],
      ['pbis/pbis-students-cfd9894453-b969.html', 'The student’s page starts with what they do well. There are no scores and no rankings.']],
    'act-prep': [
      ['act-prep/index.html', 'A student signs in and sees one clear next step, not a wall of tests.'],
      ['act-prep/act-prep-q1-70ce.html', 'A question on a skill this student needs. Pick an answer, then submit.'],
      ['act-prep/act-prep-q1-ansB-d70c.html', 'A wrong answer gets an explanation of the likely mistake, not just a red mark.'],
      ['act-prep/act-prep-progress-af7a.html', 'Progress is shown skill by skill. Practice is never turned into a predicted score.']],
    groundtruth: [
      ['groundtruth/', 'This is the working app. It starts with a fair question: is the thing you’re doing helping?'],
      [null, 'Choose Saved work and open the sample food pantry. You’ll see its plan, what it measures and its survey.'],
      [null, 'Now choose Analyze results, then “Use 40 sample answers.” The totals are calculated right in your browser.'],
      [null, 'Choose “Interpret the results.” Notice the dark panel. It always says what the evidence can’t tell you.']],
    'team-skills': [
      ['team-skills/assessment/demo/', 'This is the working app. Answer the questions the way a team member would. It takes about two minutes.'],
      ['team-skills/dashboard/demo/', 'The leader’s view: who brings which strengths. Leaders never see anyone’s raw answers.'],
      [null, 'Choose Team patterns for the whole picture and some questions to talk over together.']]
  };
  const tour = TOURS[slug] || [];
  let step = -1;
  const read = () => { const m = location.hash.match(/^#tour-(\d+)$/); if (m) step = +m[1] - 1; };
  read();

  const bar = document.createElement('section');
  bar.setAttribute('aria-label', 'Demo controls');
  const style = document.createElement('style');
  style.textContent = `.ss-bar{all:initial;position:fixed;z-index:2147483000;left:0;right:0;bottom:0;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;padding:10px 16px;background:#21483D;color:#F7F5EE;font:16px/1.4 system-ui,sans-serif;box-shadow:0 -4px 16px #0003}
.ss-bar *{all:unset;font:inherit;color:inherit}.ss-bar style{display:none}.ss-bar b{font-weight:700}.ss-bar p{display:block;flex:1 1 320px;margin:0}
.ss-bar a,.ss-bar button{cursor:pointer;text-decoration:underline;padding:4px 0}.ss-bar .go{background:#F7F5EE;color:#21483D;text-decoration:none;font-weight:700;padding:9px 16px;border-radius:4px}
.ss-bar a:focus-visible,.ss-bar button:focus-visible{outline:3px solid #CBD8CF;outline-offset:2px}.ss-note{position:fixed;z-index:2147483001;left:50%;bottom:130px;transform:translateX(-50%);max-width:88vw;padding:10px 16px;border-radius:6px;background:#222B27;color:#F7F5EE;font:16px/1.4 system-ui,sans-serif}`;
  const contact = `/contact/?about=${page}`;
  const draw = () => {
    bar.className = 'ss-bar';
    const t = tour[step];
    bar.innerHTML = t
      ? `<p role="status"><b>Step ${step + 1} of ${tour.length}.</b> ${t[1]}</p>${step ? '<button type="button" data-ss="back">Back</button>' : ''}${step + 1 < tour.length ? '<button type="button" class="go" data-ss="next">Next</button>' : `<a class="go" href="${contact}">Talk to Sean about this</a>`}<button type="button" data-ss="end">End tour</button>`
      : `<p><b>${name}</b> with made-up data. ${live ? 'This is the working app.' : 'These are copies of the real screens, so links work but saving and searching don’t.'}</p>${tour.length ? '<button type="button" class="go" data-ss="start">Take the tour</button>' : ''}<a href="${live || (slug ? '/demos/' + slug + '/index.html' : 'index.html')}">Start over</a><a href="${contact}">Talk to Sean about this</a><a href="/tools/${page}/">Leave demo</a>`;
  };
  const go = n => {
    step = n;
    if (n < 0) { history.replaceState(null, '', location.pathname + location.search); return draw(); }
    const to = tour[n][0], hash = '#tour-' + (n + 1), here = location.pathname.replace(/^.*\/demos\//, '').replace(/index\.html$/, '');
    if (to && to.replace(/index\.html$/, '') !== here) location.href = '/demos/' + to + hash;
    else { history.replaceState(null, '', hash); draw(); }
  };
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-ss]');
    if (!b) return;
    e.stopPropagation();
    ({ start: () => go(0), next: () => go(step + 1), back: () => go(step - 1), end: () => go(-1) })[b.dataset.ss]();
  });
  const add = () => { if (!bar.isConnected) { document.head.append(style); document.body.append(bar); document.body.style.paddingBottom = '110px'; } };
  draw(); add();
  document.documentElement.style.overflowX = document.body.style.overflowX = 'clip';
  if (live) { [600, 1500, 3000].forEach(t => setTimeout(add, t)); return; } // these apps can redraw the page as they start

  // Everything below is for copied screens only.
  const note = document.createElement('div');
  note.className = 'ss-note'; note.hidden = true; note.setAttribute('role', 'status'); document.body.append(note);
  let timer;
  const say = text => { note.textContent = text; note.hidden = false; clearTimeout(timer); timer = setTimeout(() => { note.hidden = true; }, 3200); };
  const menu = document.getElementById('demo-menu'); // the app's own phone menu, kept when the page was copied
  document.addEventListener('click', e => {
    if (e.target.closest('.ss-bar')) return;
    const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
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
