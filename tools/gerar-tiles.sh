#!/usr/bin/env bash
# Gera os panoramas em tiles multirresolução para o Photo Sphere Viewer.
#
# Uso: tools/gerar-tiles.sh <pasta-dos-masters-jpg>
#
# Entrada: JPEG equirretangular 8000x4000 (2:1) por ambiente, gerado a partir dos
# TIFF 16 bits originais com:
#   convert "arquivo.tif[0]" -depth 8 -strip -quality 95 -sampling-factor 4:4:4 master.jpg
#
# Saída, para cada ambiente, em panoramas/<id>/:
#   base.jpg        2048x1024, carregada primeiro (abre rápido)
#   thumb.jpg       480x240, miniatura da galeria
#   tiles/0/*.jpg   2000x1000 em 4x2 tiles de 500 px
#   tiles/1/*.jpg   4000x2000 em 8x4 tiles
#   tiles/2/*.jpg   8000x4000 em 16x8 tiles (resolução máxima)
set -euo pipefail

SRC="${1:?informe a pasta dos masters}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/panoramas"
QUALITY="${QUALITY:-88}"
JOBS="${JOBS:-6}"

# nome do arquivo master -> id usado no site
declare -A IDS=(
  ["01.Externa Pórtico"]="01-portico"
  ["02.Externa Placa Museu"]="02-placa"
  ["03.Externa Museu"]="03-fachada"
  ["04.Recepção"]="04-recepcao"
  ["05.Sala Inicio Base Genética"]="05-base-genetica"
  ["06.Sala os Visionários"]="06-visionarios"
  ["07.Sala Linha do Tempo Local 1"]="07-linha-do-tempo-1"
  ["07.Sala Linha do Tempo Local 2"]="07-linha-do-tempo-2"
  ["08.Os Mascates"]="08-mascates"
  ["09.Sala Dono do Olho Local 1"]="09-dono-do-olho-1"
  ["09.Sala Dono do Olho Local 2"]="09-dono-do-olho-2"
  ["09.Sala Dono do Olho Local 3"]="09-dono-do-olho-3"
  ["10.Sala Geoparque Local 1"]="10-geoparque-1"
  ["10.Sala Geoparque Local 2"]="10-geoparque-2"
)

processa() {
  local src="$1" dst="$2" q="$3"
  local enc=(-strip -interlace JPEG -sampling-factor 4:4:4 -quality "$q")
  rm -rf "$dst" && mkdir -p "$dst/tiles/0" "$dst/tiles/1" "$dst/tiles/2"
  convert "$src" -resize 2048x1024! -quality 82 -strip -interlace JPEG "$dst/base.jpg"
  convert "$src" -resize 480x240! -quality 80 -strip "$dst/thumb.jpg"
  local level=0
  for w in 2000 4000 8000; do
    convert "$src" -resize "${w}x$((w / 2))!" -crop 500x500 \
      -set filename:t '%[fx:page.x/500]_%[fx:page.y/500]' +repage \
      "${enc[@]}" "$dst/tiles/$level/%[filename:t].jpg"
    level=$((level + 1))
  done
  echo "ok $(basename "$dst")"
}
export -f processa

for name in "${!IDS[@]}"; do
  f="$SRC/$name.jpg"
  [[ -f "$f" ]] || { echo "faltando: $f" >&2; exit 1; }
  printf '%s\0%s\0' "$f" "$OUT/${IDS[$name]}"
done | xargs -0 -n 2 -P "$JOBS" bash -c 'processa "$1" "$2" '"$QUALITY" _

du -sh "$OUT"
