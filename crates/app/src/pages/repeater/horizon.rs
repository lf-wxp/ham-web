//! 无线电地平线的共享模型与投影点串：两套皮肤的地图与面板共用。
//!
//! 半径与取点全在核心 `ham_web_core::repeater_horizon`（有单测）；天线高度数据源里没有，
//! 由用户填，**默认留空、不编数**。

use crate::pages::map::project;

/// 被选中的中继台：只带画图要用的几项。
#[derive(Clone, PartialEq)]
pub(super) struct HorizonTarget {
  pub callsign: String,
  pub frequency_mhz: String,
  pub lat: f64,
  pub lon: f64,
}

/// 折线点串：不取整。`project` 的单位是半度，取到 0.1 就是 5 km 的误差，
/// 而这里画的圆半径只有几十公里。
pub(super) fn ring_points(ring: &[(f64, f64)]) -> String {
  ring
    .iter()
    .map(|&(lat, lon)| {
      let (x, y) = project(lon, lat);
      format!("{x},{y}")
    })
    .collect::<Vec<_>>()
    .join(" ")
}
