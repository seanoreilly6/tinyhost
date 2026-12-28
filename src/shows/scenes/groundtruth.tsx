import { Button, Stage, Window, type Act } from '../kit'
import './look.css'
import './groundtruth.css'

// Survey answers become a summary, with what it can't show beside it.
// "Back to results" is how the loop resets.
type S = { page: 'results' | 'summary' }
const QS: [string, [string, number, string][]][] = [
  ['Worry about food, last month', [['Rarely', 38, '15'], ['Sometimes', 38, '15'], ['Never', 13, '5'], ['Often', 13, '5']]],
  ['Worry about food, before', [['Often', 50, '20'], ['Sometimes', 25, '10'], ['Always', 25, '10']]],
]
async function script(a: Act<S>) {
  await a.wait(1500)
  a.mark('read')
  await a.click({ at: 'go', x: 0.88, y: 0.72 })
  await a.set({ page: 'summary' })
  await a.wait(900)
  await a.move({ at: 'back', x: 1.5, y: 0.6 })
  await a.wait(4300)
  a.mark('back')
  await a.click({ at: 'back', x: 0.9, y: 0.7 })
  await a.set({ page: 'results' })
  await a.wait(500)
  await a.move(a.layout === 'wide' ? { x: 300, y: 334 } : { x: 200, y: 291 })
  await a.wait(400)
}
export function Groundtruth() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look gt" initial={{ page: 'results' }} poster={{ page: 'summary' }} script={script}
      cursor={{ at: { wide: { x: 300, y: 334 }, compact: { x: 200, y: 291 } } }}>
      {(s, _r, layout) => (
        <Window className="front gt-win">
          <div className="gt-bar"><span className="gt-serif">Groundtruth</span></div>
          <div className="pg-box">
            <div className="pg gt-page" data-on={s.page === 'results' || undefined}>
              <div className="gt-top"><span className="gt-n"><b className="gt-serif">40</b> responses</span><Button size="large" className="gt-go" data-target="go">{layout === 'wide' ? 'Interpret the results' : 'Interpret'}</Button></div>
              {QS.map(([q, rows]) => (
                <div key={q} className="gt-card"><div className="gt-q">{q}</div>
                  {rows.map(([n, p, c]) => <div key={n} className="gt-row"><span>{n}</span><i><u style={{ width: `${p}%` }} /></i><em>{p}% ({c})</em></div>)}
                </div>
              ))}
            </div>
            <div className="pg gt-page" data-on={s.page === 'summary' || undefined}>
              <div className="gt-back" data-target="back">← Back to results</div>
              <div className="gt-card gt-sum"><div className="gt-k">In plain language</div>Most people who answered worry about food less often than before.</div>
              <div className="gt-dark"><div className="gt-k">What this can’t tell you</div>{['That the pantry caused the change.', 'How people who left feel.'].map((t) => <div key={t} className="gt-li">{t}</div>)}</div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
