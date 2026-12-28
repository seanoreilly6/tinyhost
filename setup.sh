#!/bin/bash
# Paste into the "user data" / "startup script" box when creating an Ubuntu 24.04 server.
set -e
# Private repo? Use https://YOUR_READ_ONLY_TOKEN@github.com/seanoreilly6/tinyhost
REPO=https://github.com/seanoreilly6/tinyhost

apt-get update
apt-get install -y caddy git cron
git clone "$REPO" /srv/tinyhost
chmod 700 /srv/tinyhost/.git # keeps the token out of reach of the web server
cp /srv/tinyhost/Caddyfile /etc/caddy/Caddyfile
systemctl restart caddy
echo '* * * * * root git -C /srv/tinyhost pull -q --ff-only' > /etc/cron.d/tinyhost
