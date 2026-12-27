#!/usr/bin/env bash
# Uso: ./build-release.sh 1.5.0.0
# Compila el plugin, arma el zip que descargará Jellyfin y muestra el MD5 para manifest.json.
set -e
VERSION="$1"
[ -z "$VERSION" ] && { echo "Uso: $0 <version>  (ej. 1.5.0.0)"; exit 1; }
dotnet publish -c Release -o out
cd out
zip -r "../PixPlus-${VERSION}.zip" . >/dev/null
cd ..
md5sum "PixPlus-${VERSION}.zip" | awk '{print "checksum (MD5): " $1}'
echo "Zip listo: PixPlus-${VERSION}.zip"
