import { Bar, Button, Check, Collapse, Phone, Roll, Stage, Swap, Window, type Act } from '../kit'
import './look.css'
import './choiceready.css'

// One missing document, start to finish: the family is asked, sends it from a
// phone, and the student moves through the school's Applications page (Waiting,
// First review, Second review, Done), then the audit sample is packaged. Layout,
// words and colors are the real screens'.
type At = 'waiting' | 'first' | 'second' | 'done'
type S = { photo: boolean; send: 'pick' | 'send' | 'sent'; step: number; at: At; audit: 0 | 1 | 2 }
const START: S = { photo: false, send: 'pick', step: 2, at: 'waiting', audit: 0 }
const DONE: S = { photo: true, send: 'sent', step: 7, at: 'done', audit: 2 }
const STEPS = ['Application received', 'Documents needed', 'Documents submitted', 'Initial review', 'Final review', 'Documents verified']

async function script(a: Act<S>) {
  await a.wait(1500)
  a.mark('photo')
  await a.click('send')
  await a.set({ photo: true })
  await a.wait(350)
  await a.set({ send: 'send' })
  await a.wait(1100)
  a.mark('send')
  await a.click('send')
  await a.set({ send: 'sent', step: 3 })
  await a.wait(500)
  a.mark('list')
  await a.set({ at: 'first', step: 4 })
  await a.wait(1700)
  await a.set({ at: 'second', step: 5 })
  await a.wait(1700)
  await a.set({ at: 'done', step: 7 })
  await a.wait(1900)
  a.mark('audit')
  await a.set({ audit: 1 })
  await a.wait(1500)
  await a.set({ audit: 2 })
  await a.wait(1100)
  a.mark('done')
}

const off = (at: At) => at === 'waiting' || at === 'done'

export function ChoiceReady() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look cr"
      initial={START} poster={DONE} script={script} cursor={{ at: { x: 420, y: 420 }, style: 'touch' }}>
      {(s, _rect, layout) => (<>
        <Window className="front cr-win">
          <div className="cr-bar"><b>Alder Hollow School</b><span>ChoiceReady</span></div>
          <div className="cr-page">
            <div className="cr-view cr-audit" data-on={s.audit > 0}>
              <div className="cr-h">Audit center</div>
              <div className="cr-sheet">
                <div className="cr-sel">2026–27 MPCP enrollment audit sample</div>
                <p className="cr-ok">✓ 5 selected applications</p><p className="cr-ok">✓ 5 matched</p>
                <Collapse open={s.audit === 2} reveal="drop"><div className="cr-pack"><b>Package v1</b><span className="cr-ok">✓ Ready</span></div></Collapse>
              </div>
            </div>
            <div className="cr-view" data-on={!s.audit}>
              <div className="cr-h">Applications</div>
              <div className="cr-sheet">
                <div className="cr-tabs"><span data-on={!off(s.at)}>Needs you <Roll>{String(off(s.at) ? 10 : 11)}</Roll></span><span data-on={s.at === 'waiting'}>Waiting <Roll>{String(s.at === 'waiting' ? 8 : 7)}</Roll></span><span data-on={s.at === 'done'}>Done <Roll>{String(s.at === 'done' ? 3 : 2)}</Roll></span></div>
                {(['waiting', 'done'] as At[]).map((k) => <Collapse key={k} open={s.at === k}><div className="cr-item">Noah Reed<small>{k === 'done' ? 'Verified in OAS' : 'Proof of residency'}</small></div></Collapse>)}
                <Collapse open={!off(s.at)}>
                  {([['second', 4, 'Second review'], ['first', 3, 'First review']] as [At, number, string][]).map(([k, n, title]) => (
                    <div key={k} className="cr-group">
                      <div className="cr-gh"><i><Roll>{String(s.at === k ? n + 1 : n)}</Roll></i>{title}</div>
                      <Collapse open={s.at === k}><div className="cr-item">Noah Reed<small>Proof of residency</small></div></Collapse>
                    </div>
                  ))}
                </Collapse>
              </div>
            </div>
          </div>
        </Window>
        <Phone width={layout === 'compact' ? 200 : 236} frame="pro" dark className="cr-phone">
          <div className="cr-app">
            <div className="cr-top"><span className="cap">ChoiceReady</span></div>
            <div className="cr-body">
              <div className="cr-kid">Noah Reed</div>
              <div className="cr-say"><Swap id={s.step > 6 ? 'ok' : s.send === 'sent' ? 'done' : 'ask'}>
                <span className="cr-ask">{s.step > 6 ? 'Documents verified' : s.send === 'sent' ? 'Documents submitted' : 'Waiting for proof of residency.'}</span>
              </Swap></div>
              <Collapse open={s.photo && s.step < 4} reveal="drop">
                <div className="cr-photo">
                  <div className="cr-bill"><Bar w={34} h={6} tone={4} /><Bar w={52} h={4} tone={2} /><Bar w={44} h={4} tone={2} /></div>
                  <span>Gas bill</span>
                </div>
              </Collapse>
              <Collapse open={s.step < 4}>
              <Button variant="primary" size="large" data-target="send" className="cr-send">
                {s.send === 'pick' ? 'Take a photo' : s.send === 'send' ? 'Submit document' : 'Submitted'}
              </Button>
              </Collapse>
              <div className="cr-steps">
                {STEPS.map((t, i) => (
                  <div key={t} className="cr-step" data-state={i + 1 < s.step ? 'done' : i + 1 === s.step ? 'now' : 'next'}>
                    <span className="cr-dot"><i>{i + 1}</i><Check on={i + 1 < s.step} size={28} /></span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Phone>
      </>)}
    </Stage>
  )
}
