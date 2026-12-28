// Takes each scene's opening frame for the still picture under it. With the site on port 8090: node stills.mjs, then turn the .png into .webp.
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright'), OUT = process.env.SHOTS || '../../sites/seansolves.com/img'
const b = await chromium.launch()
await Promise.all([...['choiceready', 'attendance', 'funnel', 'explorer', 'groundtruth', 'team-skills', 'compliance', 'pbis', 'act-prep', 'review'].map((n) => [n, 1100, 544]), ['analytics', 1240, 1112]].flatMap(([n, w, box]) => [[n, w, box, ''], [n, 390, 350, '-phone']]).map(async ([n, w, box, tail]) => {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 })
  await p.route('**/still', (r) => r.fulfill({ contentType: 'text/html', body: `<meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/shows.css"><style>.play,.ss-cursor,[class*=ss-cursor]{display:none!important}</style><div style="width:${box}px;margin:20px"><a class="shot${n === 'analytics' ? ' broad' : ''}" data-show="${n}" style="border:0;border-radius:0;box-shadow:none"><img src="/img/an-flagship.webp" alt=""></a></div><script src="/shows.js"></script>` }))
  await p.goto('http://127.0.0.1:8090/still'); await p.waitForTimeout(750)
  await p.locator('.shot').screenshot({ path: `${OUT}/show-${n}${tail}.png` }); await p.close()
}))
await b.close()
