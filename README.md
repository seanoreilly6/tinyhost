# tinyhost

Host static websites on your own server. Needs an Ubuntu 24.04 server you can
SSH into as root, with ports 80 and 443 open.

    export SERVER=root@1.2.3.4

    ./host setup                          # once per server; replaces its Caddyfile
    ./host deploy ./my-site example.com   # publish a folder
    ./host rollback example.com           # go back one version
    ./host list                           # show sites

Point the domain's DNS A record at the server before you visit it. HTTPS is
automatic. `.git` and `.env*` files are never uploaded.

Each deploy is a folder in `/srv/sites/<domain>/`, and `current` links to the
live one.
