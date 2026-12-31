# Working on this repository

`Caddyfile`, `setup.sh` and `live.js` are the host. `sites/<domain>/` is what each domain serves. Pushing to `main` puts changes live within a minute, so work on a branch and show Sean before merging.

For seansolves.com, read `DESIGN.md` and `ANTI-SLOP.md` before changing words or styles. The pages in `sites/seansolves.com/` are the originals: nothing generates them. After a change run:

    python3 src/seansolves/versions.py
    python3 src/seansolves/check.py

This repository is public. Keep private notes, real student information and employer names out of it.

## Sean edits this site too

Sean edits pages, menus, pictures and design at seansolves.com/edit/, and each Publish is a commit on `main`. So always pull `main` before you start, change only what you came to change, and keep Sean's wording.

- The menu (`<header class="top">`) and footer are the same text on every page. Change them everywhere or nowhere.
- Save pages the way a browser writes them (`<!doctype html>`, then `outerHTML`), or the editor will list every page as changed.
- `theme.css` holds the choices made under Design. `style.css` is the default underneath.
- The editor's page frame must allow scripts, with a rule inside it that blocks the page's own. Safari ignores typing otherwise, and every iPhone browser uses Safari's engine.
- Short links live in `sites/seansolves.com/go/`, one small page each. The editor makes them.
- Changes set to go live later wait on `later/<time>` branches until `.github/workflows/later.yml` merges them. `draft/saved` is Sean's saved draft and `stuck/...` is a scheduled change that clashed. Leave them alone.
- `demos/website/` is built from the private website project (its `demo/` folder). Don't edit it here.
- `node src/seansolves/pictures.js` makes the pictures of the example school site, the audit package picture and the ChoiceReady overview PDF (`overview.html`). Rerun it when any of them changes.
- `node src/seansolves/pieces.js` cuts the real pieces of screens (`img/p-*.webp`) from the demos. If a demo’s numbers change, check the home page’s answers against them.
- `visits.js` counts visits as daily totals and sends them to the School Explorer project (`/api/visits`). If what it counts changes, the privacy page has to change with it.
