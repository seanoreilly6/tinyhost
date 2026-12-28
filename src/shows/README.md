# Moving scenes

Short animated scenes of three tools, built with [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) (MIT, by Benji Taylor; its kit is in `kit/`, without the company logos). Layout, words, type and numbers follow the real tools' demo screens.

| Scene | Where | Started from |
|---|---|---|
| ChoiceReady | Home slideshow, tool page | `device-pair` |
| Attendance | Home slideshow, tool page | `table-edit` |
| School Analytics | Home, large | `chart-scrub` |

`npm install`, `npm run build`, then `python3 ../seansolves/versions.py`. If an opening frame changes, run `node stills.mjs` and turn the pictures into `.webp`: each scene sits over a still of its first frame.

A picture becomes a scene with `<a class="shot" data-show="choiceready">`. Without scripts the still shows. With reduced motion the scene shows its result and doesn't move.

## Rehearsal

Filmed with Stageshow's `film.mjs --gate` at 1200 and 390 wide. The gate still reports six "kit override" lines, all the kit's own phone rules, because this site serves the kit and the scenes as one file. "touching" on the step numbers is the tick replacing the number. Also checked: Safari's engine (WebKitGTK), reduced motion, no scripts, layout shift. Not checked: a real phone.
