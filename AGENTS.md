# Working on this repository

`Caddyfile`, `setup.sh` and `live.js` are the host. `sites/<domain>/` is what each domain serves. Pushing to `main` puts changes live within a minute, so work on a branch and show Sean before merging.

For seansolves.com, read `DESIGN.md` and `ANTI-SLOP.md` before changing words or styles. Edit `src/seansolves/`, never the generated pages, then run:

    python3 src/seansolves/build.py
    python3 src/seansolves/check.py

This repository is public. Keep private notes, real student information and employer names out of it.

## Sean's own edits

Sean can edit pages at seansolves.com/edit/. Each save commits straight to `main` and is recorded in `src/seansolves/edits.json`, which `build.py` puts back on top of the pages it makes. So always pull `main` before you start, never delete entries from that file, and if `build.py` prints "an edit no longer fits", carry Sean's wording into `content.py` or `build.py` before removing that entry.
