import { Check, Count, Stage, type Act } from '../kit'
import './look.css'
import './compliance.css'

// Who has what. As people finish their requirements, what's left, and whose it
// is, is all that stays bright.
type S = { done: number; end: boolean }
const PEOPLE = [
  { who: 'Sam Ortiz', items: ['Fire drill', 'Safety plan'] },
  { who: 'Kevin Brandt', items: ['Meal claims', 'Menu records'] },
  { who: 'Marcus Lee', items: ['Audit fee', 'Background checks', 'Intent to participate'] },
]
const ORDER = ['Fire drill', 'Meal claims', 'Audit fee', 'Safety plan', 'Menu records']
const SHORT: Record<string, string> = { 'Background checks': 'Checks', 'Intent to participate': 'Intent form' }

async function script(a: Act<S>) {
  await a.wait(1700)
  for (let i = 1; i <= ORDER.length; i++) {
    if (i === 1) a.mark('first')
    await a.set({ done: i })
    await a.wait(i < 3 ? 1000 : 650)
  }
  await a.wait(500)
  a.mark('left')
  await a.set({ end: true })
  await a.wait(900)
  a.mark('done')
}
export function Compliance() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look ct" initial={{ done: 0, end: false }} poster={{ done: 5, end: true }} script={script}>
      {(s, _r, layout) => {
        const ok = (t: string) => ORDER.indexOf(t) >= 0 && ORDER.indexOf(t) < s.done
        return (<>
          <div className="ct-top"><div className="ct-big"><Count value={7 - s.done} /></div><div className="ct-say"><div data-on={!s.end || undefined}>open requirements this month</div><div data-on={s.end || undefined}>{layout === 'wide' ? 'still open. Both are Marcus Lee’s, due January 10.' : 'still open. Both are Marcus Lee’s.'}</div></div></div>
          <div className="ct-cols">
            {PEOPLE.map((p) => {
              const left = p.items.filter((t) => !ok(t)).length
              return <div key={p.who} className="ct-col" data-clear={!left || undefined}><div className="ct-who">{layout === 'wide' ? p.who : p.who.split(' ')[0]}</div><div className="ct-n">{left ? `${left} open` : 'All done'}</div>{p.items.map((t) => <div key={t} className="ct-it" data-ok={ok(t) || undefined} data-late={(s.end && !ok(t)) || undefined}><Check on={ok(t)} size={layout === 'wide' ? 18 : 15} /><span>{layout === 'wide' ? t : SHORT[t] ?? t}</span></div>)}</div>
            })}
          </div>
        </>)
      }}
    </Stage>
  )
}
