# Regenerate images/website-social-card.png from index.html.
# Run from the project root: source("_examples/websites/social-card/screenshot.R")
library(chromote)

html <- normalizePath("_examples/websites/social-card/index.html")
out <- "images/website-social-card.png"

b <- ChromoteSession$new(width = 600, height = 600)
loaded <- b$Page$loadEventFired(wait_ = FALSE)
b$Page$navigate(paste0("file://", html), wait_ = FALSE)
b$wait_for(loaded)
# scale = 2 gives a retina-resolution image, matching other book screenshots
b$screenshot(out, selector = ".frame", scale = 2, show = FALSE)
b$close()
