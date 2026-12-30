#!/bin/sh
# Why: CI needs gitleaks, and a downloaded binary that is not checked could
# be swapped for a hostile one. The version and checksum are pinned here.
# To update: change both values from the checksums file of the new release at
# https://github.com/gitleaks/gitleaks/releases
set -eu

version="8.30.1"
sha256="551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"
file="gitleaks_${version}_linux_x64.tar.gz"
bin="$HOME/.local/bin"

cd "$(mktemp -d)"
curl -fsSLO "https://github.com/gitleaks/gitleaks/releases/download/v${version}/${file}"
echo "${sha256}  ${file}" | sha256sum --check
mkdir -p "$bin"
tar -xzf "$file" -C "$bin" gitleaks
echo "$bin" >> "$GITHUB_PATH"
