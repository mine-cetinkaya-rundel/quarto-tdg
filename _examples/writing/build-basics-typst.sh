#!/bin/bash
# Build images/writing-basics-document-typst.png: the "Why I counted" section
# of _examples/mochi/markdown/mochi.qmd rendered with format: typst.
#
# The section is located from the PDF's text layout (pdftotext -bbox): the crop
# runs from the top of the "Why I counted" heading to just above the "Results"
# heading, then is trimmed to the content and padded like the other Typst
# screenshots (see screenshot-typst.sh).
#
# Run from anywhere:
#   bash _examples/writing/build-basics-typst.sh

set -e

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(cd "$SCRIPT_DIR/../.." && pwd)
SRC_DIR="$ROOT_DIR/_examples/mochi/markdown"
OUT="$ROOT_DIR/images/writing-basics-document-typst.png"
DENSITY=200

(cd "$SRC_DIR" && quarto render mochi.qmd --to typst)
PDF="$SRC_DIR/mochi.pdf"

# yMin (in points) of the first word of each heading
y_of() {
  pdftotext -f 1 -l 1 -bbox "$PDF" - |
    awk -v w="$1" -F'"' '$0 ~ ">" w "</word>" { print $4; exit }'
}
top=$(y_of "Why")
bottom=$(y_of "Results")
[ -n "$top" ] && [ -n "$bottom" ] || { echo "Could not find section headings in $PDF" >&2; exit 1; }

# Convert points to pixels at DENSITY, with a little room above the heading
crop=$(awk -v t="$top" -v b="$bottom" -v d="$DENSITY" 'BEGIN {
  s = d / 72; y = (t - 4) * s; h = (b - t) * s
  printf "%dx%d+0+%d", 612 * s, h, y
}')

magick -density "$DENSITY" "$PDF[0]" -background white -flatten \
  -crop "$crop" +repage -trim +repage \
  -bordercolor white -border 40 "$OUT"
echo "Saved $OUT"
