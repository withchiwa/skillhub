#!/bin/sh
# Renews the certificate of the development site with the authority that the devices trust already.
set -eu
umask 077

folder=/etc/skillhub-dev
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

cat >"$work/names" <<'NAMES'
basicConstraints = critical, CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:dev.skillhub.id, DNS:vite.dev.skillhub.id
NAMES

openssl req -new -newkey rsa:2048 -nodes -subj '/CN=dev.skillhub.id' -keyout "$work/key" -out "$work/request" 2>/dev/null
openssl x509 -req -in "$work/request" -CA "$folder/ca.crt" -CAkey "$folder/ca.key" -CAserial "$folder/ca.srl" \
    -days 390 -sha256 -extfile "$work/names" -out "$work/crt" 2>/dev/null
openssl verify -CAfile "$folder/ca.crt" "$work/crt" >/dev/null
cat "$work/crt" "$folder/ca.crt" >"$work/chain"

install -m 644 "$work/chain" "$folder/tls/fullchain.pem"
install -m 600 "$work/key" "$folder/tls/privkey.pem"
openssl x509 -in "$folder/tls/fullchain.pem" -noout -enddate -ext subjectAltName
echo 'Reload nginx to use it: systemctl reload nginx'
