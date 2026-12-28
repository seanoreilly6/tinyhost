# Working on this repository

`Caddyfile`, `setup.sh` and `live.js` are the host. `sites/<domain>/` is what each domain serves. Pushing to `main` puts changes live within a minute, so work on a branch and show Sean before merging.

For seansolves.com, read `DESIGN.md` and `ANTI-SLOP.md` before changing words or styles. Edit `src/seansolves/`, never the generated pages, then run:

    python3 src/seansolves/build.py
    python3 src/seansolves/check.py

This repository is public. Keep private notes, real student information and employer names out of it.
