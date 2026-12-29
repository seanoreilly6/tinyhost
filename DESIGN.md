# seansolves.com design

**For:** heads of school, admissions directors, deans, operations leads and nonprofit directors. Many arrive on a phone.

**They should leave thinking:** this business understands what gets in our way, here is a better way to work, and I trust the person behind it.

**The visitor's work comes first.** Sean Solves is a founder-led practice, and Sean is the reason to trust it. Open with the visitor's problem and what gets easier. Introduce Sean once that's clear.

## Decisions

| Choice | Why |
|---|---|
| Newsreader headings, Libre Franklin body, both self-hosted (OFL) | Newsreader was kept: it reads like a journal, which suits someone who writes plainly. Libre Franklin replaced Inter in December 2026 after comparing Inter, Libre Franklin and Source Sans 3 at 15 and 17px in sentences, captions and form fields. It reads as easily as Inter, has more character, and the file is smaller (30 KB against 49). |
| Paper `#F7F5EE`, ink `#222B27`, evergreen `#21483D`, sage `#CBD8CF` | Sean asked for natural, earthy colors. Evergreen marks anything you can act on. |
| Rust `#BB603A` | Only for the joining lines, step numbers, the current page and keyboard focus. Never decoration. Scanners flag paper with rust as a common AI look. It's kept because Sean chose it and it carries meaning. |
| The joining lines | The logo's idea: several things becoming one. Use it only where the left side really does become the right side. |
| Status circles (full, half, open) | They always sit beside words, so they don't depend on color. |
| One dark band | Home page only, for its closing question. Other pages end with a next step on paper. |

Tokens are at the top of `sites/seansolves.com/style.css`. Text is at least 15px.

## Structure

- Home: headline and who it's for, the questions with their answers, three ways in (a problem, a tool, something free), School Analytics as the flagship, problems beside the tools that help, one story with "Built from the inside", one question.
- Services opens with situations, then what can help. Work goes goal, what got in the way, a better way, what that makes possible, what isn't known. About goes why, what started it, how the work gets done, then Sean.
- Tools are grouped by what someone can do with them today: free now, available, pilot, in development. No counts in the text.
- Say "illustrative data" for demos and "real state data" for School Explorer.
- Every tool has a moving scene (`src/shows`), drawn from its real screens. Each tells one short story, plays once, and stays on its result; the small button pauses or replays it. Sean asked for all of them to move. School Explorer's uses real, public data.
- The slideshow holds the tools that have no row of their own on the home page. Sean asked for no row of controls.
- The home page opens with records turning into an answer (`home.js`, `home.css`). Every fact in an answer must be visible in one of the records, and it stays labeled as an illustration. The records are the picture: no glows, particles or network diagrams.
- School Analytics on the home page works its sentences out from the numbers in `data-d`. Never type in a finding by hand.
- A scene shows only what the tool does today. Its layout, words, buttons and statuses come from the demo's own screens; simplify by leaving things out, never by inventing a panel or a style. Sean asked for less artistic license.

## Layout

- Let the content decide the layout. Don't alternate bands to add variety.
- Real product screens carry the proof. Crop to the part being discussed, and say it's sample data.
- No stock or generated photos of people. Sean's own photos appear when `img/sean.webp`, `img/kyrgyzstan.webp` or `img/vermont.webp` exists.
- One main button per section. Status is information, not a badge.

## Accessibility

Aim for WCAG 2.2 AA: visible focus, a skip link, menus that close with Escape, one h1, and no sideways scrolling at 320px. Automated checks have passed. No one has done a full screen reader review.
