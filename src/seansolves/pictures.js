// The example school site, the audit package's pages, and the PDFs people can pass around (papers/, with prices from products.json).
// With the site served on port 8090: node src/seansolves/pictures.js, then turn the .png files into .webp.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const W = path.join(__dirname, '../../sites/seansolves.com'), B = 'http://127.0.0.1:8090', TMP = process.env.SHOTS || W + '/img';
(async () => {
  const b = await chromium.launch(), hide = '.ss-bar,.ss-card,.ss-spot{display:none!important}';
  await Promise.all([['we-site', 'home', 1280, 800, 1.6], ['we-site-es', 'es', 1280, 800, 1.6], ['we-site-phone', 'home', 390, 780, 2], ['we-site-phone-es', 'es', 390, 780, 2]].map(async ([n, u, width, height, deviceScaleFactor]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }); await p.goto(`${B}/demos/website/${u}/`, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: hide }); await p.screenshot({ path: `${TMP}/${n}.png` }); await p.close();
  }));
  await Promise.all([['we-apply', 'admissions'], ['we-tuition', 'admissions/tuition'], ['we-story', 'stories']].map(async ([n, u]) => {
    const p = await b.newPage({ viewport: { width: 1100, height: 756 }, deviceScaleFactor: 1600 / 1100 }); await p.goto(`${B}/demos/website/${u}/`, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: hide }); await p.screenshot({ path: `${TMP}/${n}.png` }); await p.close();
  }));
  const cr = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'))).products[0], $ = n => '$' + n.toLocaleString('en-US'), [small, medium, large] = cr.plans, css = fs.readFileSync(path.join(__dirname, 'papers/papers.css'), 'utf8');
  const fill = { off: cr.founding_discount * 100 + '%', date: new Date().toLocaleDateString('en-US', { timeZone: 'America/Chicago', dateStyle: 'long' }), 'small.year': $(small.year), 'small.setup': $(small.setup), 'large.up_to': large.up_to.toLocaleString('en-US'),
    mark: fs.readFileSync(W + '/tools/choiceready/index.html', 'utf8').match(/<span class="crm">.*?<\/span>/)[0], rows: cr.plans.map(p => `<tr><td>${p.name}</td><td>Up to ${p.up_to.toLocaleString('en-US')}</td><td><b>${$(p.year)}</b></td><td>${$(p.setup)}</td></tr>`).join(''),
    founding: cr.plans.map(p => `<tr><td>${p.name}</td><td><b>${$(Math.round(p.year * (1 - cr.founding_discount)))}</b></td><td>${$(p.year)}</td></tr>`).join('') };
  const p = await b.newPage(); await p.goto(B + '/robots.txt');
  for (const f of fs.readdirSync(path.join(__dirname, 'papers')).filter(f => /html$/.test(f))) {
    const name = f.replace('.html', ''), body = fs.readFileSync(path.join(__dirname, 'papers', f), 'utf8').replace(/{{([\w.]+)}}/g, (_, k) => { if (!(k in fill)) throw new Error(k); return fill[k]; });
    await p.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${body.match(/<h1[^>]*>([^<]+)/)[1]}</title><style>${css}</style></head><body>${body}</body></html>`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    for (const over of await p.$$eval('.p', l => l.map((x, i) => [i + 1, x.querySelector('footer').getBoundingClientRect().top - Math.max(...[...x.children].filter(c => c.tagName !== 'FOOTER').map(c => c.getBoundingClientRect().bottom))]))) if (over[1] < 4) console.log(name, 'page', over[0], 'is too full by', Math.round(-over[1]));
    await p.pdf({ path: `${W}/files/${name}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  }
  const dir = fs.mkdtempSync('/tmp/pkg-'); execFileSync('unzip', ['-qo', W + '/files/choiceready-sample-audit-package.zip', '-d', dir]);
  const find = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? find(d + '/' + e.name) : [d + '/' + e.name]), sum = find(dir).find(f => /Formatting.*00_Summary\.pdf$/.test(f));
  execFileSync('pdftoppm', ['-r', '170', '-png', '-singlefile', dir + '/Audit_Evidence_Index.pdf', dir + '/a']); execFileSync('pdftoppm', ['-r', '170', '-png', '-singlefile', sum, dir + '/b']);
  const img = f => 'data:image/png;base64,' + fs.readFileSync(dir + f).toString('base64');
  await p.setViewportSize({ width: 1360, height: 900 }); await p.setContent(`<style>body{margin:0;background:#a9bbaf;height:900px;overflow:hidden;position:relative}img{position:absolute;width:800px;box-shadow:0 16px 50px #21483d55}</style><img src="${img('/a.png')}" style="left:36px;top:36px"><img src="${img('/b.png')}" style="left:600px;top:120px">`);
  await p.screenshot({ path: TMP + '/cr-package.png' }); fs.rmSync(dir, { recursive: true }); await b.close();
})();
