import { Bar, Button, Check, Collapse, Phone, Roll, Stage, Swap, Window, type Act } from '../kit'
import './look.css'
import './choiceready.css'

// One missing document, start to finish: the family is asked, sends it from a
// phone, and the school's list moves through both reviews to Verified, then the
// audit sample is packaged. Layout,
// words, colors and statuses are the real screens'.
type S = { photo: boolean; send: 'pick' | 'send' | 'sent'; step: number; status: string; audit: 0 | 1 | 2 }
const START: S = { photo: false, send: 'pick', step: 2, status: 'Requested', audit: 0 }
const DONE: S = { photo: true, send: 'sent', step: 7, status: 'Verified', audit: 2 }
const LIST = [{ name: 'Hana Brooks', status: 'Verified' }, { name: 'Noah Reed', status: '' }, { name: 'Priya Shah', status: 'Verified' }, { name: 'Malik Ford', status: 'Verified' }]
const TONE: Record<string, string> = { Requested: 'amber', 'First review needed': 'amber', 'Second review needed': 'amber', Verified: 'green' }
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
  await a.set({ status: 'First review needed', step: 4 })
  await a.wait(1700)
  await a.set({ status: 'Second review needed', step: 5 })
  await a.wait(1700)
  await a.set({ status: 'Verified', step: 7 })
  await a.wait(1900)
  a.mark('audit')
  await a.set({ audit: 1 })
  await a.wait(1500)
  await a.set({ audit: 2 })
  await a.wait(1100)
  a.mark('done')
}

export function ChoiceReady() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look cr"
      initial={START} poster={DONE} script={script} cursor={{ at: { x: 420, y: 420 }, style: 'touch' }}>
      {(s, _rect, layout) => (<>
        <Window className="front cr-win">
          <div className="appbar"><span className="cap">ChoiceReady</span></div>
          <div className="cr-page"><Swap id={s.audit ? 'audit' : 'list'} style={{ display: 'block', width: '100%' }}>
            {s.audit ? <div className="cr-audit">
              <div className="cap cr-h">Audit Center</div>
              <div className="cr-sel">2026–27 MPCP enrollment audit sample</div>
              <div className="cr-marks"><span className="cr-chip" data-tone="green">5 selected applications</span><span className="cr-chip" data-tone="green">5 matched</span></div>
              <Collapse open={s.audit === 2} reveal="drop"><div className="cr-pack"><b>Package v1</b><span className="cr-chip" data-tone="green">Ready</span></div></Collapse>
            </div> : <><div className="cap cr-h">Applications</div>
            <div className="cr-list">
              {(layout === 'compact' ? LIST.slice(1) : LIST).map((r) => {
                const me = !r.status, status = r.status || s.status
                return (
                  <div key={r.name} className="cr-item">
                    <div className="cr-row"><span className="cr-name">{r.name}</span><span className="cr-chip" data-tone={TONE[status]}><Roll variant="fade">{status}</Roll></span></div>
                  </div>
                )
              })}
            </div></>}
          </Swap></div>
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
