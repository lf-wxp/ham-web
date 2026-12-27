//! 天线理论（现代风）：S9 天线理论台（THEORY BENCH）。

mod bench;
mod bench_glyph;
mod example_cmp;
mod formula_row;
mod head;
mod instrument;
mod instrument_svg;
mod labels;
mod page;
mod section_panel;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernAntennaTheoryPage;
