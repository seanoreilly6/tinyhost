# tinyhost

Hosts static websites from this repo on one small server. No terminal needed.

- **Add a site:** create `sites/yourdomain.com/index.html`.
- **Update a site:** edit its files. Changes on `main` go live within a minute.
- **Undo:** revert the commit.

## Setup (once)

1. Create an Ubuntu 24.04 server with your cloud provider, with ports 80 and
   443 open, and paste `setup.sh` into the "user data" or "startup script" box.
   If this repo is private, first put a read-only GitHub token in its `REPO` line.
2. Point your domain's DNS A record at the server's IP address.

## seansolves.com

The pages are built from `src/seansolves`. Edit the words in `content.py` or
`build.py`, run `python3 src/seansolves/build.py`, and commit the result.
`files.py` makes the downloads, `shots.js` the screenshots and `og.js` the sharing pictures.
