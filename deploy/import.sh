#!/bin/sh
# Copies the data of the SkillHub from before Laravel into the empty database of a new installation:
#
#   OLD_DATABASE_URL=postgres://… ./import.sh /opt/skill-hub
#
# It only reads the old database. Files that students handed in are not copied: put them from the old bucket into
# `submissions/` of the new one, under the same names.
set -eu

app=${1:-/opt/skill-hub}
fail() {
    printf 'import.sh: %s\n' "$1" >&2
    exit 1
}

[ -n "${OLD_DATABASE_URL:-}" ] || fail 'set OLD_DATABASE_URL to the address of the old database.'
[ -r "$app/.env" ] || fail "there is no installation in $app that you may read."
new=$(sed -n 's/^DATABASE_URL=//p' "$app/.env" | tail -n 1 | tr -d '"')
[ "$new" != "$OLD_DATABASE_URL" ] || fail 'the old and the new database are the same.'
program=${PROGRAM:-$app/skill-hub}

tables='users courses lessons enrollments course_bookmarks completions projects files submissions mentor_slots
    mentoring exchange_offers exchange_requests workshops workshop_registrations mentor_applications notifications
    audit_log'
wanted=
for table in $tables; do wanted="$wanted --table=public.$table"; done

echo '==> Reading the old data'
psql "$new" -qX -v ON_ERROR_STOP=1 -c 'drop schema if exists legacy cascade' -c 'create schema legacy' 2>/dev/null
# Only the lines that name a table are changed, never a row...
# shellcheck disable=SC2086
pg_dump "$OLD_DATABASE_URL" --no-owner --no-privileges --section=pre-data $wanted | sed 's/public\./legacy./g' |
    psql "$new" -qX -v ON_ERROR_STOP=1 -1 >/dev/null
# shellcheck disable=SC2086
pg_dump "$OLD_DATABASE_URL" --no-owner --no-privileges --section=data $wanted |
    sed -E '/^(COPY|SELECT pg_catalog\.setval\()/s/public\./legacy./g' | psql "$new" -qX -v ON_ERROR_STOP=1 -1 >/dev/null

echo '==> Copying it'
(cd "$app" && "$program" legacy:import)
psql "$new" -qX -v ON_ERROR_STOP=1 -c 'drop schema legacy cascade' 2>/dev/null
echo '==> Done. The old database was not changed.'
