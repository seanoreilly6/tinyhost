import { Button, Popover, Stage, Window, type Act } from '../kit'
import './look.css'
import './pbis.css'

// A teacher taps a student, says what they saw, and it's recorded. Undo resets.
type S = { sel: boolean; open: boolean; saved: boolean }
const START: S = { sel: false, open: false, saved: false }
const KIDS = ['Ana Alder', 'Max Alder', 'Hope Birch', 'Tess Birch', 'Otis Cedar', 'Vic Dogwood', 'Eli Elm', 'Lena Fir', 'Sam Ginkgo', 'Ben Hazel', 'Ian Ironwood', 'Pia Juniper']
const SAW = ['Helped another student', 'Showed perseverance', 'Took responsibility']
const HOT = 3
async function script(a: Act<S>) {
  await a.wait(1000)
  a.mark('tap')
  await a.click({ at: 'kid', x: 0.78, y: 0.78 })
  await a.set({ sel: true, open: true })
  await a.wait(1100)
  a.mark('pick')
  await a.click({ at: 'saw', x: 0.9, y: 0.6 })
  await a.set({ open: false })
  await a.wait(200)
  await a.set({ saved: true })
  await a.wait(500)
  await a.move({ at: 'undo', x: 1.3, y: -1.2 })
  await a.wait(2700)
  a.mark('undo')
  await a.click('undo')
  await a.set({ saved: false, sel: false })
  await a.wait(700)
  await a.move({ at: 'kid', x: 1.5, y: 1.4 })
  await a.wait(300)
}
export function Pbis() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look pb" initial={START} poster={{ sel: true, open: false, saved: true }} script={script}
      cursor={{ at: { wide: { x: 455, y: 300 }, compact: { x: 300, y: 240 } } }}>
      {(s, _r, layout) => (
        <Window className="front pb-win">
          <div className="pb-page">
            <div className="pb-top"><span className="pb-h">Algebra I</span><span className="pb-s">{layout === 'wide' ? '14 students' : ''}</span></div>
            <div className="pb-grid">
              {KIDS.map((k, i) => {
                const [f, l] = k.split(' '), me = i === (layout === 'wide' ? HOT : 1)
                return <div key={k} className="pb-kid" data-target={me ? 'kid' : undefined} data-sel={(me && s.sel) || undefined}><span className="pb-av">{f[0]}{l[0]}</span><span className="pb-n"><b>{f}</b> {l}</span>{me && <i className="pb-count" data-on={s.saved || undefined}>1</i>}</div>
              })}
            </div>
            <Popover show={s.open} origin="top right" className="pb-pop">
              <div className="pb-q">What did you see?</div>
              {SAW.map((t, i) => <div key={t} className="pb-saw" data-target={i ? undefined : 'saw'}>{t}</div>)}
            </Popover>
            <div className="pb-toast" data-on={s.saved || undefined}><span>{layout === 'wide' ? 'Tess helped another student' : 'Max helped a student'}</span><Button variant="tertiary" size="small" data-target="undo" className="pb-undo">Undo</Button></div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
