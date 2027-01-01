#!/bin/sh
# The version in Cargo.toml, which names the release.
sed -n 's/^version = "\(.*\)"$/\1/p' "$(dirname "$0")/../platform/Cargo.toml" | head -n 1
