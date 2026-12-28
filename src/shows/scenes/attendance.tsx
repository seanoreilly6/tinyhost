import { Button, Collapse, Stage, Window, type Act } from '../kit'
import './look.css'
import './attendance.css'

// A dean opens the student with the most absences, sends the letter that's due,
// and the pathway records it. "Roster" goes back, which is how the loop resets.
type S = { page: 'roster' | 'student'; sent: boolean }
const START: S = { page: 'roster', sent: false }

const ROSTER = [
  { name: 'Stone, Sam', abs: 16, rate: '81.4%' },
  { name: 'Soto, Gia', abs: 13, rate: '84.9%' },
  { name: 'Harper, Wren', abs: 13, rate: '84.9%' },
  { name: 'Hale, Omar', abs: 12, rate: '86.0%' },
  { name: 'Marsh, Maya', abs: 11, rate: '87.2%' },
  { name: 'Cruz, Leo', abs: 9, rate: '89.5%' },
]
const STEPS = [
  { n: 5, what: 'Note home', when: 'Letter sent Sep 15' },
  { n: 12, what: 'Family meeting', when: 'Letter sent Oct 23' },
  { n: 16, what: 'Attendance contract', when: 'Letter sent today' },
]

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('open')
  await a.click({ at: 'row', x: 0.42, y: 0.6 })
  await a.set({ page: 'student' })
  await a.wait(1500)
  a.mark('send')
  await a.click({ at: 'send', x: 0.85, y: 0.7 })
  await a.set({ sent: true })
  await a.wait(700)
  await a.move({ at: 'student', x: 0.62, y: 0.3 })
  await a.wait(2600)
  a.mark('back')
  await a.click({ at: 'back', x: 0.9, y: 0.7 })
  await a.set({ page: 'roster' })
  await a.wait(450)
  await a.snap({ sent: false })
  await a.move({ at: 'row', x: 0.7, y: 2.6 })
  await a.wait(500)
}

export function Attendance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look at"
      initial={START} poster={{ page: 'student', sent: true }} script={script}
      cursor={{ at: { wide: { x: 380, y: 300 }, compact: { x: 250, y: 240 } } }}>
      {(s, _rect, layout) => (
        <Window className="front at-win">
          <div className="appbar"><span className="cap">Attendance</span></div>
          <div className="at-pages">
            <div className="at-page" data-on={s.page === 'roster' || undefined}>
              <div className="cap at-h">Attendance roster</div>
              <div className="at-table">
                <div className="at-tr at-th cap"><span>Student</span><span>Absences</span><span>Attendance</span></div>
                {ROSTER.map((r, i) => (
                  <div key={r.name} className="at-tr" data-target={i ? undefined : 'row'}>
                    <span className="at-name">{r.name}</span><span className="at-num">{r.abs}</span><span><b className="at-rate" data-low={i < 5 || undefined}>{r.rate}</b></span>
                  </div>
                ))}
              </div>
            </div>
            <div className="at-page" data-on={s.page === 'student' || undefined} data-target="student">
              <div className="at-back cap" data-target="back">← Roster</div>
              <div className="at-head"><div className="cap at-h">Sam Stone</div><div className="at-stat"><b>16</b> absences</div></div>
              <div className="at-path">
                {(layout === 'compact' ? STEPS.slice(1) : STEPS).map((p) => {
                  const last = p.n === 16, done = !last || s.sent
                  return (
                    <div key={p.n} className="at-step" data-done={done || undefined}>
                      <span className="at-dot">{p.n}</span>
                      <div className="at-text">
                        <div className="at-what">{p.what}</div>
                        <Collapse open={done}><div className="cap at-when">{p.when}</div></Collapse>
                      </div>
                      {last && <Button variant={s.sent ? 'secondary' : 'primary'} size="large" data-target="send" className="at-send">{s.sent ? 'Sent' : 'Send letter'}</Button>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
