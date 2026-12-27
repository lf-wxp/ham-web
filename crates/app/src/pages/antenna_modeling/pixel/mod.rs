//! 天线建模软件（像素风）：保留旧版「页头 + 方向图卡 + 三个尺寸卡 + 软件表 + 流程 + 要点」。

mod dipole_calculator;
mod page;
mod pattern_plot;
mod vertical_calculator;
mod yagi_calculator;

pub(super) use page::PixelAntennaModelingPage;
