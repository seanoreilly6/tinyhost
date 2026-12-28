import { Button, Count, Roll, Stage, Window, type Act } from '../kit'
import './look.css'
import './compliance.css'

// Two requirements get finished, and the year's progress moves. Undo resets.
type S = { done: number }
const ROWS = [
  { t: 'Monthly fire drill', due: 'Dec 31', who: 'Sam Ortiz' },
  { t: 'Meal claims', due: 'Dec 30', who: 'Kevin Brandt' },
  { t: 'Intent to participate', due: 'Jan 10', who: 'Marcus Lee' },
]
async function script(a: Act<S>) {
  await a.wait(1100)
  a.mark('one')
  await a.click({ at: 'b0', x: 0.88, y: 0.72 })
  await a.set({ done: 1 })
  await a.wait(1100)
  await a.click({ at: 'b1', x: 0.88, y: 0.72 })
  await a.set({ done: 2 })
  await a.wait(700)
  await a.move({ at: 'undo', x: 1.4, y: 1.6 })
  await a.wait(2800)
  a.mark('undo')
  await a.click('undo')
  await a.set({ done: 0 })
  await a.wait(900)
  await a.move({ at: 'b2', x: 0.4, y: 1.9 })
  await a.wait(300)
}
export function Compliance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look ct" initial={{ done: 0 }} poster={{ done: 2 }} script={script}
      cursor={{ at: { wide: { x: 400, y: 390 }, compact: { x: 250, y: 285 } } }}>
      {(s) => (
        <Window className="front ct-win">
          <div className="ct-page">
            <div className="ct-card ct-prog">
              <div className="ct-line"><span className="ct-s">School-year progress</span><span className="ct-undo" data-show={s.done > 1 || undefined}><Button variant="tertiary" size="small" data-target="undo">Undo</Button></span></div>
              <div className="ct-big"><Count value={90 + s.done} /> <span>of 228 done</span></div>
              <div className="ct-bar"><i style={{ width: `${39.5 + s.done * 1.6}%` }} /></div>
            </div>
            <div className="ct-card ct-list"><div className="ct-h">Coming due</div>
              {ROWS.map((r, i) => {
                const ok = i < s.done
                return <div key={r.t} className="ct-row" data-ok={ok || undefined}><div><div className="ct-t">{r.t}</div><div className="ct-m">{r.who} · <Roll variant="fade">{ok ? 'Complete' : `Due ${r.due}`}</Roll></div></div><Button size="medium" variant={ok ? 'tertiary' : 'secondary'} data-target={`b${i}`}>{ok ? 'Done' : 'Mark done'}</Button></div>
              })}
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
