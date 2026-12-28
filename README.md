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

Edit it at https://seansolves.com/edit/ (sign in with a GitHub key that can
write to this repository), or edit the pages in `sites/seansolves.com` directly.
`shots.js` takes the screenshots and `og.js` makes the sharing pictures.
