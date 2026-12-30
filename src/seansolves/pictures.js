// The example school site in both languages, the audit package's pages and the ChoiceReady overview (PDF).
// With the site served on port 8090: node src/seansolves/pictures.js, then turn the .png files into .webp.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const W = path.join(__dirname, '../../sites/seansolves.com'), B = 'http://127.0.0.1:8090', TMP = process.env.SHOTS || W + '/img';
(async () => {
  const b = await chromium.launch(), hide = '.ss-bar,.ss-card,.ss-spot{display:none!important}';
  await Promise.all([['we-site', 'home', 1280, 800, 1.6], ['we-site-es', 'es', 1280, 800, 1.6], ['we-site-phone', 'home', 390, 780, 2], ['we-site-phone-es', 'es', 390, 780, 2]].map(async ([n, u, width, height, deviceScaleFactor]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }); await p.goto(`${B}/demos/website/${u}/`, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: hide }); await p.screenshot({ path: `${TMP}/${n}.png` }); await p.close();
  }));
  const p = await b.newPage(); await p.goto(B + '/robots.txt'); await p.setContent(fs.readFileSync(path.join(__dirname, 'overview.html'), 'utf8'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: W + '/files/choiceready-overview.pdf', preferCSSPageSize: true, printBackground: true }); 
  const dir = fs.mkdtempSync('/tmp/pkg-'); execFileSync('unzip', ['-qo', W + '/files/choiceready-sample-audit-package.zip', '-d', dir]);
  const find = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? find(d + '/' + e.name) : [d + '/' + e.name]), sum = find(dir).find(f => /Formatting.*00_Summary\.pdf$/.test(f));
  execFileSync('pdftoppm', ['-r', '170', '-png', '-singlefile', dir + '/Audit_Evidence_Index.pdf', dir + '/a']); execFileSync('pdftoppm', ['-r', '170', '-png', '-singlefile', sum, dir + '/b']);
  const img = f => 'data:image/png;base64,' + fs.readFileSync(dir + f).toString('base64');
  await p.setViewportSize({ width: 1360, height: 900 }); await p.setContent(`<style>body{margin:0;background:#a9bbaf;height:900px;overflow:hidden;position:relative}img{position:absolute;width:800px;box-shadow:0 16px 50px #21483d55}</style><img src="${img('/a.png')}" style="left:36px;top:36px"><img src="${img('/b.png')}" style="left:600px;top:120px">`);
  await p.screenshot({ path: TMP + '/cr-package.png' }); fs.rmSync(dir, { recursive: true }); await b.close();
})();
