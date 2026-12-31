// Real pieces of the tools' screens for the home page (img/p-*.webp), cut from the demos.
// With the site served on port 8090: node src/seansolves/pieces.js
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const W = path.join(__dirname, '../../sites/seansolves.com'), B = 'http://127.0.0.1:8090/demos/', TMP = fs.mkdtempSync('/tmp/pieces-');
// name: [page, window width, height, [x, y, width, height], what to click first]
const PIECES = {
  'p-queue': ['choiceready/index.html', 500, 900, '7 applications to review'],
  'p-roster': ['attendance/index.html', 640, 900, 'Stone, Sam'],
  'p-offers': ['analytics/index.html', 420, 900, 'Grade 9 turns down'],
  'p-worry': ['groundtruth/', 640, 900, 'Worry about food, last month', ['Analyze results', 'Use 40 sample answers']],
  'p-work': ['choiceready/review-cmyc5rh1t0w2z7d2ujegayihh-period-2026-27-3Adecjan-que-e624.html', 1180, 846, [236, 0, 944, 792]],
  'p-facts': ['website/', 700, 820, 'River prices', ['Facts', 'Tuition and funding']],
  'p-cost': ['website/home/', 900, 900, 'What does it cost?'],
  'p-cost-es': ['website/es/', 900, 900, '¿Cuánto cuesta?'],
  'p-tuition': ['website/admissions/tuition/', 640, 900, '2027–28 tuition'],
};
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.entries(PIECES).map(async ([n, [url, width, height, clip, clicks = []]]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2 }); await p.goto(B + url, { waitUntil: 'load' }); await p.waitForTimeout(/website\/$|ground/.test(url) ? 2300 : 500);
    await p.addStyleTag({ content: '.ss-bar,.ss-card,.ss-spot{display:none!important}' });
    for (const c of clicks) { await p.getByText(c, { exact: c === 'Facts' }).first().click(); await p.waitForTimeout(900); }
    if (n === 'p-facts') await p.getByText('Grades K4–5').first().hover();
    if (typeof clip === 'string') clip = await p.evaluate(t => {
      const all = [...document.querySelectorAll('*')].filter(e => e.offsetParent && e.textContent.trim().startsWith(t)), e = all.pop(); if (!e) return null;
      const up = (x, f) => { while (x && !f(x)) x = x.parentElement; return x; }, r = x => { const q = x.getBoundingClientRect(); return [q.x + scrollX, q.y + scrollY, q.width, q.height]; };
      if (/^7 app/.test(t)) { const q = r(up(e, x => x.getBoundingClientRect().height > 80)); return q; }
      if (/Stone/.test(t)) { const q = r(up(e, x => x.tagName === 'TR')); return [q[0], q[1] - q[3], 460, q[3] * 2]; }
      if (/Grade 9/.test(t)) { const q = r(up(e, x => /LI|P/.test(x.tagName)) || e); return [q[0] - 14, q[1] - 10, q[2] + 20, q[3] + 20]; };
      if (/Worry/.test(t)) return r(up(e, x => x.getBoundingClientRect().height > 100));
      if (/River/.test(t)) { const q = r(e); return [q[0] - 14, q[1] - 10, innerWidth - 2 * q[0] + 28, 250]; }
      if (/2027/.test(t)) { const q = r(e); return [q[0] - 14, q[1] - 14, innerWidth - 2 * q[0] + 28, 235]; }
      const q = r(up(e, x => x.tagName === 'LI')); return [q[0] - 12, q[1] - 6, q[2] + 24, q[3] + 12];
    }, clip);
    if (!clip) { console.log('missing', n); return; }
    await p.screenshot({ path: `${TMP}/${n}.png`, fullPage: true, clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } }); console.log(n, clip.map(Math.round).join()); await p.close();
  }));
  await b.close();
  execFileSync('unzip', ['-qo', W + '/files/choiceready-sample-audit-package.zip', 'Audit_Evidence_Index.pdf', '-d', TMP]);
  execFileSync('pdftoppm', ['-r', '190', '-png', '-singlefile', '-x', '110', '-y', '262', '-W', '1390', '-H', '620', TMP + '/Audit_Evidence_Index.pdf', TMP + '/p-index']);
  execFileSync('python3', ['-c', `
import glob,os
from PIL import Image
for f in sorted(glob.glob('${TMP}/*.png')):
    im=Image.open(f).convert('RGB'); o='${W}/img/'+os.path.basename(f)[:-3]+'webp'; im.save(o,quality=84,method=6); print(os.path.basename(o),im.size,os.path.getsize(o)//1024,'KB')`], { stdio: 'inherit' });
  fs.rmSync(TMP, { recursive: true });
})();
