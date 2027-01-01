#!/bin/sh
# Installs a release on this machine and upgrades it again, to see that both work. Only for machines that are thrown away.
set -eu

folder=$1
name=skill-hub
app=/opt/$name
site=http://127.0.0.1:8000

in_app() { (cd "$app" && runuser -u "$name" -- "./$name" "$@"); }
sql() { (cd / && runuser -u postgres -- psql -qAt -v ON_ERROR_STOP=1 skillhub_web -c "$1"); }

check() {
    systemctl is-active "$name" "$name-worker" "$name-scheduler"
    curl -fsS -o /dev/null -w 'health %{http_code}\n' "$site/up"

    page=$(curl -fsS "$site/masuk")
    script=$(printf '%s' "$page" | grep -o '/build/assets/[^"]*\.js' | head -n 1)
    curl -fsS -o /dev/null -w "$script %{http_code}\n" "$site$script"
    [ "$(curl -sS -o /dev/null -w '%{redirect_url}' "$site/beranda")" = "$site/masuk" ]

    in_app schedule:run
}

"$folder/install.sh" "$site"
check
# The classes that come with it need somebody who owns them...
sql "insert into users (id, name, email, role, created_at, updated_at)
    values (gen_random_uuid(), 'Admin', 'admin@example.com', 'admin', now(), now())"
in_app courses:install
[ "$(sql 'select count(*) from courses')" = 26 ]
before=$(sha256sum "$app/.env")

"$folder/install.sh"
sleep 3
check
[ "$(sql 'select count(*) from courses')" = 26 ]
[ "$before" = "$(sha256sum "$app/.env")" ]
gzip -t "$app/before-upgrade.sql.gz"
[ "$(stat -c '%a %U %G' "$app/.env")" = "640 root $name" ]
echo 'Installed and upgraded.'
