#!/bin/bash
# Build the speaker view screenshot for the Presentations chapter.
#
# Renders _speaker-notes.qmd, opens Reveal's speaker view on the slide with
# notes (slide index 1), screenshots it, and pads it like the other slide
# images.
#
# Run from any directory:
#   ./_examples/presentations/giving-the-talk/build-speaker-view.sh
#
# Requirements: Node.js, Playwright (npm install playwright), ImageMagick

set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$DIR/../../.." && pwd)"
OUT="$ROOT/images/presentations-giving-the-talk-speaker-view.png"

cd "$DIR"
quarto render _speaker-notes.qmd --to revealjs
node screenshot-speaker-view.mjs _speaker-notes.html "$OUT" 1 1920 1080

pad_color=$(magick "$OUT" -format "%[pixel:p{%[fx:w-1],0}]" info:)
magick "$OUT" -bordercolor "$pad_color" -border 40 "$OUT"

echo "Saved $OUT"
