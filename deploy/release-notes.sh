#!/bin/sh
# What a release says on GitHub: its part of CHANGELOG.md, and how to install it.
set -eu
cd "$(dirname "$0")/.."

version=$(deploy/version.sh)
file=skill-hub-$version-linux-x86_64
changes=$(awk -v start="## $version -" 'index($0, start) == 1 { on = 1; next } /^## / { on = 0 } on' CHANGELOG.md)

[ -n "$changes" ] || {
    echo "CHANGELOG.md says nothing about $version." >&2
    exit 1
}

cat <<NOTES
$changes

## Install

On a server with systemd (Debian 13, Ubuntu 24.04, or newer), next to \`$file.tar.gz\` and \`SHA256SUMS\`:

\`\`\`shell
sha256sum --check --ignore-missing SHA256SUMS
tar -xzf $file.tar.gz
sudo ./$file/install.sh https://skillhub.example.com
\`\`\`

The archive holds the server and the website. Its \`README.md\` has every step.

## Upgrade

The same commands, without the address. They keep your settings and save a copy of the database first.
NOTES
