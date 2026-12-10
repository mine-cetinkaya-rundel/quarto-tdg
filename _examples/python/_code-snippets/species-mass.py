species_mass = (
    penguins.group_by("species").agg(pl.col("body_mass_g").mean()).sort("species")
)
GT(species_mass).fmt_number(columns="body_mass_g", decimals=0)
