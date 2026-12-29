# Quality audit, December 28, 2026

**Checked:** all 19 pages of seansolves.com and `style.css`, before (`b58c60f`) and after the plain-writing pass. Demos and third-party files were left out.

## Scanners

Each was read before it was run. None can tell who wrote something.

| Check | Before | After |
|---|---|---|
| avoid-ai-design 0.7.0 | 29 (1 serious) | 20 (0 serious) |
| unslop-ui | 2, "minor tells" | 0, "clean" |
| Topicspot phrases | 0 | 0 |
| Topicspot type | 1 (Inter) | 0 |
| Topicspot punctuation | 397 | 154 |

## What's left, and why

- **"No visible keyboard focus," 19 times:** false. The scanner reads pages without the stylesheet, which sets a 3px outline. Tested with a keyboard.
- **Paper with rust:** kept. See `DESIGN.md`.
- **Punctuation:** page-title separators, ordinary full stops in sentences, and apostrophes inside scripts. Quotes in the text are now curly.
- **Not run:** Design Slop Cop's browser scan, and the avoid-ai-writing detector on the new copy. The earlier audit scored every page 0 with the second one, so it wouldn't have shown a difference.

## What changed

| | Before | After |
|---|---|---|
| Home heading | Less busywork. More mission. | Kept at Sean's request. The line under it now says what he builds and for whom. |
| Work heading | Real problems. Practical solutions. | How three school tools came about |
| Services heading | Three ways to work together | What you can hire me for |
| Contact heading | What isn't working as well as it should? | Talk to Sean |
| ChoiceReady | Less paperwork. More time welcoming families. | Collect and review Choice application documents |
| Groundtruth | Find out if the thing you are doing is actually helping. | Plan a small program evaluation and make sense of the results |
| Closing | The same line on 6 pages, another on 7 | A different next step on each page |
| Body font | Inter | Libre Franklin |

Also: About is a short story instead of a list of lessons, the lessons written for Sean in the Lab were removed, one-word steps say who does what, and the dark closing band is only on Home.

## Tests

Passed: seven widths from 320 to 1440px, 156 links, automated accessibility rules on every page, keyboard use of the menu and pictures, the contact draft in three ways, the calculator, and all seven tours.

School Analytics was added afterward, with its own demo and tour, and passed the same checks.

Later the same day, the Excel downloads and the Resources page were removed at Sean's request: he hadn't made them. Don't add downloads in his name that he hasn't made.

Not tested: screen readers, real devices, and a Lighthouse run.

## Waiting on Sean

Photos, what he's learned from the Lab projects, how quickly he replies to messages, and pilot terms.

# Visitor first, December 29, 2026

Sean asked for the site to move from what he builds to what organizations can do. The design, demos and scenes stayed. Home, Services, About and Work were rewritten, and Attendance, ChoiceReady, Compliance Tracker and the PBIS Tool got new openings. The headline stayed "More mission work." because Sean has chosen it more than once. The Lab no longer says School Explorer isn't public.

Passed: `check.py`, automated accessibility rules at 320, 768 and 1280px on every page, every internal link, the contact message, the home page's five questions and the ChoiceReady tour. Two sideways scrolls at 320px (Home and School Analytics) were fixed.
