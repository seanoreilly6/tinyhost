// Plays the scenes on the page. A figure marked <a class="shot" data-show="name"> holds a still picture;
// this lays the scene over it. Without scripts the picture stays. A visitor who prefers less motion gets
// the scene's result, standing still.
import { createRoot, type Root } from 'react-dom/client'
import type { ComponentType } from 'react'
import { ChoiceReady } from './scenes/choiceready'
import { Attendance } from './scenes/attendance'
import { Analytics } from './scenes/analytics'
import { Funnel } from './scenes/funnel'
import { Explorer } from './scenes/explorer'
import { Groundtruth } from './scenes/groundtruth'
import { TeamSkills } from './scenes/teamskills'
import { Compliance } from './scenes/compliance'
import { Pbis } from './scenes/pbis'
import { ActPrep } from './scenes/actprep'
import { Review } from './scenes/review'

const SCENES: Record<string, ComponentType> = { choiceready: ChoiceReady, attendance: Attendance, analytics: Analytics, funnel: Funnel, explorer: Explorer, groundtruth: Groundtruth, 'team-skills': TeamSkills, compliance: Compliance, pbis: Pbis, 'act-prep': ActPrep, review: Review }
const ICON = { pause: 'M3 2h2v8H3zM7 2h2v8H7z', play: 'M3 1.5l7 4.5-7 4.5z' }

function setUp(shot: HTMLElement) {
  const Scene = SCENES[shot.dataset.show ?? '']
  if (!Scene) return
  const layer = document.createElement('div')
  layer.className = 'show'
  layer.setAttribute('aria-hidden', 'true') // the picture underneath carries the description
  layer.inert = true
  shot.append(layer)
  let root: Root | null = null, seen = false, off = false
  const slides = shot.closest<HTMLElement>('.slides')
  // Leaving the screen, or stopping, takes the scene away; it starts from the top next time.
  const sync = () => {
    const on = seen && !off && slides?.dataset.paused !== 'true'
    if (on && !root) { root = createRoot(layer); root.render(<Scene />) }
    if (!on && root) { root.unmount(); root = null }
  }
  new IntersectionObserver((e) => { seen = e[0].isIntersecting && e[0].intersectionRatio > .35; sync() }, { threshold: [0, .35, .6] }).observe(shot)
  if (slides) { new MutationObserver(sync).observe(slides, { attributes: true, attributeFilter: ['data-paused'] }); return }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  // On its own, a scene that moves for longer than a few seconds needs a way to stop it.
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'play'
  const draw = () => { b.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${off ? ICON.play : ICON.pause}" fill="currentColor"/></svg>`; b.setAttribute('aria-label', off ? 'Play the animation' : 'Stop the animation') }
  b.onclick = () => { off = !off; draw(); sync() }
  draw()
  const box = document.createElement('div')
  box.className = 'show-box'
  shot.before(box); box.append(shot, b)
}

document.querySelectorAll<HTMLElement>('[data-show]').forEach(setUp)
