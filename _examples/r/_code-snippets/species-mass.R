species_mass <- penguins |>
  group_by(species) |>
  summarize(body_mass_g = mean(body_mass_g, na.rm = TRUE))
knitr::kable(species_mass, digits = 0)
