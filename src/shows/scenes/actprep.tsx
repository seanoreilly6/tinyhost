import { Button, Collapse, Stage, Window, type Act } from '../kit'
import './look.css'
import './actprep.css'

// A miss, and the likely reason for it. The math is right: leaving the 3
// undistributed gives 6.5. "Try again" resets.
type S = { pick: boolean; checked: boolean }
const START: S = { pick: false, checked: false }
const OPTS: [string, string][] = [['A', '-1'], ['B', '6.5'], ['C', '11']]
async function script(a: Act<S>) {
  await a.wait(1300)
  a.mark('pick')
  await a.click({ at: 'B', x: 0.6, y: 0.6 })
  await a.set({ pick: true })
  await a.wait(500)
  a.mark('check')
  await a.click({ at: 'go', x: 0.85, y: 0.7 })
  await a.set({ checked: true })
  await a.wait(700)
  await a.move({ at: 'go', x: 2, y: 0.6 })
  await a.wait(4300)
  a.mark('again')
  await a.click({ at: 'go', x: 0.88, y: 0.72 })
  await a.set({ checked: false, pick: false })
  await a.wait(800)
  await a.move({ at: 'go', x: 2.3, y: 0.4 })
  await a.wait(300)
}
export function ActPrep() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look ap" initial={START} poster={{ pick: true, checked: true }} script={script}
      cursor={{ at: { wide: { x: 380, y: 330 }, compact: { x: 250, y: 250 } } }}>
      {(s) => (
        <Window className="front ap-win">
          <div className="ap-page">
            <div className="ap-top"><span className="cap"><i />Math <em>/ Linear equations</em></span><Button size="medium" variant="primary" data-target="go" className="ap-go">{s.checked ? 'Try again' : 'Check answer'}</Button></div>
            <div className="ap-q">If 4(<i>x</i> − 3) = 2<i>x</i> + 10, what is <i>x</i>?</div>
            {OPTS.map(([k, v]) => {
              const st = s.checked ? (k === 'C' ? 'right' : k === 'B' ? 'wrong' : '') : s.pick && k === 'B' ? 'pick' : ''
              return <div key={k} className="ap-o" data-target={k} data-s={st || undefined}><b className="cap">{k}</b><span>{v}</span><em>{st === 'right' ? 'Correct answer' : st === 'wrong' ? 'Your answer' : ''}</em></div>
            })}
            <Collapse open={s.checked} reveal="drop"><div className="ap-why"><b>A common slip.</b> 4 times 3 is 12, so it’s 4<i>x</i> − 12.</div></Collapse>
          </div>
        </Window>
      )}
    </Stage>
  )
}
