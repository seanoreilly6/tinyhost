import { Button, Count, Roll, Stage, Window, type Act } from '../kit'
import './look.css'
import './compliance.css'

// The tool's own path: the dashboard, one requirement, Mark complete, and back,
// where the count has moved and what's left still shows its owner.
type S = { page: 'dash' | 'req'; done: boolean }
const ROWS = [
  { t: 'Fire safety: monthly fire drill', due: 'Dec 31', who: 'Kevin Brandt', st: 'Awaiting submission', tone: 'v' },
  { t: 'Monthly meal claims', due: 'Dec 30', who: 'Kevin Brandt', st: 'In progress', tone: 'b' },
  { t: 'Intent to Participate', due: 'Jan 10', who: 'Marcus Lee', st: 'In progress', tone: 'b' },
]
async function script(a: Act<S>) {
  await a.wait(1400)
  a.mark('open')
  await a.click({ at: 'row', x: 0.45, y: 0.6 })
  await a.set({ page: 'req' })
  await a.wait(1200)
  a.mark('complete')
  await a.click({ at: 'mark', x: 0.8, y: 0.65 })
  await a.set({ done: true })
  await a.wait(1100)
  a.mark('back')
  await a.click({ at: 'back', x: 0.8, y: 0.7 })
  await a.set({ page: 'dash' })
  await a.wait(1000)
  a.mark('done')
}
export function Compliance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look ct" initial={{ page: 'dash', done: false }} poster={{ page: 'dash', done: true }} script={script}
      cursor={{ at: { wide: { x: 330, y: 385 }, compact: { x: 220, y: 285 } } }}>
      {(s, _r, layout) => {
        const n = s.done && s.page === 'dash' ? 91 : 90, chip = <span className="ct-chip" data-tone={s.done ? 'g' : 'v'}><Roll variant="fade">{s.done ? 'Complete' : 'Awaiting submission'}</Roll></span>
        return (
          <Window className="front ct-win">
            <div className="pg-box">
              <div className="pg ct-page" data-on={s.page === 'dash' || undefined}>
                <div className="ct-card ct-prog">
                  <div><div className="ct-s">School-year progress</div><div className="ct-big"><Count value={n} /> <span>of 228 done</span></div></div>
                  <div className="ct-over">3 overdue{layout === 'wide' && ' items need attention'}</div>
                  <div className="ct-bar"><i style={{ width: `${(n / 228) * 100}%` }} /></div>
                </div>
                <div className="ct-card ct-list"><div className="ct-h">Coming due — next 30 days</div>
                  {ROWS.map((r, i) => <div key={r.t} className="ct-row" data-target={i ? undefined : 'row'}><div><div className="ct-t">{r.t}</div><div className="ct-m">Due {r.due} · Owner: {r.who}</div></div>{i ? layout === 'wide' && <span className="ct-chip" data-tone={r.tone}>{r.st}</span> : (layout === 'wide' || s.done) && chip}</div>)}
                </div>
              </div>
              <div className="pg ct-page" data-on={s.page === 'req' || undefined}>
                <div className="ct-back" data-target="back">← Dashboard</div>
                <div className="ct-card ct-req">{chip}
                  <div className="ct-rt">Fire safety: monthly fire drill</div><div className="ct-m">Conduct and record a fire drill each month.</div>
                  <dl><div><dt>Official deadline</dt><dd>Thu, Dec 31</dd></div><div><dt>Responsible</dt><dd>Kevin Brandt</dd></div></dl>
                  <Button size="large" variant={s.done ? 'secondary' : 'primary'} data-target="mark" className="ct-mark">{s.done ? 'Completed' : 'Mark complete'}</Button>
                </div>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
