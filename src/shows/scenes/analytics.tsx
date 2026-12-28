import { Chip, Collapse, Count, Stage, Window, type Act } from '../kit'
import './look.css'
import './analytics.css'

// One click on a grade, and the funnel answers for that grade alone. The
// numbers are the demo's own. Clearing the filter is how it resets.
type S = { grade: boolean }
const ALL = [1138, 562, 387, 387, 356], NINE = [275, 134, 91, 91, 83]
const NAMES = ['Applied', 'Offered a seat', 'Accepted', 'Enrolled', 'Still here today']
const FILL = ['#82bbdb', '#3f98c9', '#007db1', '#02538a', '#0c3a54']
// still here, left, declined, waitlisted, withdrew, no decision
const GRADES: [string, number, number[]][] = [
  ['Grade 6', 97, [31, 2, 8, 6, 21, 32]], ['Grade 7', 51, [35, 0, 18, 5, 18, 24]], ['Grade 8', 63, [35, 3, 17, 17, 3, 25]],
  ['Grade 9', 275, [30, 3, 16, 9, 18, 24]], ['Grade 10', 62, [21, 0, 8, 10, 19, 42]], ['Grade 11', 46, [26, 0, 22, 11, 11, 30]], ['Grade 12', 22, [27, 5, 18, 0, 14, 36]],
]
const TONES = ['#007db1', '#3fb5b0', '#c96a3b', '#e6a42a', '#863a42', '#83848a']
const num = (n: number) => Math.round(n).toLocaleString('en-US')

async function script(a: Act<S>) {
  await a.wait(1100)
  a.mark('pick')
  await a.click({ at: 'nine', x: 0.62, y: 0.6 })
  await a.set({ grade: true })
  await a.wait(900)
  if (a.layout === 'wide') await a.move({ x: 560, y: 452 })
  await a.wait(4200)
  a.mark('clear')
  await a.click('clear')
  await a.set({ grade: false })
  await a.wait(1100)
  await a.move(a.layout === 'wide' ? { x: 690, y: 430 } : { x: 250, y: 300 })
  await a.wait(500)
}

export function Analytics() {
  return (
    <Stage width={1080} height={500} compact={{ below: 720, width: 350, height: 430 }} fill className="look an"
      initial={{ grade: false }} poster={{ grade: true }} script={script}
      cursor={{ at: { wide: { x: 690, y: 430 }, compact: { x: 250, y: 300 } } }}>
      {(s, _rect, layout) => {
        const v = s.grade ? NINE : ALL
        const funnel = (
          <div className="an-card an-funnel">
            <div className="an-q">Where do applicants stop?</div>
            <div className="an-t"><span>The funnel</span><Chip show={s.grade} remove="clear" gap={10} className="an-chip">Grade 9</Chip></div>
            {NAMES.map((n, i) => (
              <div key={n} className="an-row">
                <span className="an-n">{n}</span>
                <span className="an-track"><i style={{ width: `${(v[i] / v[0]) * 100}%`, background: FILL[i], transitionDelay: `${i * 50}ms` }} /></span>
                <span className="an-v"><Count value={v[i]} format={num} /></span>
              </div>
            ))}
            {layout === 'wide' && <Collapse open={s.grade}><div className="an-note"><b>43 of 134 offers were declined</b>, the most of any grade. A place to look first.</div></Collapse>}
          </div>
        )
        const grades = (
          <div className="an-card an-grades">
            <div className="an-q">How did each grade end?</div>
            <div className="an-t"><span>Outcome by grade</span></div>
            {(layout === 'compact' ? GRADES.slice(2, 5) : GRADES).map(([g, n, parts]) => (
              <div key={g} className="an-g" data-target={g === 'Grade 9' ? 'nine' : undefined} data-dim={(s.grade && g !== 'Grade 9') || undefined}>
                <span className="an-n">{g}</span>
                <span className="an-stack">{parts.map((p, i) => p > 0 && <i key={i} style={{ flexGrow: p, background: TONES[i] }} />)}</span>
                <span className="an-v">{n}</span>
              </div>
            ))}
          </div>
        )
        return (
          <Window className="front an-win">
            <div className="appbar"><span className="cap">School Analytics</span></div>
            <div className="an-page">{layout === 'compact' ? <>{grades}{funnel}</> : <>{funnel}{grades}</>}</div>
          </Window>
        )
      }}
    </Stage>
  )
}
