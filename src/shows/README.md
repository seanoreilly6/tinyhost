# Moving scenes

Short animated scenes of every tool, built with [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) (MIT, by Benji Taylor; its kit is in `kit/`, without the company logos). Layout, words and type follow the real tools' screens. People and numbers are illustrative, except School Explorer: those are Wisconsin DPI's published results (`scenes/explorer-data.ts`).

One thing happens in each scene. They play on the home page, on each tool's page and on Work.

`npm install`, `npm run build`, then `python3 ../seansolves/versions.py`. If an opening frame changes, run `node stills.mjs` and turn the pictures into `.webp`: each scene sits over a still of its first frame.

A picture becomes a scene with `<a class="shot" data-show="choiceready">`. Without scripts the still shows. With reduced motion the scene shows its result and doesn't move.

## Rehearsal

Filmed with Stageshow's `film.mjs --gate` at 1200 and 390 wide. The gate still reports six "kit override" lines, all the kit's own phone rules, because this site serves the kit and the scenes as one file. "touching" on the step numbers is the tick replacing the number. Also checked: Safari's engine (WebKitGTK), reduced motion, no scripts, layout shift. Not checked: a real phone.
