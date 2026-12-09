p = (
    ggplot(penguins, aes(x="bill_length_mm", y="bill_depth_mm"))
    + geom_point(aes(color="species"))
    + scale_color_manual(values=penguin_colors)
    + labs(x="Bill Length (mm)", y="Bill Depth (mm)")
)
dark = theme(
    plot_background=element_rect(fill="#222222"),
    panel_background=element_rect(fill="#222222"),
    legend_background=element_rect(fill="#222222"),
    text=element_text(color="white"),
    axis_line=element_line(color="white"),
    axis_ticks=element_line(color="white"),
)

p.show()
(p + dark).show()
