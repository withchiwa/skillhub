#!/bin/sh
# Installs SkillHub from this folder, or upgrades what an earlier run installed:
#
#   sudo ./install.sh https://skillhub.example.com
#
# Upgrades need no address. They keep the settings of the first run.
#
# For the first run, these may be set as well:
#
#   APP_KEY       The key of an earlier installation whose database this one takes over. Without it, a new one is made.
#   DATABASE_URL  A PostgreSQL database of your own. Without it, one is made on this server.
#   PORT          Where the server listens for the reverse proxy, 8000 by default.
set -eu
umask 027

name=skill-hub
app=/opt/$name
here=$(cd "$(dirname "$0")" && pwd)

say() { printf '==> %s\n' "$1"; }
fail() {
    printf 'install.sh: %s\n' "$1" >&2
    exit 1
}
in_app() { (cd "$app" && runuser -u "$name" -- "./$name" "$@"); }
setting() { sed -n "s/^$1=//p" "$app/.env" | tail -n 1 | tr -d '"'; }

[ "$(id -u)" = 0 ] || fail 'run this as root, for example with sudo.'
[ -d /run/systemd/system ] || fail 'this needs a Linux server that runs systemd.'
if [ -f "$app/.env" ]; then
    is_new=false
else
    is_new=true
    url=${1:-}
    case $url in
        http://?* | https://?*) ;;
        *) fail 'pass the address of the site, such as: ./install.sh https://skillhub.example.com' ;;
    esac
    say "Installing for $url"
fi

missing=
if $is_new; then
    command -v curl >/dev/null || missing="$missing curl"
    [ -n "${DATABASE_URL:-}" ] || [ -n "$(systemctl list-unit-files -q postgresql.service)" ] ||
        missing="$missing postgresql"
fi

if [ -n "$missing" ]; then
    command -v apt-get >/dev/null || fail "install these first:$missing"
    say "Installing$missing"
    apt-get update -q
    # shellcheck disable=SC2086
    DEBIAN_FRONTEND=noninteractive apt-get install -yq --no-install-recommends $missing
fi

"$here/$name" --version >/dev/null 2>&1 ||
    fail "this release does not run here. It needs x86_64 and glibc 2.39 or newer (Debian 13, Ubuntu 24.04)."

if $is_new; then
    if [ -z "${DATABASE_URL:-}" ]; then
        say 'Creating the database'
        systemctl enable -q --now postgresql
        password=$(od -An -N24 -tx1 /dev/urandom | tr -d ' \n')
        port=$(
            cd / && runuser -u postgres -- psql -qAt -v ON_ERROR_STOP=1 <<SQL
SELECT 'CREATE ROLE skillhub_web LOGIN'
    WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'skillhub_web') \gexec
ALTER ROLE skillhub_web PASSWORD '$password';
SELECT 'CREATE DATABASE skillhub_web OWNER skillhub_web'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'skillhub_web') \gexec
SHOW port;
SQL
        )
        DATABASE_URL=postgres://skillhub_web:$password@127.0.0.1:$port/skillhub_web
    fi

    id "$name" >/dev/null 2>&1 || useradd --system --user-group --home-dir "$app" --shell /usr/sbin/nologin "$name"
    install -d -g "$name" -m 750 "$app"
else
    case $(setting DATABASE_URL) in
        postgres://skillhub_web:*@127.0.0.1:*/skillhub_web)
            say "Keeping a copy of the database in $app/before-upgrade.sql.gz"
            (cd / && runuser -u postgres -- pg_dump skillhub_web) | gzip >"$app/before-upgrade.sql.gz.new"
            chmod 600 "$app/before-upgrade.sql.gz.new"
            mv "$app/before-upgrade.sql.gz.new" "$app/before-upgrade.sql.gz"
            ;;
    esac
fi

say "Copying the app to $app"
install -d -o "$name" -g "$name" -m 750 "$app/storage" "$app/storage/app" "$app/storage/logs"

for part in public resources lang; do
    rm -rf "$app/$part.new"
    cp -R "$here/$part" "$app/$part.new"
done

for part in public resources lang; do
    chown -R "root:$name" "$app/$part.new"
    chmod -R u=rwX,g=rX,o= "$app/$part.new"
    rm -rf "${app:?}/$part"
    mv "$app/$part.new" "$app/$part"
done

# A running program cannot be written over, only replaced...
install -g "$name" -m 750 "$here/$name" "$app/$name.new"
mv "$app/$name.new" "$app/$name"

if $is_new; then
    cat >"$app/.env.new" <<ENV
APP_NAME="SkillHub"
APP_ENV=production
APP_DEBUG=false
APP_KEY=${APP_KEY:-$("$app/$name" key:generate --show)}
APP_URL=${url%/}
APP_LOCALE=id
APP_FALLBACK_LOCALE=en

SERVER_HOST=127.0.0.1
SERVER_PORT=${PORT:-8000}
TRUSTED_PROXIES=127.0.0.1,::1

DATABASE_URL=$DATABASE_URL
SESSION_DRIVER=database
SESSION_LIFETIME=20160
CACHE_STORE=database
QUEUE_CONNECTION=database

# What students hand in stays on this server. For a bucket of Amazon S3 or a service like it, set this to s3.
FILESYSTEM_DISK=local
AWS_BUCKET=
AWS_DEFAULT_REGION=auto
AWS_ENDPOINT=
AWS_USE_PATH_STYLE_ENDPOINT=false
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# Registration and new passwords need email: enter your mail server, and set MAIL_MAILER=smtp
MAIL_MAILER=log
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=
MAIL_FROM_NAME="SkillHub"

# Only addresses of Indonesian campuses may register
CAMPUS_EMAIL_REQUIRED=true

# Optional: signing in with Google, and the invisible reCAPTCHA v2
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=

LOG_CHANNEL=stderr
LOG_LEVEL=info
ENV
    chown "root:$name" "$app/.env.new"
    chmod 640 "$app/.env.new"
    mv "$app/.env.new" "$app/.env"
fi

say 'Updating the database'
in_app migrate --force

say 'Starting'
install -m 644 "$here/$name"*.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q "$name" "$name-worker" "$name-scheduler"
systemctl restart "$name"
systemctl start "$name-worker" "$name-scheduler"

health=http://127.0.0.1:$(setting SERVER_PORT)/up
tries=0
until curl -fs -o /dev/null "$health"; do
    tries=$((tries + 1))
    [ "$tries" -lt 30 ] || fail "the server does not answer on $health. See: journalctl -u $name"
    sleep 1
done

if $is_new; then
    cat <<DONE

SkillHub is running on 127.0.0.1:$(setting SERVER_PORT).

1. Put HTTPS in front of it: Caddy, nginx, or a Cloudflare Tunnel. README.md shows each.
2. Enter your mail server in $app/.env, and restart: systemctl restart $name
3. Create the first administrator: cd $app && runuser -u $name -- ./$name admin:create
4. Add the classes that come with it: cd $app && runuser -u $name -- ./$name courses:install
5. Back up the database, $app/.env, and $app/storage, see README.md.
DONE
else
    say 'Upgraded'
fi
