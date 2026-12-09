# Figure and table examples

The examples in this directory are used in two chapters: `figures-tables.qmd` and `computational-output.qmd`.
Subdirectory names correspond to chapter topics (for example `captions/`, `position/`).
`_code-snippets/` holds the R and Python code that the chapters and the examples include with `{{< include >}}`.

## Screenshots

`generate-screenshots.R` renders the examples to `html` and captures parts of them with headless Chrome (`htmlshot()` in `R/htmlshot.R`).
Run it from the project root in an R session, so that the project's renv library is used:

```r
source("_examples/figures-tables/generate-screenshots.R")
```

The script regenerates every image in its list and overwrites the files in `images/`.
Review the changes with `git diff` before you commit them.

Do not render the examples with `quarto render` from the shell inside this directory.
That uses your global R library, not renv, and fails if packages such as `palmerpenguins` are missing.
The script uses `quarto::quarto_render()` for this reason.

### Add a screenshot

1. In the example document, wrap the part to capture in a fenced div with an ID, for example `::: {#sub-references}`.
   Do not use a `fig-` or `tbl-` prefix for this ID, because Quarto would make it a cross-reference.
2. Add a row to the `screenshots` table in `generate-screenshots.R`: the `file` (relative to this directory) and the `id`.
3. Run the script.
   The image is `images/figures-tables-{id}.png`.
4. In the chapter, give the figure the `.border` class (usually with `.p-3`) and `fig-alt` text.

By default the selector is `#id`, with no padding.
To capture a different element or to add padding, add a row to the `overrides` table.
`expand` is in CSS pixels, in the order top, right, bottom, left.
For example, `column-screen` captures only the figure cell and 70 px of text above and below it.

To also capture an example in dark mode, add its `id` to `dark_ids`.
The dark image is `images/figures-tables-{id}-dark.png`.
The example document must set both a light and a dark theme.

All screenshots use `width = 992` and `scale = 1`, to match the existing images.
If you change these values, regenerate all of the images, so that the text size is the same in all of them.

The script deletes the `*.html.md` files that the render makes (several examples set `keep-md: true`).
`*.html`, `*_files/`, and `*.html.md` are in `.gitignore`.

### Images from other sources

Not every `images/figures-tables-*` file comes from `generate-screenshots.R`:

- `figures-tables-panel-*.svg`: diagrams made by `layout/build-panel-diagrams.R`.
  Run `Rscript _examples/figures-tables/layout/build-panel-diagrams.R` from the project root.
- `figures-tables-caption-format.svg`, `figures-tables-cross-reference-form.svg`, and their `-edit` versions: hand-written SVGs.
  The `-edit` versions are copies with the rendered row changed to the custom values (`Sheet`, `Sh`, `roman`, `—`). Keep the template rows the same in both pairs.
  They use the background and fonts of the panel diagrams.
  Each shows the text as rendered, with a template row below it that has one pill per `crossref` option and a `␣` for each space.
  Each option has a color, used for its pill and for a highlight behind the part it controls.
  The colors are from the Okabe-Ito palette: `tbl-title` orange `#E69F00`, `tbl-labels` sky blue `#56B4E9`, `title-delim` reddish purple `#CC79A7`, `tbl-prefix` bluish green `#009E73`.
  These are the pill outlines. The pill fills and the highlights are tints of the same colors: `#F3C770`, `#BFE3F7`, `#E0A9C7`, `#7FCDB3`.
  The parts of the rendered text that options control are `#222`, including the cross-reference link. Text that the options do not control is `#888`.
  `tbl-labels` has a light fill and its neighbors have deeper fills, so that adjacent parts differ in lightness and stay distinct with color-vision deficiency and in grayscale.
  `tbl-labels` has the same color in both diagrams. `tbl-prefix` and `tbl-title` have different colors, because they are different options.
  The two have the same height and a 2:1 width ratio, so that they scale the same in a `layout="[2, 1]"` panel.
  The rendered text has fixed `textLength` values, so that the highlights fit in any font.
- `figures-tables-caption-format.jpeg`, `figures-tables-cross-reference-form.jpeg`, `figures-tables-caption-format-edit.png`: made by hand.
  They have no source document.

## Files that are not used for screenshots

- The `python.qmd` files are Python versions of the R examples.
  They are kept for reference; the screenshots use the R versions.
- `code-examples/` shows the R and Python versions of each figure side by side (`side-by-side.qmd`, with `{{< embed >}}`).
  It is for reference only.
