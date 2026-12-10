#| label: fig-mass-flipper
#| fig-cap: Penguins with longer flippers tend to be heavier.
#| fig-alt: Scatterplot of body mass against flipper length for Adelie, Chinstrap, and Gentoo penguins, showing that penguins with longer flippers tend to be heavier.
#| fig-width: 6
#| fig-height: 4
#| warning: false
ggplot(penguins, aes(x = flipper_length_mm, y = body_mass_g, color = species)) +
  geom_point()
