import { Button, Stage, Window, type Act } from '../kit'
import { LINE, POINTS } from './explorer-data'
import './look.css'
import './explorer.css'

// Find one school among hundreds. Real, published results (explorer-data.ts).
type S = { q: string; typing: boolean; hot: boolean }
const START: S = { q: '', typing: false, hot: false }
const NAME = 'Hmong American Peace Academy', ME = { x: 0.82, y: 0.61 }

async function script(a: Act<S>) {
  await a.wait(1000)
  a.mark('find')
  await a.click({ at: 'field', x: 0.6, y: 0.5 })
  await a.set({ typing: true })
  await a.wait(250)
  await a.type('q', NAME, { interval: 42 })
  await a.wait(350)
  await a.set({ hot: true, typing: false })
  await a.wait(500)
  await a.move({ at: 'plot', x: 0.96, y: 0.06 })
  await a.wait(3700)
  a.mark('clear')
  await a.click('clear')
  await a.set({ hot: false, q: '' })
  await a.wait(900)
  await a.move({ at: 'plot', x: 0.7, y: 0.86 })
  await a.wait(300)
}

export function Explorer() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look ex" initial={START}
      poster={{ q: NAME, typing: false, hot: true }} script={script} cursor={{ at: { wide: { x: 390, y: 350 }, compact: { x: 250, y: 262 } } }}>
      {(s, _r, layout) => (
        <Window className="front ex-win">
          <div className="ex-page">
            <div className="ex-top">
              <span className="ex-h">Wisconsin schools</span>
              <span className="ex-field" data-target="field" data-cursor="ibeam" data-on={s.typing || undefined}>
                <span className={s.q ? 'ex-q' : 'ex-ph'}>{s.q || 'Find a school'}</span>
                <span className="ex-x" data-show={s.hot || undefined}><Button variant="tertiary" size="small" data-target="clear">Clear</Button></span>
              </span>
            </div>
            <div className="ex-card">
              <div className="ex-t">{layout === 'wide' ? 'Math results and family income' : 'Math and family income'}</div>
              <div className="ex-plot" data-target="plot" data-hot={s.hot || undefined}>
                {[0, 25, 50, 75].map((p) => <i key={p} className="ex-grid" style={{ bottom: `${p}%` }} />)}
                <svg className="ex-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={`M0 ${100 - LINE.a} L100 ${100 - LINE.a - LINE.b * 100}`} /></svg>
                {POINTS.map(([x, y, n, c], i) => <b key={i} className="ex-dot" data-c={c || undefined} style={{ left: `${x}%`, bottom: `${y}%`, width: 4 + Math.sqrt(n) * .32, height: 4 + Math.sqrt(n) * .32 }} />)}
                <b className="ex-me" style={{ left: `${ME.x * 100}%`, bottom: `${ME.y * 100}%` }} />
                <span className="ex-tag" style={{ left: `${ME.x * 100}%`, bottom: `${ME.y * 100}%` }}><strong>61% met the standard</strong><span>Nearly 40 points above the line</span></span>
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
