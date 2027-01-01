#!/bin/sh
# Baut die Website neu und legt die fertigen Seiten ins Hauptverzeichnis. Aufruf: sh _quelle/bauen.sh
set -e
W=$(cd "$(dirname "$0")/.." && pwd); T=${1:-$(mktemp -d)}
cp -r "$W/_quelle/." "$W/css" "$W/js" "$W/img" "$W/fonts" "$T/"
cd "$T" && python3 build.py && python3 audit.py | tail -1
cp -r "$T/dist/." "$W/"
