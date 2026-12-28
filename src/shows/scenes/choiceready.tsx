import { Bar, Button, Check, Collapse, Phone, Roll, Stage, Swap, Window, type Act } from '../kit'
import './look.css'
import './choiceready.css'

// One missing document, start to finish: the family is asked, sends it from a
// phone, the school's record changes, two people review it, and the file is
// ready for the auditor. Layout, words and colors follow the real screens.
type S = { photo: boolean; send: 'pick' | 'send' | 'sent'; step: number; status: string; open: boolean; r: number; ready: boolean }
const START: S = { photo: false, send: 'pick', step: 2, status: 'Requested', open: false, r: 0, ready: false }
const DONE: S = { photo: true, send: 'sent', step: 5, status: 'Verified', open: true, r: 2, ready: true }
const LIST = [{ name: 'Hana Brooks', status: 'Verified' }, { name: 'Noah Reed', status: '' }, { name: 'Priya Shah', status: 'Verified' }, { name: 'Malik Ford', status: 'Verified' }]
const TONE: Record<string, string> = { Requested: 'amber', 'In review': 'blue', Verified: 'green' }
const STEPS = ['Application received', 'Documents needed', 'Documents submitted', 'Documents verified']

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
  await a.set({ status: 'In review', open: true })
  await a.wait(1300)
  await a.set({ r: 1 })
  await a.wait(900)
  await a.set({ r: 2 })
  await a.wait(600)
  a.mark('ready')
  await a.set({ status: 'Verified', step: 5 })
  await a.wait(500)
  await a.set({ ready: true })
  await a.wait(900)
  a.mark('done')
}

export function ChoiceReady() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look cr"
      initial={START} poster={DONE} script={script} cursor={{ at: { x: 420, y: 420 }, style: 'touch' }}>
      {(s, _rect, layout) => (<>
        <Window className="front cr-win">
          <div className="appbar"><span className="cap">ChoiceReady</span></div>
          <div className="cr-page">
            <div className="cap cr-h">Applications</div>
            <div className="cr-list">
              {(layout === 'compact' ? LIST.slice(1) : LIST).map((r) => {
                const me = !r.status, status = r.status || s.status
                return (
                  <div key={r.name} className="cr-item" data-hot={(me && s.open) || undefined}>
                    <div className="cr-row"><span className="cr-name">{r.name}</span><span className="cr-chip" data-tone={TONE[status]}><Roll variant="fade">{status}</Roll></span></div>
                    {me && <Collapse open={s.open}><div className="cr-revs">{(layout === 'wide' ? ['First review, Riley', 'Second review, Robin'] : ['Review 1', 'Review 2']).map((t, i) => <span key={t}><Check on={s.r > i} size={16} />{t}</span>)}</div></Collapse>}
                  </div>
                )
              })}
            </div>
          </div>
        </Window>
        <div className="cr-ready" data-on={s.ready || undefined}><b>Ready for the auditor</b><span>{layout === 'wide' ? 'Document and both reviews on file' : 'Both reviews on file'}</span></div>
        <Phone width={layout === 'compact' ? 200 : 236} frame="pro" dark className="cr-phone">
          <div className="cr-app">
            <div className="cr-top"><span className="cap">ChoiceReady</span></div>
            <div className="cr-body">
              <div className="cr-kid">Noah Reed</div>
              <div className="cr-say"><Swap id={s.step > 4 ? 'ok' : s.send === 'sent' ? 'done' : 'ask'}>
                <span className="cr-ask">{s.step > 4 ? 'All set. Nothing else to do.' : s.send === 'sent' ? 'Thank you. We have it.' : 'We need your proof of residency.'}</span>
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
