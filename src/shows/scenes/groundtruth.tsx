import { Stage, type Act } from '../kit'
import './look.css'
import './groundtruth.css'

// Forty answers become one page a funder can read. Slips gather into two
// counts, the finding is drawn from them, and the page says what it can't show.
type S = { sort: boolean; count: boolean; page: boolean; limit: boolean }
const START: S = { sort: false, count: false, page: false, limit: false }
const SLIPS: [string, number, number, number, 0 | 1][] = [['Often', 4, 10, -7, 0], ['Always', 37, 3, 5, 0], ['Rarely', 70, 12, -3, 1], ['Often', 18, 30, 6, 0], ['Sometimes', 54, 27, -5, 1], ['Never', 80, 36, 7, 1], ['Often', 3, 52, 3, 0], ['Rarely', 38, 50, -6, 1], ['Sometimes', 66, 58, 4, 0], ['Rarely', 20, 70, -4, 1], ['Always', 50, 74, 6, 0], ['Never', 78, 78, -5, 1]]
async function script(a: Act<S>) {
  await a.wait(1600)
  a.mark('sort')
  await a.set({ sort: true })
  await a.wait(1100)
  await a.set({ count: true })
  await a.wait(1500)
  a.mark('page')
  await a.set({ page: true })
  await a.wait(1700)
  await a.set({ limit: true })
  await a.wait(900)
  a.mark('done')
}
export function Groundtruth() {
  return (
    <Stage width={540} height={405} compact={{ below: 414, width: 350, height: 300 }} fill play="once" className="look gt" initial={START} poster={{ sort: true, count: true, page: true, limit: true }} script={script}>
      {(s, _r, layout) => (<>
        <div className="gt-q" data-off={s.page || undefined}>“How often did you worry about food?”</div>
        <div className="gt-heap">{SLIPS.map(([t, x, y, r, g], i) => <span key={i} className="gt-slip" style={s.sort ? { left: g ? '54%' : '8%', top: `${34 + (i % 6) * 2.2}%`, transform: `rotate(${(i % 3) - 1}deg)`, transitionDelay: `${i * 40}ms`, opacity: s.count ? 0 : 1 } : { left: `${x}%`, top: `${14 + y * .8}%`, transform: `rotate(${r}deg)`, transitionDelay: `${i * 30}ms` }}>{t}</span>)}</div>
        <div className="gt-tally" data-on={(s.count && !s.page) || undefined}>{[['Before', 30], ['Last month', 5]].map(([t, n]) => <div key={t}><div className="gt-t">{t}</div><div className="gt-num">{n}</div><div className="gt-of">of 40 often or always</div></div>)}</div>
        <div className="gt-page" data-on={s.page || undefined}>
          <div className="gt-k">Food pantry, spring survey</div>
          <div className="gt-hl">Fewer families worry about food</div>
          {[['Before', 30], ['Last month', 5]].map(([t, n]) => <div key={t} className="gt-row"><span>{t}</span><i><u style={{ width: s.page ? `${(Number(n) / 40) * 100}%` : 0 }} /></i><b>{layout === 'wide' ? `${n} of 40` : n}</b></div>)}
          <div className="gt-lim" data-on={s.limit || undefined}><b>What this can’t show</b>That the pantry caused the change.</div>
        </div>
      </>)}
    </Stage>
  )
}
