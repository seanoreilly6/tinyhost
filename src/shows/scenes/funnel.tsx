import { Collapse, Count, Segmented, Stage, Window, type Act } from '../kit'
import './look.css'
import './funnel.css'

// The analytics funnel at a small size: pick a grade, and the same question is
// answered for that grade. Numbers are the demo's own.
type S = { g: number }
const V = [[1138, 562, 387, 356], [275, 134, 91, 83]], NAMES = ['Applied', 'Offered a seat', 'Enrolled', 'Still here'], FILL = ['#82bbdb', '#3f98c9', '#02538a', '#0c3a54']
async function script(a: Act<S>) {
  await a.wait(1200)
  a.mark('pick')
  await a.click({ at: 'nine', x: 0.8, y: 0.75 })
  await a.set({ g: 1 })
  await a.wait(900)
  await a.move({ at: 'rows', x: 0.5, y: 0.9 })
  await a.wait(3900)
  a.mark('all')
  await a.click({ at: 'all', x: 0.85, y: 0.75 })
  await a.set({ g: 0 })
  await a.wait(1000)
  await a.move({ at: 'rows', x: 0.6, y: 0.8 })
  await a.wait(300)
}
export function Funnel() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look fn" initial={{ g: 0 }} poster={{ g: 1 }} script={script}
      cursor={{ at: { wide: { x: 320, y: 300 }, compact: { x: 220, y: 230 } } }}>
      {(s) => (
        <Window className="front fn-win">
          <div className="appbar"><span className="cap">School Analytics</span></div>
          <div className="fn-page"><div className="fn-card">
            <div className="fn-top"><span className="fn-q">Where do applicants stop?</span><Segmented items={['All grades', 'Grade 9']} value={s.g} targets={['all', 'nine']} /></div>
            <div data-target="rows">{NAMES.map((n, i) => <div key={n} className="fn-row"><span>{n}</span><i><u style={{ width: `${(V[s.g][i] / V[s.g][0]) * 100}%`, background: FILL[i], transitionDelay: `${i * 50}ms` }} /></i><b><Count value={V[s.g][i]} /></b></div>)}</div>
            <Collapse open={s.g === 1}><div className="fn-note"><b>43 of 134 offers were declined</b>, the most of any grade.</div></Collapse>
          </div></div>
        </Window>
      )}
    </Stage>
  )
}
