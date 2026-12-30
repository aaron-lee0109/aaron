#!/bin/sh
# Download a pinned gitleaks release into .tools/ and verify its checksum.
set -eu
VERSION=8.30.1
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) PLATFORM=darwin_arm64 SHA=b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5 ;;
  Darwin-x86_64) PLATFORM=darwin_x64 SHA=dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709 ;;
  Linux-x86_64) PLATFORM=linux_x64 SHA=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb ;;
  *) echo "No pinned gitleaks for this machine" >&2; exit 1 ;;
esac
cd "$(dirname "$0")/.."
[ "$(.tools/gitleaks version 2>/dev/null || true)" = "$VERSION" ] && exit 0
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
curl -fsSL -o "$TMP/gitleaks.tar.gz" \
  "https://github.com/gitleaks/gitleaks/releases/download/v$VERSION/gitleaks_${VERSION}_$PLATFORM.tar.gz"
echo "$SHA  $TMP/gitleaks.tar.gz" | shasum -a 256 -c - >/dev/null
mkdir -p .tools
tar -xzf "$TMP/gitleaks.tar.gz" -C .tools gitleaks
echo "Installed gitleaks $VERSION in .tools/"
