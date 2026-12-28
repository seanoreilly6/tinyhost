import { Bar, Button, Collapse, Stage, Window, type Act } from '../kit'
import './look.css'
import './review.css'

// Two people review one document, and it goes into the audit file. Reopening
// the review is how the loop resets.
type S = { two: boolean; filed: boolean }
async function script(a: Act<S>) {
  await a.wait(1300)
  a.mark('approve')
  await a.click({ at: 'go', x: 0.88, y: 0.72 })
  await a.set({ two: true })
  await a.wait(500)
  await a.set({ filed: true })
  await a.wait(500)
  await a.move({ at: 'go', x: -0.9, y: 2.4 })
  await a.wait(3700)
  a.mark('reopen')
  await a.click({ at: 'go', x: 0.88, y: 0.72 })
  await a.set({ filed: false })
  await a.wait(90)
  await a.set({ two: false })
  await a.wait(700)
  await a.move({ at: 'go', x: 0.7, y: 2.4 })
  await a.wait(300)
}
export function Review() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look rv" initial={{ two: false, filed: false }} poster={{ two: true, filed: true }} script={script}
      cursor={{ at: { wide: { x: 440, y: 350 }, compact: { x: 290, y: 255 } } }}>
      {(s, _r, layout) => (
        <Window className="front rv-win">
          <div className="appbar"><span className="cap">ChoiceReady</span></div>
          <div className="rv-page">
            <div className="rv-doc"><div className="rv-bill"><div className="rv-head">Gas bill</div><Bar w={90} h={6} tone={3} /><Bar w={120} h={5} tone={2} /><Bar w={104} h={5} tone={2} /><Bar w={64} h={5} tone={2} /><div className="rv-sp" /><Bar w={112} h={5} tone={2} /><Bar w={84} h={5} tone={2} /></div></div>
            <div className="rv-side">
              <div className="cap rv-h">Proof of residency</div>
              {[['First review', 'Riley', true], ['Second review', 'Robin', s.two]].map(([t, who, ok]) => (
                <div key={String(t)} className="rv-r" data-ok={ok || undefined}><span className="rv-tick"><svg viewBox="0 0 16 16" aria-hidden><path d="M4 8.5l2.8 2.8L12 5.5" /></svg></span><div><div className="rv-t">{t}</div><div className="rv-m">{ok ? `Approved by ${who}` : `Waiting for ${who}`}</div></div></div>
              ))}
              <Button size="large" variant={s.two ? 'secondary' : 'primary'} data-target="go" className="rv-go">{s.two ? 'Reopen' : 'Approve'}</Button>
              <Collapse open={s.filed} reveal="drop"><div className="rv-file"><b>In the audit file</b>{layout === 'wide' ? 'Document, both decisions and the reason.' : 'With both decisions.'}</div></Collapse>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
