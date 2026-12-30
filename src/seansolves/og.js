// Makes the picture shown when a page is shared. Run: node src/seansolves/og.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, '../../sites/seansolves.com'), url = f => 'data:' + (/webp$/.test(f) ? 'image/webp' : 'font/woff2') + ';base64,' + fs.readFileSync(path.join(out, f)).toString('base64');
const pages = { home: ['Sean Solves', 'Less busywork. More mission work.', 'at-roster'] };
for (const slug of ['choiceready', 'compliance-tracker', 'analytics', 'attendance', 'pbis', 'act-prep', 'team-skills', 'groundtruth', 'website', 'school-explorer']) {
  const h = fs.readFileSync(path.join(out, 'tools', slug, 'index.html'), 'utf8');
  pages[slug] = [...h.match(/class="name">([^<]+?) ?(?:<span[^>]*>[^<]*<\/span>)?<\/p><h1[^>]*>([^<]+)/).slice(1), slug === 'website' ? 'we-site' : slug === 'choiceready' ? 'cr-list' : h.match(/\/img\/([a-z-]+)\.webp/)[1]];
}
(async () => {
  fs.mkdirSync(out + '/og', { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [k, [name, line, shot]] of Object.entries(pages)) {
    await p.setContent(`<style>@font-face{font-family:N;src:url(${url('fonts/newsreader.woff2')});font-weight:200 800}body{margin:0;width:1200px;height:630px;background:#21483D;color:#F7F5EE;font-family:N;overflow:hidden;position:relative}
      h1{font:600 38px N;margin:0;position:absolute;left:64px;top:56px}p{font:500 66px/1.04 N;letter-spacing:-.02em;margin:0;position:absolute;left:64px;top:170px;width:520px}span{position:absolute;left:64px;bottom:52px;font:500 28px N;color:#CBD8CF}img{position:absolute;left:640px;top:120px;width:820px;border-radius:10px 0 0 0;box-shadow:0 20px 60px #0006}</style>
      <h1>${name}</h1><p${line.length > 60 ? ' style="font-size:52px"' : ''}>${line}</p><span>seansolves.com</span><img src="${url(`img/${shot}.webp`)}">`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120);
    await p.screenshot({ path: `${out}/og/${k}.png` });
  }
  await b.close();
})();
