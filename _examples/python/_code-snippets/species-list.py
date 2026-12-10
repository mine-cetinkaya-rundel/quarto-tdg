#| output: asis
counts = penguins["species"].value_counts().sort("species")
for species, n in counts.iter_rows():
    print(f"- {species}: {n} penguins")
