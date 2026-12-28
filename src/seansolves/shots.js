// Takes the focused screenshots in sites/seansolves.com/img from the demo pages.
// With the site served on port 8090: node src/seansolves/shots.js [name...], then build.py (it turns them into .webp)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const B = 'http://127.0.0.1:8090/demos/', TMP = process.env.SHOTS || path.join(__dirname, '../../sites/seansolves.com/img');
// name: [page, window width, from (element or [x,y]), to (element or [width,height])]
const CR = 'choiceready/', SHOTS = {
  'cr-list': [CR + 'applications-metric-attention-period-2026-27-3Adecjan-traini-f483.html', 1000, 'tr:from(Missingdocs)', 5],
  'cr-phone': ['choiceready-family/index.html', 390, [0, 0], [390, 700]],
  'cr-phone-es': ['choiceready-family-es/index.html', 390, [0, 0], [390, 700]],
  'cr-upload': ['choiceready-family/portal-requirements-cmy7kltp10uc17dttv3kjh3yv-upload-f81f.html', 390, [0, 0], [390, 700]],
  'cr-dates': [CR + 'review-cmy7kl1l90qkp7dtttgrn7wpq-for-cmy7kkjzy0lty7dtt6khlkc-7ba6.html', 1280, [0, 70], [905, 560]],
  'cr-reviews': [CR + 'review-cmy7ki1sn07pm7dtteuv3mg5c-for-cmy7kh7e7009i7dttl00ifh-143d.html', 1280, [912, 462], [360, 262]],
  'ct-progress': ['compliance/index.html', 1000, [270, 230], [715, 470]],
  'ct-itp': ['compliance/app-requirements-5e3693-d445.html', 1100, [284, 154], [812, 262]],
  'ct-overdue': ['compliance/app-requirements-view-overdue-4ae4.html', 1280, [280, 555], [1000, 330]],
  'an-funnel': ['analytics/index.html', 1000, [0, 436], [1000, 400]],
  'an-grades': ['analytics/grades.html', 1000, [10, 432], [980, 420]],
  'an-student': ['analytics/student.html', 1000, [10, 72], [980, 300]],
  'an-accred': ['analytics/accreditation.html', 1000, [10, 292], [980, 420]],
  'at-roster': ['attendance/index.html', 900, [15, 465], [870, 402]],
  'at-pathway': ['attendance/students-b00000-52e7.html', 1100, [10, 80], [1080, 650]],
  'at-steps': ['attendance/students-b00000-52e7.html', 1100, [10, 372], [540, 345]],
  'at-letter': ['attendance/letters-s-letter-fa09.html', 900, [72, 26], [756, 760]],
  'pb-nobody': ['pbis/pbis-support-view-review-who-none-45f3.html', 800, [20, 370], [760, 480]],
  'pb-today': ['pbis/index.html', 800, [20, 265], [760, 185]],
  'pb-strengths': ['pbis/pbis-students-cfd9894453-b969.html', 1000, [15, 140], [970, 520]],
  'ac-miss': ['act-prep/act-prep-q1-ansB-d70c.html', 800, [10, 78], [780, 520]],
  'ac-map': ['act-prep/act-prep-progress-af7a.html', 900, [15, 480], [870, 430]],
  'ts-matrix': ['team-skills/dashboard/demo/', 1000, [70, 320], [860, 560]],
  'ts-quiz': ['team-skills/assessment/demo/', 800, [80, 385], [640, 268]],
  'ts-patterns': ['team-skills/dashboard/demo/', 1000, [70, 320], [860, 640], ['Team patterns']],
  'gt-counts': ['groundtruth/', 1000, [10, 232], [980, 470], ['Analyze results', 'Use 40 sample answers']],
  'gt-limits': ['groundtruth/', 1000, 'limits', 0, ['Analyze results', 'Use 40 sample answers', 'Interpret the results', 'Share these and write']],
};
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const only = process.argv.slice(2), jobs = Object.entries(SHOTS).filter(([n]) => !only.length || only.includes(n));
  const b = await chromium.launch();
  await Promise.all([1, 2, 3, 4].map(async () => {
    for (let j; (j = jobs.shift());) {
      const [name, [url, w, from, to, clicks = []]] = j, live = /ground|team/.test(url);
      const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
      await p.goto(B + url, { waitUntil: 'networkidle' });
      if (live) await p.waitForTimeout(1500);
      for (const c of clicks) { await p.getByText(c, { exact: false }).first().click(); await p.waitForTimeout(/Share/.test(c) ? 2600 : 700); }
      await p.addStyleTag({ content: '.ss-bar,.ss-card,.ss-spot{display:none!important}' });
      let clip = Array.isArray(from) && { x: from[0], y: from[1], width: to[0], height: to[1] };
      if (from === 'limits') clip = await p.evaluate(() => { const a = [...document.querySelectorAll('*')].filter(e => /plain language summary/i.test(e.textContent)).pop().parentElement.getBoundingClientRect(), z = [...document.querySelectorAll('*')].filter(e => /cannot tell you/i.test(e.textContent)).pop().parentElement.getBoundingClientRect(); return { x: a.x, y: a.y + scrollY, width: a.width, height: z.bottom - a.y }; });
      if (typeof from === 'string' && from.startsWith('tr')) clip = await p.evaluate(n => { const r = [...document.querySelectorAll('tr')], i = r.findIndex(x => /Missingdocs/.test(x.textContent)), a = r[i].getBoundingClientRect(), z = r[Math.min(r.length - 1, i + n - 1)].getBoundingClientRect(); return { x: a.x, y: a.y + scrollY, width: 560, height: z.bottom - a.y }; }, to);
      await p.screenshot({ path: `${TMP}/${name}.png`, clip, fullPage: true });
      await p.close();
    }
  }));
  await b.close();
})();
