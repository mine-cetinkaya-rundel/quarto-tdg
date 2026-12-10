import polars as pl
from great_tables import GT
from palmerpenguins import load_penguins
from plotnine import aes, geom_point, ggplot, theme

penguins = pl.from_pandas(load_penguins())
