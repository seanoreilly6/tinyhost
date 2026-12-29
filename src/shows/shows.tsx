// Plays the scenes on the page. A figure marked <a class="shot" data-show="name"> holds a still picture;
// this lays the scene over it. Without scripts the picture stays. A visitor who prefers less motion gets
// the scene's result, standing still.
import { createRoot, type Root } from 'react-dom/client'
import type { ComponentType } from 'react'
import { clock } from './kit/clock'
import { ChoiceReady } from './scenes/choiceready'
import { Attendance } from './scenes/attendance'
import { Funnel } from './scenes/funnel'
import { Explorer } from './scenes/explorer'
import { Groundtruth } from './scenes/groundtruth'
import { TeamSkills } from './scenes/teamskills'
import { Compliance } from './scenes/compliance'
import { Pbis } from './scenes/pbis'
import { ActPrep } from './scenes/actprep'
import { Website } from './scenes/website'

const SCENES: Record<string, ComponentType> = { choiceready: ChoiceReady, attendance: Attendance, funnel: Funnel, explorer: Explorer, groundtruth: Groundtruth, 'team-skills': TeamSkills, compliance: Compliance, pbis: Pbis, 'act-prep': ActPrep, website: Website }
const ICON = { pause: 'M3 2h2v8H3zM7 2h2v8H7z', play: 'M3 1.5l7 4.5-7 4.5z', replay: 'M6 1.6a4.4 4.4 0 1 0 4.4 4.4H9a3 3 0 1 1-3-3v1.7l3-2.4L6 0z' }
const NEXT = 2600 // when several come into view together, they start this far apart
let lastStart = -NEXT, held = false
const buttons = new Set<() => void>()
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

function setUp(shot: HTMLElement) {
  const Scene = SCENES[shot.dataset.show ?? '']
  if (!Scene) return
  const layer = document.createElement('div')
  layer.className = 'show'
  layer.setAttribute('aria-hidden', 'true') // the picture underneath carries the description
  layer.inert = true
  shot.append(layer)
  const slides = shot.closest<HTMLElement>('.slides')
  let root: Root | null = null, done = false, wait = 0, draw = () => {}
  const end = () => { window.clearTimeout(wait); wait = 0; if (root) { root.unmount(); root = null } done = false; draw() }
  const begin = () => {
    window.clearTimeout(wait); wait = 0
    if (root) return
    lastStart = performance.now()
    root = createRoot(layer); root.render(<Scene />); draw()
  }
  // The scene says when it has reached its result, and stays there.
  new MutationObserver(() => { if (!done && layer.querySelector('[data-mark="done"]')) { done = true; draw() } }).observe(layer, { subtree: true, attributes: true, attributeFilter: ['data-mark'] })
  // Starts when half of it is in view. Leaves only once it is wholly out of view, and a finished one stays finished.
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= .5 && !root && !wait && slides?.dataset.paused !== 'true') {
      const gap = slides || calm ? 0 : Math.max(0, lastStart + NEXT - performance.now())
      if (!slides && !calm) lastStart = performance.now() + gap
      wait = window.setTimeout(begin, gap)
    } else if (!e.isIntersecting && (slides || !done)) end()
  }, { threshold: [0, .5] }).observe(shot)
  if (slides) { new MutationObserver(() => { if (slides.dataset.paused === 'true') end() }).observe(slides, { attributes: true, attributeFilter: ['data-paused'] }); return }
  if (calm) return
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'play'
  draw = () => {
    const now = done ? 'replay' : held ? 'play' : 'pause'
    b.hidden = !root
    b.dataset.now = now
    b.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${ICON[now]}" fill="currentColor"/></svg>`
    b.title = done ? 'Replay' : held ? 'Play' : 'Pause'
    b.setAttribute('aria-label', done ? 'Replay this animation' : held ? 'Play the animations' : 'Pause the animations')
  }
  buttons.add(() => draw())
  b.onclick = () => {
    if (done) { if (held) { held = false; clock.hold(false) } end(); begin() } else { held = !held; clock.hold(held) }
    buttons.forEach((d) => d())
  }
  draw()
  const box = document.createElement('div')
  box.className = 'show-box'
  shot.before(box); box.append(shot, b)
}

document.querySelectorAll<HTMLElement>('[data-show]').forEach(setUp)
