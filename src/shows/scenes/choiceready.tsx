import { Bar, Button, Check, Collapse, Phone, Roll, Stage, Swap, Window, type Act } from '../kit'
import './look.css'
import './choiceready.css'

// A parent sends one document from a phone, and the school's list changes by
// itself. The window and the phone are the two ends; the chip on Noah's row is
// the payoff. Layout, words and colors follow the real ChoiceReady screens.
type S = { photo: boolean; send: 'pick' | 'send' | 'sent'; step: number; status: 'Requested' | 'In review' }
const START: S = { photo: false, send: 'pick', step: 2, status: 'Requested' }
const DONE: S = { photo: true, send: 'sent', step: 4, status: 'In review' }

const LIST = [
  { name: 'Hana Brooks', status: 'In review' },
  { name: 'Noah Reed', status: '' },
  { name: 'Priya Shah', status: 'Verified' },
  { name: 'Ava Lane', status: 'Requested' },
  { name: 'Malik Ford', status: 'Verified' },
]
const TONE: Record<string, string> = { Requested: 'amber', 'In review': 'blue', Verified: 'green' }
const STEPS = ['Application received', 'Documents needed', 'Documents submitted', 'Initial review']

async function script(a: Act<S>) {
  await a.wait(1300)
  a.mark('photo')
  await a.click('send')
  await a.set({ photo: true })
  await a.wait(350)
  await a.set({ send: 'send' })
  await a.wait(1300)
  a.mark('send')
  await a.click('send')
  await a.set({ send: 'sent', step: 3 })
  await a.wait(450)
  a.mark('list')
  await a.set({ status: 'In review' })
  await a.wait(350)
  await a.set({ step: 4 })
  await a.wait(3400)
  a.mark('reset')
  await a.set({ status: 'Requested', step: 2 })
  await a.wait(90)
  await a.set({ send: 'pick' })
  await a.wait(90)
  await a.set({ photo: false })
  await a.wait(500)
}

export function ChoiceReady() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look cr"
      initial={START} poster={DONE} script={script} cursor={{ at: { x: 420, y: 420 }, style: 'touch' }}>
      {(s, _rect, layout) => (<>
        <Window className="front cr-win">
          <div className="appbar"><span className="cap">ChoiceReady</span></div>
          <div className="cr-page">
            <div className="cap cr-h">Applications</div>
            <div className="cr-list">
              {LIST.map((r) => {
                const status = r.status || s.status
                return (
                  <div key={r.name} className="cr-row" data-hot={(!r.status && s.status === 'In review') || undefined}>
                    <span className="cr-name">{r.name}</span>
                    <span className="cr-chip" data-tone={TONE[status]}><Roll variant="fade">{status}</Roll></span>
                  </div>
                )
              })}
            </div>
          </div>
        </Window>
        <Phone width={layout === 'compact' ? 200 : 236} frame="pro" dark className="cr-phone">
          <div className="cr-app">
            <div className="cr-top"><span className="cap">ChoiceReady</span></div>
            <div className="cr-body">
              <div className="cr-kid">Noah Reed</div>
              <div className="cr-say"><Swap id={s.send === 'sent' ? 'done' : 'ask'}>
                <span className="cr-ask">{s.send === 'sent' ? 'Thank you. We have it.' : 'We need your proof of residency.'}</span>
              </Swap></div>
              <Collapse open={s.photo} reveal="drop">
                <div className="cr-photo">
                  <div className="cr-bill"><Bar w={34} h={6} tone={4} /><Bar w={52} h={4} tone={2} /><Bar w={44} h={4} tone={2} /></div>
                  <span>Gas bill</span>
                </div>
              </Collapse>
              <Button variant="primary" size="large" data-target="send" className="cr-send">
                {s.send === 'pick' ? 'Take a photo' : s.send === 'send' ? 'Send to school' : 'Sent'}
              </Button>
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
