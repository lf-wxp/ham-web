//! 波段规划（现代风）：按设计板 `pg_bandplan` 落成 S9「波段规划台」（SEGMENT REGISTER）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `15 波段 · 33 模式子段 ·
//! 7 题库窗口 · 5 避让段` / 副标题 / 范围说明 + 360px 波段架）→ 4 项读数 →
//! 01 题库频率窗口（7 条窗口 + 波段内轨道）→ 02 要让开哪（5 条避让 + 红色轨道）→
//! 03 逐波段正册（4 组 15 波段 33 子段 + 构成轨）→ 溯源。
//!
//! 数据口径：15 个波段、33 条子段、7 条窗口与 5 条避让来自
//! `ham_web_core::bandplan`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 波段架、构成轨、窗口 / 避让轨、分组与模式摘要都是呈现派生；计数由数组长度派生。
//! 页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾面板与页头签名徽标不进产品页。

mod avoid_row;
mod avoids_panel;
mod band_group;
mod band_rack;
mod band_rail;
mod band_row;
mod head;
mod page;
mod readout;
mod readouts;
mod register_panel;
mod window_row;
mod windows_panel;

use ham_web_core::bandplan::{
  AVOID_RANGES, BAND_GROUPS, BAND_PLANS, MODE_WINDOWS, format_bound, group_segment_count,
  overall_band_names, overall_span, segment_count,
};

use crate::data::kt_tracked;
use crate::i18n::{pair, tf, tp};

pub(crate) use page::ModernBandPlanPage;

/// 各条共用的同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 构成轨 / 架子段的宽度样式（两位小数，与设计板 `toFixed(2)` 同口径）。
fn pct_width_style(percent: f64) -> String {
  format!("width:{percent:.2}%")
}

/// 分组标题与波长标记；低频组没有连续的波长范围，改用本地化的波段名称。
const GROUP_META: [(&str, Option<&str>); 4] = [
  ("knowledge.bp-group-low", None),
  ("knowledge.bp-group-hf-low", Some("160–30m")),
  ("knowledge.bp-group-hf-high", Some("20–10m")),
  ("diy.band-vhf-uhf", Some("6m · 2m · 70cm")),
];

// 标题词条与 core 的组表一一对应；core 增删组而这里没跟上时在编译期拦下。
const _: () = assert!(GROUP_META.len() == BAND_GROUPS.len());

/// 波段计数：`15 波段`（带复数）。
pub(super) fn band_count_text(count: usize) -> String {
  tp("knowledge.au-band-count", count, &[&count.to_string()])
}

/// 页头模式子段计数：`33 模式子段`。
pub(super) fn seg_count_text(count: usize) -> String {
  tp("knowledge.bp-seg-count", count, &[&count.to_string()])
}

/// 题库窗口计数：`7 题库窗口`。
pub(super) fn window_count_text(count: usize) -> String {
  tp("knowledge.bp-window-count", count, &[&count.to_string()])
}

/// 避让段计数：`5 避让段`。
pub(super) fn avoid_count_text(count: usize) -> String {
  tp("knowledge.bp-avoid-count", count, &[&count.to_string()])
}

/// 波段内子段计数：`3 子段`。
pub(super) fn seg_unit_text(count: usize) -> String {
  tp("knowledge.bp-seg-unit", count, &[&count.to_string()])
}

/// 页头范围说明（四个计数由三张表与子段总数派生）。
pub(super) fn scope_text() -> String {
  let bands = BAND_PLANS.len().to_string();
  let segs = segment_count().to_string();
  let windows = MODE_WINDOWS.len().to_string();
  let avoids = AVOID_RANGES.len().to_string();
  tf("knowledge.bp-scope", &[&bands, &segs, &windows, &avoids])
}

/// 01 面板口径：只对有明确缺口的 15m 标注保护带。
pub(super) fn windows_meta_text() -> String {
  let count = MODE_WINDOWS.len();
  tp("knowledge.bp-windows-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`5 条 · 卫星 / 弱信号`。
pub(super) fn avoids_meta_text() -> String {
  let count = AVOID_RANGES.len();
  tp("knowledge.bp-avoids-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`15 波段 · 33 子段 · 按频率分组`。
pub(super) fn register_meta_text() -> String {
  let bands = band_count_text(BAND_PLANS.len());
  let segs = seg_unit_text(segment_count());
  tf("knowledge.bp-register-meta", &[&bands, &segs])
}

/// 03 面板开头说明（波段数由 `BAND_PLANS` 派生）。
pub(super) fn register_intro_text() -> String {
  let count = BAND_PLANS.len().to_string();
  tf("knowledge.bp-register-intro", &[&count])
}

/// 组头计数：`2 波段 · 2 子段`。
pub(super) fn group_meta_text(group: usize) -> String {
  let bands = BAND_GROUPS.get(group).map_or(0, |spec| spec.bands.len());
  let band_text = band_count_text(bands);
  let seg_text = seg_unit_text(group_segment_count(group));
  pair(&band_text, &seg_text)
}

/// 读数小注：全表频率跨度（`135.7 kHz – 440 MHz`）。
pub(super) fn readout_band_note() -> String {
  let Some((lo, lo_unit, hi, hi_unit)) = overall_span() else {
    return String::new();
  };
  let lo = format_bound(lo);
  let hi = format_bound(hi);
  tf(
    "knowledge.bp-readout-band-note",
    &[&lo, lo_unit, &hi, hi_unit],
  )
}

/// 读数小注：波段名跨度（`2200m – 70cm`）。
pub(super) fn readout_seg_note() -> String {
  let Some((first, last)) = overall_band_names() else {
    return String::new();
  };
  tf("knowledge.bp-readout-seg-note", &[first, last])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_notes_derive_from_the_core_tables() {
    assert_eq!(band_count_text(BAND_PLANS.len()), "15 波段");
    assert_eq!(seg_count_text(segment_count()), "33 模式子段");
    assert_eq!(window_count_text(MODE_WINDOWS.len()), "7 题库窗口");
    assert_eq!(avoid_count_text(AVOID_RANGES.len()), "5 避让段");
    assert_eq!(seg_unit_text(3), "3 子段");
    assert_eq!(
      scope_text(),
      "这里列出 15 个业余波段的 33 条模式子段、7 条题库频率窗口和 5 条避让段。查 10m FM 的起点（29.510 MHz）看窗口，查 70cm 的弱信号优先段（431.9–432.24 MHz）看避让段。"
    );
    assert_eq!(windows_meta_text(), "7 条 · 15m 已扣保护带");
    assert_eq!(avoids_meta_text(), "5 条 · 卫星 / 弱信号");
    assert_eq!(register_meta_text(), "15 波段 · 33 子段 · 按频率分组");
    assert_eq!(group_meta_text(0), "2 波段 · 2 子段");
    assert_eq!(group_meta_text(3), "3 波段 · 11 子段");
    assert_eq!(readout_band_note(), "135.7 kHz – 440 MHz");
    assert_eq!(readout_seg_note(), "2200m – 70cm");
    assert_eq!(seg_unit_text(1), "1 子段");
  }

  #[test]
  fn reader_copy_has_no_design_notes() {
    for key in [
      "knowledge.bp-scope",
      "knowledge.bp-rack-note",
      "knowledge.bp-windows-intro",
      "knowledge.bp-windows-foot",
      "knowledge.bp-avoids-intro",
      "knowledge.bp-register-intro",
      "knowledge.bp-window-aria",
      "knowledge.bp-avoid-aria",
      "knowledge.bp-legend-mixed",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "逐字照录",
        "照录",
        "core",
        "派生",
        "路由外壳",
        "页尾",
        "版式状态",
        "数据契约",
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

  #[test]
  fn group_titles_and_sub_labels_are_present() {
    assert_eq!(GROUP_META.len(), BAND_GROUPS.len());
    for (title_key, wavelength) in GROUP_META {
      let title = t(title_key);
      assert!(
        !title.trim().is_empty() && title != title_key,
        "{title_key}"
      );
      assert!(wavelength.is_none_or(|label| !label.is_empty()));
    }
    assert_eq!(t("knowledge.bp-group-low"), "LF / MF 低频");
    assert_eq!(t("knowledge.bp-group-low-note"), "长波与中波");
    assert_eq!(t("knowledge.bp-group-hf-low"), "160m 与 HF 低段");
    assert_eq!(t("knowledge.bp-group-hf-high"), "HF 高段");
    assert_eq!(t("diy.band-vhf-uhf"), "VHF / UHF");
  }
}
