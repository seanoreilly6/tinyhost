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

- **Two main offers, everything else supports them.** ChoiceReady is the flagship product and School Websites the flagship service (December 30, 2026). Both sit in the menu. The other tools stay easy to find, but none gets a large home page section.
- Home: headline, the questions with their answers (it opens on Choice applications), ChoiceReady with the largest scene, School Websites shown as a full page and a phone, a compact list of the other tools with School Analytics first, one story with "Built from the inside", one question.
- ChoiceReady's page has to make sense to someone who has never heard of Sean Solves. Keep the state's own step visibly separate, and keep "built in today" apart from "before any real family document".
- ChoiceReady was built by Sean on their own, outside any school. Never write that it started at one.
- `src/seansolves/products.json` says what each product may claim. `check.py` fails if a page shows another status, or any price before `price_approved` is true. This repository is public, so proposed prices never go in it.
- Services opens with situations, then what can help. Work goes goal, what got in the way, a better way, what that makes possible, what isn't known. About goes why, what started it, how the work gets done, then Sean.
- Tools are grouped by the work they help with, each with its status beside it. No counts in the text.
- Say "illustrative data" for demos and "real state data" for School Explorer.
- Every tool has a moving scene (`src/shows`), drawn from its real screens. Each tells one short story, plays once, and stays on its result; the small button pauses or replays it. Sean asked for all of them to move. School Explorer's uses real, public data.
- The home page opens with records turning into an answer (`home.js`, `home.css`). Every fact in an answer must be visible in one of the records, and it stays labeled as an illustration. The records are the picture: no glows, particles or network diagrams.
- School Analytics’ chart (now on its own page) works its sentences out from the numbers in `data-d`. Never type in a finding by hand.
- A scene shows only what the tool does today. Its layout, words, buttons and statuses come from the demo's own screens; simplify by leaving things out, never by inventing a panel or a style. Sean asked for less artistic license.

## Layout

- Let the content decide the layout. Don't alternate bands to add variety.
- Real product screens carry the proof. Crop to the part being discussed, and say it's sample data.
- No stock or generated photos of people. Sean's own photos appear when `img/sean.webp`, `img/kyrgyzstan.webp` or `img/vermont.webp` exists.
- One main button per section. Status is information, not a badge.

## Accessibility

Aim for WCAG 2.2 AA: visible focus, a skip link, menus that close with Escape, one h1, and no sideways scrolling at 320px. Automated checks have passed. No one has done a full screen reader review.

## Alder Hollow

Every demo happens in one made-up place, so the tools read as one family. Keep it consistent:

- **Alder Hollow School**, K4–12, about 1,460 students, on two campuses: **River** and **Hill**. Nearby: **Alder Hollow Food Pantry** (Groundtruth) and **Alder Hollow Community Center** (Team Skills).
- **Staff:** Rosa Imani, head of school. Peter Oduya, River principal. Lena Marsh, Hill principal. Dana Park, dean of students, who also leads PBIS. Gloria Reyes, admissions. Marcus Lee, operations and compliance. Hannah Olsen, communications and the website. Priya Natarajan and Sam Ortiz review Choice applications and own some requirements. Kevin Brandt, Dana Whitfield, Tomas Alvarez and Ruth Kaminski also own requirements.
- **Students** keep the names they have in each demo. Choice families keep names like Missingdocs, which say what's wrong with the file.
- Say it's made up wherever it first appears. School Explorer is the exception: it shows real state data.
