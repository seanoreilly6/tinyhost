import { Button, Collapse, Count, Stage, type Act } from '../kit'
import './look.css'
import './attendance.css'

// Follow-up, not a report. The list says who comes first; the student's page
// says what has already gone home; the next letter goes out and the record
// keeps it. No browser frame: the timeline is the picture.
type S = { sel: boolean; sent: boolean; saved: boolean }
const START: S = { sel: false, sent: false, saved: false }
const LIST = [['Sam Stone', 16], ['Gia Soto', 13], ['Wren Harper', 13], ['Omar Hale', 12], ['Maya Marsh', 12], ['Leo Cruz', 9]] as const
const STEPS = [{ n: 5, what: 'Note home', when: 'Letter sent Sep 15' }, { n: 12, what: 'Family meeting', when: 'Letter sent Oct 23' }, { n: 16, what: 'Attendance contract', when: 'Letter sent today' }]

async function script(a: Act<S>) {
  await a.wait(1500)
  a.mark('open')
  await a.click({ at: 'sam', x: 0.72, y: 0.74 })
  await a.set({ sel: true })
  await a.wait(1900)
  a.mark('send')
  await a.click({ at: 'send', x: 0.86, y: 0.72 })
  await a.set({ sent: true })
  await a.wait(800)
  await a.set({ saved: true })
  await a.move({ at: 'pane', x: 0.93, y: 0.1 })
  await a.wait(900)
  a.mark('done')
}

export function Attendance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look at" initial={START}
      poster={{ sel: true, sent: true, saved: true }} script={script} cursor={{ at: { wide: { x: 330, y: 330 }, compact: { x: 250, y: 250 } } }}>
      {(s, _r, layout) => (<>
        <div className="at-list">
          <div className="at-big"><Count value={s.saved ? 27 : 28} /></div><div className="cap at-sub">{layout === 'wide' ? 'families to reach' : 'to reach'}</div>
          {LIST.map(([n, d], i) => <div key={n} className="at-kid" data-target={i ? undefined : 'sam'} data-on={(!i && s.sel) || undefined}><span>{layout === 'wide' ? n : n.split(' ')[0]}</span><b>{!i && s.saved ? '✓' : d}</b></div>)}
        </div>
        <div className="at-pane" data-target="pane">
          <div className="at-hint" data-off={s.sel || undefined}>Most absences first. Open one to see what has already gone home.</div>
          <div className="at-one" data-on={s.sel || undefined}>
            <div className="cap at-h">Sam Stone</div>
            <div className="at-line">{STEPS.map((p) => {
              const last = p.n === 16, ok = !last || s.sent
              return <div key={p.n} className="at-step" data-done={ok || undefined}><span className="at-dot">{p.n}</span><div className="at-text"><div className="at-what">{p.what}</div><Collapse open={ok}><div className="cap at-when">{p.when}</div></Collapse></div>{last && <Button size="large" variant={s.sent ? 'secondary' : 'primary'} data-target="send" className="at-send">{s.sent ? 'Sent' : 'Send letter'}</Button>}</div>
            })}
              <div className="at-step at-next" data-show={s.saved || undefined}><span className="at-dot">20</span><div className="at-text"><div className="at-what">{layout === 'wide' ? 'Next: meeting with leadership' : 'Next: leadership'}</div></div></div>
            </div>
          </div>
        </div>
      </>)}
    </Stage>
  )
}
