//! 现代风分区台数据的呈现派生：计数、标签、面板口径与读屏文字。
//!
//! 算术与数据口径都在 `ham_web_core::zone`（分区计数、空区、最大分区、配色提亮、
//! 坐标文字）；这里只把数字拼成三语界面文案，并集中在文件末尾的单测里钉住派生关系。

mod concept_row;
mod concepts_panel;
mod console;
mod head;
mod head_side;
mod map_canvas;
mod map_panel;
mod page;
mod rail;
mod ruler;
mod ruler_cell;
mod ruler_grid;
mod state;
mod tip_row;
mod tips_panel;
mod tools;

use ham_web_core::dxcc::Entity;
use ham_web_core::zone::{
  CQ_ZONE_MAX, ITU_ZONE_MAX, empty_zones, entities_in_cq, entities_in_itu, entity_count,
  occupied_zone_count,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernZoneMapPage;

/// 各条共用的同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 制式短名（`CQ` / `ITU`）。
pub(super) fn mode_short(is_cq: bool) -> String {
  if is_cq {
    t("common.cq")
  } else {
    t("common.itu")
  }
}

/// 制式名（`CQ 分区` / `ITU 分区`）：复用现有词条，不新增同义中文。
pub(super) fn mode_label(is_cq: bool) -> String {
  if is_cq {
    t("contest.cq-zone")
  } else {
    t("log.tqsl-itu-zone")
  }
}

/// 两位分区号（`01`–`40` / `01`–`90`）。
pub(super) fn zone_pad(zone: u8) -> String {
  format!("{zone:02}")
}

/// 分区号上限（CQ 40 / ITU 90）。
pub(super) fn zone_max(is_cq: bool) -> u8 {
  if is_cq { CQ_ZONE_MAX } else { ITU_ZONE_MAX }
}

/// `CQ 25` / `ITU 45` 形态的分区标签。
pub(super) fn zone_tag(is_cq: bool, zone: u8) -> String {
  format!("{} {}", mode_short(is_cq), zone_pad(zone))
}

/// 某分区的 DXCC 实体（按中文名排序，来自 core）。
pub(super) fn zone_entities(is_cq: bool, zone: u8) -> Vec<&'static Entity> {
  if is_cq {
    entities_in_cq(zone)
  } else {
    entities_in_itu(zone)
  }
}

/// `340 实体`（页头 / 面板 / HUD 的紧凑计数，带单复数）。
pub(super) fn entity_count_text(count: usize) -> String {
  tp("knowledge.zn-count-entities", count, &[&count.to_string()])
}

/// `3 个 DXCC 实体`（读数栏计数，带单复数）。
pub(super) fn readout_count_text(count: usize) -> String {
  tp("knowledge.zn-entity-count", count, &[&count.to_string()])
}

/// 页头总量：`340 实体 · 40 CQ / 90 ITU · 5 + 36 空区`。
pub(super) fn head_count_text() -> String {
  tf(
    "knowledge.zn-head-count",
    &[
      &entity_count().to_string(),
      &CQ_ZONE_MAX.to_string(),
      &ITU_ZONE_MAX.to_string(),
      &empty_zones(true).len().to_string(),
      &empty_zones(false).len().to_string(),
    ],
  )
}

/// 分区台面板头制式计数：`CQ 40 / ITU 90`。
pub(super) fn zones_count_text() -> String {
  tf(
    "knowledge.zn-count-zones",
    &[&CQ_ZONE_MAX.to_string(), &ITU_ZONE_MAX.to_string()],
  )
}

/// 工具条 foot 右端：`340 实体 · 174 边界 / 166 中心点`。
pub(super) fn foot_counts_text(shapes: usize, dots: usize) -> String {
  tf(
    "knowledge.zn-foot-counts",
    &[
      &entity_count().to_string(),
      &shapes.to_string(),
      &dots.to_string(),
    ],
  )
}

/// 页头右栏注：`174 个实体有边界 · 166 个只标中心点`。
pub(super) fn shape_note_text(shapes: usize, dots: usize) -> String {
  tf(
    "knowledge.zn-shape-note",
    &[&shapes.to_string(), &dots.to_string()],
  )
}

/// 边界数据就绪后给出形状计数，加载中 / 失败回退到实体总数。
pub(super) fn shapes_or_entities_text(
  shape_stats: Option<(usize, usize)>,
  text: fn(usize, usize) -> String,
) -> String {
  match shape_stats {
    Some((shapes, dots)) => text(shapes, dots),
    None => entity_count_text(entity_count()),
  }
}

/// 读数栏未选提示的底注：`CQ 40 / ITU 90 · 340 实体`。
pub(super) fn prompt_hint_text() -> String {
  tf(
    "knowledge.zn-prompt-hint",
    &[
      &CQ_ZONE_MAX.to_string(),
      &ITU_ZONE_MAX.to_string(),
      &entity_count().to_string(),
    ],
  )
}

/// 标尺口径：`CQ · 40 格 · 35 含实体 / 5 空`。
pub(super) fn ruler_meta_text(is_cq: bool) -> String {
  let max = usize::from(zone_max(is_cq));
  let occupied = occupied_zone_count(is_cq);
  tf(
    "knowledge.zn-ruler-meta",
    &[
      &mode_short(is_cq),
      &max.to_string(),
      &occupied.to_string(),
      &(max.saturating_sub(occupied)).to_string(),
    ],
  )
}

/// 标尺脚注：CQ 列出全部空区，ITU 只列前 5 个空区作例。
pub(super) fn ruler_foot_text(is_cq: bool) -> String {
  let empty = empty_zones(is_cq);
  let sample = empty
    .iter()
    .take(if is_cq { empty.len() } else { 5 })
    .map(|zone| zone_pad(*zone))
    .collect::<Vec<_>>()
    .join(" / ");
  if is_cq {
    tf("knowledge.zn-ruler-foot-cq", &[&sample])
  } else {
    tf(
      "knowledge.zn-ruler-foot-itu",
      &[&empty.len().to_string(), &sample],
    )
  }
}

/// 标尺格的读屏名（含制式、分区号、实体数与空区标记）。
pub(super) fn cell_aria_label(is_cq: bool, zone: u8, count: usize) -> String {
  let mode = mode_short(is_cq);
  let pad = zone_pad(zone);
  if count == 0 {
    tf("knowledge.zn-cell-aria-empty", &[&mode, &pad])
  } else {
    let n = count.to_string();
    tp("knowledge.zn-cell-aria", count, &[&mode, &pad, &n])
  }
}

/// 读数栏的 sr-only 播报句（未选 / 已选）。
pub(super) fn live_text(is_cq: bool, zone: u8, count: usize) -> String {
  let mode = mode_short(is_cq);
  let pad = zone_pad(zone);
  let n = count.to_string();
  tp("knowledge.zn-live", count, &[&mode, &pad, &n])
}

/// 实体行的副读数：当前制式在前、另一制式在后（`CQ 25 · ITU 45` / 反序）。
pub(super) fn entity_zones_text(is_cq: bool, entity: &Entity) -> String {
  if is_cq {
    format!(
      "{} {} · {} {}",
      t("common.cq"),
      zone_pad(entity.cq),
      t("common.itu"),
      zone_pad(entity.itu)
    )
  } else {
    format!(
      "{} {} · {} {}",
      t("common.itu"),
      zone_pad(entity.itu),
      t("common.cq"),
      zone_pad(entity.cq)
    )
  }
}

/// 地图悬停气泡的副读数：固定 `CQ 25 · ITU 45` 两套分区都给。
pub(super) fn tooltip_zones_text(entity: &Entity) -> String {
  format!(
    "{} {} · {} {}",
    t("common.cq"),
    zone_pad(entity.cq),
    t("common.itu"),
    zone_pad(entity.itu)
  )
}

/// 读数栏相对计数条的宽度百分比（非空分区至少 3%，空区为 0）。
pub(super) fn bar_percent(count: usize, max: usize) -> f64 {
  if count == 0 || max == 0 {
    return 0.0;
  }
  (count as f64 / max as f64 * 100.0).round().max(3.0)
}

/// 要点面板底部的空区口径（数字全部由实体表派生）。
pub(super) fn caveat_text() -> String {
  tf(
    "knowledge.zn-caveat",
    &[
      &empty_zones(true).len().to_string(),
      &empty_zones(false).len().to_string(),
      &entity_count().to_string(),
    ],
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::{t, tf_parts};
  use ham_web_core::zone::{centered_entity_count, max_zone_count, zone_entity_count};

  #[test]
  fn counts_derive_from_the_core_tables() {
    assert_eq!(head_count_text(), "340 实体 · 40 CQ / 90 ITU · 5 + 36 空区");
    assert_eq!(zones_count_text(), "CQ 40 / ITU 90");
    assert_eq!(entity_count_text(entity_count()), "340 实体");
    assert_eq!(readout_count_text(3), "3 个 DXCC 实体");
    assert_eq!(
      foot_counts_text(174, 166),
      "340 实体 · 174 边界 / 166 中心点"
    );
    assert_eq!(
      shape_note_text(174, 166),
      "174 个实体有边界 · 166 个只标中心点"
    );
    assert_eq!(shapes_or_entities_text(None, shape_note_text), "340 实体");
    assert_eq!(shapes_or_entities_text(None, foot_counts_text), "340 实体");
    assert_eq!(
      shapes_or_entities_text(Some((174, 166)), shape_note_text),
      "174 个实体有边界 · 166 个只标中心点"
    );
    assert_eq!(
      shapes_or_entities_text(Some((174, 166)), foot_counts_text),
      "340 实体 · 174 边界 / 166 中心点"
    );
    assert_eq!(prompt_hint_text(), "CQ 40 / ITU 90 · 340 实体");
    assert_eq!(ruler_meta_text(true), "CQ · 40 格 · 35 含实体 / 5 空");
    assert_eq!(ruler_meta_text(false), "ITU · 90 格 · 54 含实体 / 36 空");
    assert_eq!(centered_entity_count(174), 166);
    assert_eq!(max_zone_count(true), 29);
    assert_eq!(zone_entity_count(true, 25), 3);
  }

  #[test]
  fn labels_and_aria_cover_empty_and_non_empty_zones() {
    assert_eq!(zone_pad(5), "05");
    assert_eq!(zone_tag(true, 25), "CQ 25");
    assert_eq!(zone_tag(false, 45), "ITU 45");
    assert_eq!(mode_label(true), "CQ 分区");
    assert_eq!(mode_label(false), "ITU 分区");
    assert_eq!(cell_aria_label(true, 25, 3), "CQ 25 区 · 3 个 DXCC 实体");
    assert_eq!(cell_aria_label(true, 2, 0), "CQ 02 区 · 空分区");
    assert_eq!(live_text(true, 25, 3), "CQ 25 区，3 个 DXCC 实体");
    assert_eq!(
      ruler_foot_text(true),
      "点格子选分区；空区（CQ 02 / 03 / 04 / 18 / 19）照样列出，读数为 0 也不隐藏。"
    );
    assert_eq!(
      ruler_foot_text(false),
      "点格子选分区；36 个 ITU 空区（如 02 / 03 / 04 / 06 / 07）照样列出，读数为 0 也不隐藏。"
    );
    assert_eq!(
      caveat_text(),
      "空分区不是错误：CQ 5 个、ITU 36 个分区在 340 个实体里没有样本；标尺照样列出，读数写 0。"
    );
  }

  #[test]
  fn bar_and_entity_rows_follow_the_mode() {
    assert_eq!(bar_percent(0, 29), 0.0);
    assert_eq!(bar_percent(1, 29), 3.0);
    assert_eq!(bar_percent(29, 29), 100.0);
    let japan = ham_web_core::dxcc::entity_by_dxcc(339).expect("日本");
    assert_eq!(entity_zones_text(true, japan), "CQ 25 · ITU 45");
    assert_eq!(entity_zones_text(false, japan), "ITU 45 · CQ 25");
    assert_eq!(tooltip_zones_text(japan), "CQ 25 · ITU 45");
  }

  #[test]
  fn scope_and_footnotes_keep_only_reader_facing_copy() {
    let scope = tf_parts("knowledge.zn-scope");
    assert_eq!(scope.len(), 3, "范围说明应有两个站内链接占位");
    assert!(scope[0].contains("呼号结构"));
    for part in &scope {
      for forbidden in ["页尾", "路由外壳", "照录", "core", "派生", "本板"] {
        assert!(
          !part.contains(forbidden),
          "范围说明含设计期说明「{forbidden}」：{part}"
        );
      }
    }
    for key in [
      "knowledge.zn-subtitle",
      "knowledge.zn-search-hint",
      "knowledge.zn-prompt-copy",
      "knowledge.zn-blank-copy",
      "knowledge.zn-rail-foot-1",
      "knowledge.zn-rail-foot-2",
      "knowledge.zn-caveat",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "派生",
        "单测",
        "本板",
        "路由外壳",
        "STATIC",
        "SIG ·",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
