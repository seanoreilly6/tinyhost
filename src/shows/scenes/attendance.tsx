import { Button, Collapse, Stage, Window, type Act } from '../kit'
import './look.css'
import './attendance.css'

// The tool's own path: the Letters queue, the letter to review, then the
// student's page, where the pathway has recorded it. Words and layout are the real screens'.
type S = { page: 'queue' | 'letter' | 'student'; sent: boolean }
const QUEUE = [['Hale, Jonah', 5, '5 absences'], ['Soto, Gia', 12, '12 absences'], ['Stone, Milo', 5, '5 absences'], ['Vega, Cole', 5, '5 absences'], ['Harper, Wren', 12, '12 absences']] as const
const STEPS = [{ n: 5, what: 'Note home (email)', when: 'Letter sent Sep 15' }, { n: 12, what: 'Summer school / promotion meeting', short: 'Promotion meeting', when: 'Letter sent today' }, { n: 16, what: 'Attendance contract', when: '' }, { n: 20, what: 'Meeting with leadership', when: '' }]

async function script(a: Act<S>) {
  await a.wait(1300)
  a.mark('open')
  await a.click({ at: 'row', x: 0.6, y: 0.65 })
  await a.set({ page: 'letter' })
  await a.wait(1500)
  a.mark('send')
  await a.click({ at: 'send', x: 0.8, y: 0.65 })
  await a.set({ page: 'student' })
  await a.wait(600)
  await a.set({ sent: true })
  await a.move({ at: 'student', x: 0.85, y: 0.12 })
  await a.wait(800)
  a.mark('done')
}

export function Attendance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look at"
      initial={{ page: 'queue', sent: false }} poster={{ page: 'student', sent: true }} script={script} cursor={{ at: { wide: { x: 330, y: 372 }, compact: { x: 220, y: 280 } } }}>
      {(s, _rect, layout) => (
        <Window className="front at-win">
          <div className="appbar"><span className="cap">Attendance</span></div>
          <div className="at-pages">
            <div className="at-page" data-on={s.page !== 'student' || undefined}>
              <div className="at-head"><div className="cap at-h">Letters</div><div className="at-tab">Needs Sending <b>28</b></div></div>
              <div className="at-table">
                {QUEUE.map(([n, tier, t]) => (
                  <div key={n} className="at-tr"><span className="at-name">{n}</span><span className="at-tier"><b>{tier}</b>{layout === 'wide' && t}</span><Button size="medium" variant="secondary" className="at-rev" data-target={n === 'Soto, Gia' ? 'row' : undefined}>Review &amp; Send</Button></div>
                ))}
              </div>
            </div>
            <div className="at-page at-letter" data-on={s.page === 'letter' || undefined}>
              <div className="at-lh"><div><b>Review Letter — Soto, Gia</b><span>Absence · Tier 12 · 12 absences</span></div><Button size="medium" variant="primary" data-target="send" className="at-send">Send</Button></div>
              <div className="at-sheet"><div className="cap at-ls">Alder Hollow School</div><div className="at-lb"><b>Attendance Notice – 12 Absences</b><p>We are writing to inform you that Gia has accumulated 13 absences during the 2026-27 school year.</p><p>Please review the attendance pathway below to understand where Gia currently stands and what next steps may be required.</p></div></div>
            </div>
            <div className="at-page" data-on={s.page === 'student' || undefined} data-target="student">
              <div className="at-back cap">← Roster</div>
              <div className="at-head"><div className="cap at-h">Gia Soto</div><div className="at-stat"><b>13</b> absences</div></div>
              <div className="at-path">
                {(layout === 'compact' ? STEPS.slice(0, 3) : STEPS).map((p) => {
                  const done = p.n === 5 || (p.n === 12 && s.sent)
                  return <div key={p.n} className="at-step" data-done={done || undefined}><span className="at-dot">{p.n}</span><div className="at-text"><div className="cap at-abs">{p.n} absences{p.n === 12 && <i>Here</i>}</div><div className="at-what">{layout === 'compact' ? p.short ?? p.what : p.what}</div><Collapse open={done}><div className="cap at-when">{p.when}</div></Collapse></div></div>
                })}
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
