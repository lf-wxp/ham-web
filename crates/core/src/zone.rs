//! CQ / ITU 分区地图数据：分区范围、稳定配色，以及按分区聚合的 DXCC 实体。
//!
//! 分区几何（真实边界）不公开可得，且分区常常横跨国界；本模块据此采用
//! 「以 DXCC 实体的主分区着色」的近似做法 —— 每个实体取 [`crate::dxcc::Entity`]
//! 中的 `cq` / `itu`（多数实体所在分区），地图上以实体着色或中心点标记。
//! 这足以回答「某个分区大致在哪、包含哪些实体」，但不代表精确的分区边界。

use crate::dxcc::{Entity, entities};

/// CQ 分区总数（1–40）。
pub const CQ_ZONE_MAX: u8 = 40;
/// ITU 分区总数（1–90）。
pub const ITU_ZONE_MAX: u8 = 90;

/// 两套分区制式（CQ / ITU）：页面读数带按这份清单计「套」数，不另写「2 套」。
/// 切换器仍只有 CQ / ITU 两档，切换文案与上限由 `CQ_ZONE_MAX` / `ITU_ZONE_MAX` 给出。
pub const ZONE_SCHEMES: &[&str] = &["cq", "itu"];

/// 分区着色的饱和度（%）：两档明度共用，所有「按分区号着色」的地图都用它。
const AREA_SATURATION: u8 = 68;
/// 偶数档的明度（%）：较亮。
const AREA_LIGHT_EVEN: u8 = 62;
/// 奇数档的明度（%）：较暗。与偶数档交替，让色相接近的相邻区域仍能区分。
const AREA_LIGHT_ODD: u8 = 45;
/// 明度上限（%）：选中分区提亮 6 个百分点后也不超过这一档。
const AREA_LIGHT_MAX: u8 = 76;

/// 分区着色的统一出口：`hsl(H S% L%)`，SVG `fill` 可直接用。
///
/// `even` 决定明度档：调用方按**自己的**口径给出奇偶（`zone_color` 看分区号本身，
/// [`crate::reference::call_area_color`] 看分区在表里的序号），所以这里不替它们推导。
pub(crate) fn area_hsl(hue: f64, even: bool) -> String {
  area_hsl_lift(hue, even, 0)
}

/// 与 [`area_hsl`] 同一口径，按 `lift` 提亮（百分点），封顶 [`AREA_LIGHT_MAX`]。
fn area_hsl_lift(hue: f64, even: bool, lift: u8) -> String {
  let base = if even {
    AREA_LIGHT_EVEN
  } else {
    AREA_LIGHT_ODD
  };
  let light = base.saturating_add(lift).min(AREA_LIGHT_MAX);
  format!("hsl({hue:.0} {AREA_SATURATION}% {light}%)")
}

/// 分区号 → 稳定的区分色（HSL 字符串）。
///
/// 同一分区号在任何地图与任何分区制式下都得到同一颜色；相邻分区交替明度，
/// 让色相接近的两块区域仍能区分。返回 `hsl(H S% L%)` 供 SVG `fill` 直接使用。
#[must_use]
pub fn zone_color(zone: u8, max: u8) -> String {
  zone_color_lifted(zone, max, 0)
}

/// 与 [`zone_color`] 相同，但把明度提亮 `lift` 个百分点（上限 [`AREA_LIGHT_MAX`]）。
///
/// 地图上「当前选中分区」用它把填色提亮 6 个百分点，与图例色条仍同源。
#[must_use]
pub fn zone_color_lifted(zone: u8, max: u8, lift: u8) -> String {
  let total = f64::from(max.max(1));
  let z = f64::from(zone.max(1));
  let hue = ((z - 1.0) * 360.0 / total).rem_euclid(360.0);
  area_hsl_lift(hue, zone.is_multiple_of(2), lift)
}

/// 全部 DXCC 实体数。
#[must_use]
pub fn entity_count() -> usize {
  entities().len()
}

/// 按制式给出的每个分区（1..=上限）的实体数，含为 0 的分区。
#[must_use]
pub fn zone_counts(is_cq: bool) -> Vec<(u8, usize)> {
  if is_cq {
    cq_zone_counts()
  } else {
    itu_zone_counts()
  }
}

/// 没有登记任何 DXCC 实体的分区号（升序）。
#[must_use]
pub fn empty_zones(is_cq: bool) -> Vec<u8> {
  zone_counts(is_cq)
    .into_iter()
    .filter_map(|(zone, count)| (count == 0).then_some(zone))
    .collect()
}

/// 至少含一个 DXCC 实体的分区数。
#[must_use]
pub fn occupied_zone_count(is_cq: bool) -> usize {
  zone_counts(is_cq)
    .into_iter()
    .filter(|(_, count)| *count > 0)
    .count()
}

/// 单个分区最大的实体数（当前制式），用于读数栏相对计数条的分母。
#[must_use]
pub fn max_zone_count(is_cq: bool) -> usize {
  zone_counts(is_cq)
    .into_iter()
    .map(|(_, count)| count)
    .max()
    .unwrap_or(0)
}

/// 某个分区内的 DXCC 实体数；越界或空区为 0。
#[must_use]
pub fn zone_entity_count(is_cq: bool, zone: u8) -> usize {
  entities()
    .iter()
    .filter(|e| if is_cq { e.cq } else { e.itu } == zone)
    .count()
}

/// 只有中心点、没有边界几何的实体数：总实体数减去有边界的实体数。
#[must_use]
pub fn centered_entity_count(boundary_count: usize) -> usize {
  entity_count().saturating_sub(boundary_count)
}

/// 经纬度的与语言无关的文字：`35.7°N 139.7°E`（南纬 / 西经用字母而不是负号，一位小数）。
#[must_use]
pub fn coord_text(lat: f64, lon: f64) -> String {
  let ns = if lat < 0.0 { 'S' } else { 'N' };
  let ew = if lon < 0.0 { 'W' } else { 'E' };
  format!("{:.1}°{} {:.1}°{}", lat.abs(), ns, lon.abs(), ew)
}

/// 某个 CQ 分区内的 DXCC 实体（按中文名排序）。
#[must_use]
pub fn entities_in_cq(zone: u8) -> Vec<&'static Entity> {
  sorted(entities().iter().filter(|e| e.cq == zone).collect())
}

/// 某个 ITU 分区内的 DXCC 实体（按中文名排序）。
#[must_use]
pub fn entities_in_itu(zone: u8) -> Vec<&'static Entity> {
  sorted(entities().iter().filter(|e| e.itu == zone).collect())
}

fn sorted(mut list: Vec<&'static Entity>) -> Vec<&'static Entity> {
  list.sort_by(|a, b| a.name.cmp(b.name));
  list
}

fn counts(max: u8, zone_of: fn(&Entity) -> u8) -> Vec<(u8, usize)> {
  (1..=max)
    .map(|z| (z, entities().iter().filter(|e| zone_of(e) == z).count()))
    .collect()
}

/// 每个 CQ 分区（1–40）所含的 DXCC 实体数，含为 0 的分区。
#[must_use]
pub fn cq_zone_counts() -> Vec<(u8, usize)> {
  counts(CQ_ZONE_MAX, |e| e.cq)
}

/// 每个 ITU 分区（1–90）所含的 DXCC 实体数，含为 0 的分区。
#[must_use]
pub fn itu_zone_counts() -> Vec<(u8, usize)> {
  counts(ITU_ZONE_MAX, |e| e.itu)
}

/// 概念说明。
pub const ZONE_CONCEPTS: &[(&str, &str)] = &[
  (
    "CQ 分区",
    "全世界划分为 40 个 CQ 分区，是 WAZ（通联全部 CQ 分区）奖状与竞赛交换信息的基础。",
  ),
  (
    "ITU 分区",
    "全世界划分为 90 个 ITU 分区，源自国际电信联盟的频率与呼号管理划分。",
  ),
  (
    "中国所在分区",
    "中国大陆横跨 CQ 23 / 24 区与 ITU 33、42–44 区（西部含 33 区）；香港、澳门、台湾各有自己的分区。",
  ),
  (
    "与 DXCC 的区别",
    "DXCC 实体是奖状单位（政治 / 地理划分），分区是地理带的编号，二者并不一一对应。",
  ),
  (
    "地图的近似性",
    "本图按每个 DXCC 实体的主分区着色；俄罗斯、美国、中国等横跨多个分区的大国会被整体归入一个分区。",
  ),
];

/// 使用要点。
pub const ZONE_TIPS: &[&str] = &[
  "竞赛中常需交换 CQ 分区号，可在「呼号知识」页输入呼号直接读出。",
  "WAZ 奖状要求通联全部 40 个 CQ 分区；用本图对照日志查看缺口。",
  "跨分区的大国以主分区编号为准，边境操作时以执照与本地约定为准。",
  "ITU 分区常用于频率协调与官方文书，日常通联交换的通常是 CQ 分区。",
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn zone_colors_are_stable_and_varied() {
    assert_eq!(zone_color(1, CQ_ZONE_MAX), zone_color(1, CQ_ZONE_MAX));
    assert_ne!(zone_color(1, CQ_ZONE_MAX), zone_color(2, CQ_ZONE_MAX));
    // 相邻分区交替明度，颜色字符串必然不同。
    for z in 1..CQ_ZONE_MAX {
      assert_ne!(zone_color(z, CQ_ZONE_MAX), zone_color(z + 1, CQ_ZONE_MAX));
    }
    assert!(zone_color(1, ITU_ZONE_MAX).starts_with("hsl("));
  }

  #[test]
  fn counts_cover_every_entity_exactly_once() {
    let total = entities().len();
    for (label, list) in [("CQ", cq_zone_counts()), ("ITU", itu_zone_counts())] {
      assert_eq!(
        list.len(),
        usize::from(if label == "CQ" {
          CQ_ZONE_MAX
        } else {
          ITU_ZONE_MAX
        })
      );
      let sum: usize = list.iter().map(|(_, n)| n).sum();
      assert_eq!(sum, total, "{label} 分区计数之和应等于全部实体数");
    }
  }

  #[test]
  fn entities_in_zone_are_consistent() {
    // 以 dxcc 模块已有的断言为准：日本位于 CQ 25 / ITU 45 区。
    let (cq, itu) = crate::dxcc::entity_zones("日本").expect("日本分区");
    let by_cq = entities_in_cq(cq);
    let by_itu = entities_in_itu(itu);
    assert!(by_cq.iter().all(|e| e.cq == cq));
    assert!(by_itu.iter().all(|e| e.itu == itu));
    assert!(by_cq.iter().any(|e| e.dxcc == 339), "CQ {cq} 区应包含日本");
    assert!(
      by_itu.iter().any(|e| e.dxcc == 339),
      "ITU {itu} 区应包含日本"
    );
    // 排序稳定：中文名非降序。
    assert!(by_cq.windows(2).all(|w| w[0].name <= w[1].name));
  }

  #[test]
  fn derived_zone_counts_cover_empty_and_occupied_zones() {
    assert_eq!(entity_count(), entities().len());
    assert_eq!(empty_zones(true), vec![2, 3, 4, 18, 19]);
    assert_eq!(empty_zones(false).len(), 36);
    assert_eq!(occupied_zone_count(true), 35);
    assert_eq!(occupied_zone_count(false), 54);
    assert_eq!(zone_entity_count(true, 25), 3);
    assert_eq!(zone_entity_count(true, 2), 0);
    assert_eq!(zone_entity_count(false, 25), 0);
    assert_eq!(max_zone_count(true), 29);
    for (zone, count) in zone_counts(true) {
      assert_eq!(zone_entity_count(true, zone), count);
    }
    assert_eq!(centered_entity_count(174), 166);
    assert_eq!(centered_entity_count(400), 0);
  }

  #[test]
  fn lifted_zone_color_brightens_but_is_capped() {
    assert_eq!(
      zone_color_lifted(25, CQ_ZONE_MAX, 0),
      zone_color(25, CQ_ZONE_MAX)
    );
    assert_ne!(
      zone_color_lifted(25, CQ_ZONE_MAX, 6),
      zone_color(25, CQ_ZONE_MAX)
    );
    // 偶数分区基准明度 62 + 提亮 6 = 68，奇数分区 45 + 6 = 51；再提亮不超过上限。
    assert_eq!(zone_color_lifted(2, CQ_ZONE_MAX, 6), "hsl(9 68% 68%)");
    assert_eq!(zone_color_lifted(1, CQ_ZONE_MAX, 6), "hsl(0 68% 51%)");
    assert_eq!(zone_color_lifted(2, CQ_ZONE_MAX, 200), "hsl(9 68% 76%)");
  }

  #[test]
  fn coord_text_uses_hemisphere_letters() {
    assert_eq!(coord_text(35.7, 139.7), "35.7°N 139.7°E");
    assert_eq!(coord_text(-33.0, -56.0), "33.0°S 56.0°W");
    assert_eq!(coord_text(0.0, 0.0), "0.0°N 0.0°E");
  }
}
