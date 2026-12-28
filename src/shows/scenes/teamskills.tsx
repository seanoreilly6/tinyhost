import { Stage, Window, type Act } from '../kit'
import './look.css'
import './teamskills.css'

// Sort the team by one strength, and the people who share it come together.
// Sorting by name again is how the loop resets.
type S = { by: 'name' | 'an' }
const TEAM: [string, number[]][] = [['Jo', [61, 44, 36, 86]], ['Lena', [40, 35, 84, 58]], ['Oscar', [47, 28, 79, 31]], ['Priya', [29, 55, 38, 92]], ['Rae', [88, 52, 41, 35]], ['Tomas', [81, 30, 62, 28]], ['Win', [34, 22, 91, 44]]]
const COLS = ['Strategic', 'Creative', 'Analytical', 'People'], INK = ['#5b7ba0', '#cb8a56', '#6b917c', '#b06a86']
const ORDER = [...TEAM.keys()].sort((x, y) => TEAM[y][1][2] - TEAM[x][1][2])
async function script(a: Act<S>) {
  await a.wait(1200)
  a.mark('sort')
  await a.click({ at: 'an', x: 0.5, y: 0.8 })
  await a.set({ by: 'an' })
  await a.wait(1100)
  await a.move({ at: 'rows', x: 0.36, y: 0.75 })
  await a.wait(3300)
  a.mark('back')
  await a.click({ at: 'person', x: 0.8, y: 0.75 })
  await a.set({ by: 'name' })
  await a.wait(1300)
  await a.move({ at: 'rows', x: 0.36, y: 0.62 })
  await a.wait(400)
}
export function TeamSkills() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill className="look tm" initial={{ by: 'name' }} poster={{ by: 'an' }} script={script}
      cursor={{ at: { wide: { x: 205, y: 300 }, compact: { x: 120, y: 220 } } }}>
      {(s) => (
        <Window className="front tm-win">
          <div className="tm-page">
            <div className="tm-h">Capability matrix</div>
            <div className="tm-card">
              <div className="tm-row tm-th"><span data-target="person" data-on={s.by === 'name' || undefined}>Person</span>{COLS.map((c, i) => <span key={c} data-target={i === 2 ? 'an' : undefined} data-on={(s.by === 'an' && i === 2) || undefined}><i style={{ background: INK[i] }} />{c}</span>)}</div>
              <div className="tm-rows" data-target="rows">
                {TEAM.map(([n, v], k) => {
                  const at = s.by === 'an' ? ORDER.indexOf(k) : k
                  return (
                    <div key={n} className="tm-row" style={{ transform: `translateY(${at * 100}%)`, transitionDelay: `${at * 35}ms` }}>
                      <span className="tm-n">{n}</span>
                      {v.map((x, i) => <span key={i}><b data-dim={(s.by === 'an' && i !== 2) || undefined} style={{ background: `color-mix(in srgb, ${INK[i]} ${20 + x * .85}%, #fff)`, color: x > 70 ? '#fff' : '#2c2a26' }}>{x}</b></span>)}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
