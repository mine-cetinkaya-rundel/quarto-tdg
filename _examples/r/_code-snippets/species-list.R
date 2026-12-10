#| output: asis
counts <- table(penguins$species)
cat(paste0("- ", names(counts), ": ", counts, " penguins\n"), sep = "")
