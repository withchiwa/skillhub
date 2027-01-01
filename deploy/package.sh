#!/bin/sh
# Packs a release into dist/. Build these first:
#
#   (cd platform && npm run build && cargo build --release --locked)
set -eu
cd "$(dirname "$0")/.."

name=skill-hub
folder=$name-$(deploy/version.sh)-linux-$(uname -m)

[ -f platform/public/build/manifest.json ] || {
    echo 'platform/public/build is missing.' >&2
    exit 1
}

rm -rf "dist/$folder"
mkdir -p "dist/$folder/resources"
install -m 755 "${CARGO_TARGET_DIR:-platform/target}/release/$name" deploy/install.sh deploy/import.sh "dist/$folder/"
cp deploy/$name*.service CHANGELOG.md "dist/$folder/"
cp docs/install.md "dist/$folder/README.md"
cp -R platform/public platform/lang "dist/$folder/"
cp -R platform/resources/views "dist/$folder/resources/"
rm -f "dist/$folder/public/hot"
tar --sort=name --owner=0 --group=0 --numeric-owner -C dist -czf "dist/$folder.tar.gz" "$folder"
echo "dist/$folder.tar.gz"
