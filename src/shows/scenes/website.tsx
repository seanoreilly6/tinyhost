import { Button, Stage, Window, type Act } from '../kit'
import './look.css'
import './website.css'

// Someone fixes a date right on the page and publishes it.
type S = { on: boolean; day: string; state: 'Live' | 'Draft saved'; toast: string }
async function script(a: Act<S>) {
  await a.wait(1200)
  a.mark('tap')
  await a.click({ at: 'day', x: 0.94, y: 0.6 })
  await a.set({ on: true })
  await a.wait(350)
  await a.set({ day: '' })
  await a.type('day', 'February 6')
  await a.set({ state: 'Draft saved' })
  await a.wait(500)
  a.mark('publish')
  await a.click({ at: 'go', x: 0.7, y: 0.7 })
  await a.set({ on: false, toast: 'Saved. It takes about a minute to appear on the site.' })
  await a.wait(1500)
  await a.set({ state: 'Live', toast: 'It’s live.' })
  await a.wait(500)
  a.mark('done')
}
export function Website() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look ws" initial={{ on: false, day: 'January 30', state: 'Live', toast: '' }} poster={{ on: false, day: 'February 6', state: 'Live', toast: 'It’s live.' }} script={script}
      cursor={{ at: { wide: { x: 420, y: 330 }, compact: { x: 280, y: 250 } } }}>
      {(s, _r, layout) => (
        <Window className="front ws-win">
          <div className="ws-bar"><span><b>Home <i>▾</i></b><em>{s.state}</em></span><span className="ws-r">{layout === 'wide' && <><span>Facts</span><span>Site</span><span>More</span></>}<Button className="ws-go" data-target="go">Publish</Button></span></div>
          <div className="ws-page">
            <div className="ws-top"><span className="ws-serif">Alder Hollow</span><span className="ws-nav">{layout === 'wide' && <><span>Admissions</span><span>Families</span></>}<b>Apply</b></span></div>
            <div className="ws-hero"><div className="ws-serif ws-h">Come and see it</div><p>Open houses at both campuses, 9 to 11 a.m.</p></div>
            <div className="ws-rows"><div className="ws-row"><b>River campus</b><span className="ws-day" data-target="day" data-on={s.on || undefined}>{s.day}{s.on && <u />}</span></div><div className="ws-row"><b>Hill campus</b><span className="ws-day">February 13</span></div></div>
          </div>
          <div className="ws-toast" data-on={s.toast ? '' : undefined} data-long={s.toast.length > 20 ? '' : undefined}>{s.toast || ' '}</div>
        </Window>
      )}
    </Stage>
  )
}
