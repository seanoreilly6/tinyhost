// Takes the hero slideshow's pictures from the demo pages. With the site served on port 8090: node src/seansolves/hero.js
// Then turn the .png files in sites/seansolves.com/img into .webp with any image tool.
const { chromium } = require('playwright'), path = require('path'), OUT = process.env.SHOTS || path.join(__dirname, '../../sites/seansolves.com/img'), B = 'http://127.0.0.1:8090/demos/';
const file = n => 'file://' + path.join(__dirname, '../../sites/seansolves.com/img', n);
const L = [ // name, page, window width, element to start from, nudge
  ['hero-analytics', 'analytics/index.html', 940, 'text=Where do applicants stop?', -34], ['hero-accreditation', 'analytics/accreditation.html', 940, 'text=By standard', -24], ['hero-attendance', 'attendance/students-b00000-52e7.html', 860, 'text=Sam Stone', -30],
  ['hero-compliance', 'compliance/app-calendar-55fc.html', 1060, 'text=December 2026', -20, [], 262], ['hero-act', 'act-prep/index.html', 860, null, 0], ['hero-pbis', 'pbis/pbis-00b1.html', 860, 'text=14 students', -34],
  ['hero-team', 'team-skills/dashboard/demo/', 900, 'text=Capability matrix', -24], ['hero-groundtruth', 'groundtruth/', 860, 'text=Worry about food, last month', -100, ['Analyze results', 'Use 40 sample answers']]];
(async () => {
  const b = await chromium.launch();
  await Promise.all(L.map(async ([n, u, w, t, dy, press = [], left = 0]) => {
    const p = await b.newPage({ viewport: { width: w, height: Math.round(w * .75) }, deviceScaleFactor: 1360 / (w - left) });
    await p.goto(B + u, { waitUntil: 'networkidle' }); if (/team|ground/.test(u)) await p.waitForTimeout(1500);
    for (const x of press) { await p.getByText(x).first().click(); await p.waitForTimeout(600); }
    await p.addStyleTag({ content: '.ss-bar,.ss-card,.ss-spot{display:none!important}.adm-fbar,.sr-fbar{position:static!important}[class*=nav],header{position:static!important}' });
    if (t) { const y = await p.locator(t).first().evaluate(e => e.getBoundingClientRect().top + scrollY); await p.evaluate(y => { document.body.style.paddingBottom = '900px'; scrollTo(0, y); }, Math.max(0, y + dy)); }
    await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/${n}.png`, clip: { x: left, y: 0, width: w - left, height: Math.round((w - left) * .75) } }); await p.close();
  }));
  await b.close();
})();
