//! 现代风国际信标网络页：页头（轮询结构）→ 01 当前时隙（轮转盘 + 时隙进度）→
//! 02 轮询表 → 03 波段与频率 → 04 信号格式 → 05 怎么看 → 06 精度说明（BEACON CAROUSEL）。
//!
//! 18 台信标、5 个波段与 4 级递减功率是 `ham_web_core::beacons` 的原文；轮转盘、时隙进度、
//! 序号、结构读数与功率阶梯只服务扫读。页面每秒刷新本机 UTC 时钟与时隙高亮；页头与 01
//! 在首屏，02–06 各自包 `Deferred` 让出首帧，占位高度取三语实测下限（见
//! `docs/engineering/performance.md` §2）。设计板专用的版式状态 / 数据契约 / 族级参考面板、
//! 静态快照徽标与页头签名徽标不进产品页。

mod accuracy_panel;
mod bands_panel;
mod dial;
mod head;
mod how_panel;
mod live_panel;
mod page;
mod roster_row;
mod rotation_panel;
mod signal_panel;
mod slot_bar;
mod structure;

use ham_web_core::beacons::{
  BEACON_BANDS, BEACONS, CYCLE_SECS, DASH_POWERS, HOW_TO_LISTEN_TAGS, SLOT_SECS, slot_remaining,
};
use ham_web_core::text::format_ordinal;

use crate::data::kt_tracked;
use crate::i18n::{tf, tp};

pub(crate) use page::ModernBeaconsPage;

/// 「怎么看」3 条正文的词条，顺序与 [`HOW_TO_LISTEN_TAGS`] 一致。
pub(super) const HOW_TO_TEXT_KEYS: [&str; 3] = [
  "knowledge.tune-the-radio-to",
  "knowledge.hearing-a-beacon-means",
  "knowledge.best-around-dusk-dawn",
];

/// 共用文本闭包：原文标签经 `kt_tracked` 走知识库词典；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// `3 条`（复用现有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 结构面板注：`18 × 10 秒 = 180 秒一轮`。三数分别取信标数、单台时隙与一轮时长。
pub(super) fn struct_note_text() -> String {
  tf(
    "knowledge.bc-struct-note",
    &[
      &BEACONS.len().to_string(),
      &SLOT_SECS.to_string(),
      &CYCLE_SECS.to_string(),
    ],
  )
}

/// 02 轮询表面板口径：`18 台 · 序号即时隙顺序 · 每台 10 秒`。
pub(super) fn rot_meta_text() -> String {
  tf(
    "knowledge.bc-rot-meta",
    &[&BEACONS.len().to_string(), &SLOT_SECS.to_string()],
  )
}

/// 02 轮询表脚注：序号即 10 秒时隙顺序，列优先读法。
pub(super) fn rot_foot_text() -> String {
  tf(
    "knowledge.bc-rot-foot",
    &[&BEACONS.len().to_string(), &SLOT_SECS.to_string()],
  )
}

/// 03 波段与频率面板口径：`5 个频率 · 20m → 10m`（端点取 `BEACON_BANDS` 首尾）。
pub(super) fn bands_meta_text() -> String {
  let first = BEACON_BANDS.first().map_or("", |&(band, _)| band);
  let last = BEACON_BANDS.last().map_or("", |&(band, _)| band);
  tf(
    "knowledge.bc-bands-meta",
    &[&BEACON_BANDS.len().to_string(), first, last],
  )
}

/// 04 信号格式面板口径：`每台 10 秒 · 4 个约 1 秒长划 · 每级 −10 dB`。
pub(super) fn sig_meta_text() -> String {
  tf(
    "knowledge.bc-sig-meta",
    &[&SLOT_SECS.to_string(), &DASH_POWERS.len().to_string()],
  )
}

/// 05 怎么看面板口径：`3 条`。
pub(super) fn how_meta_text() -> String {
  item_count_text(HOW_TO_LISTEN_TAGS.len())
}

/// 当前时隙读数：`时隙 02 / 18`。
pub(super) fn slot_of_text(index: usize, total: usize) -> String {
  tf(
    "knowledge.bc-now-slot",
    &[&format_ordinal(index), &total.to_string()],
  )
}

/// 轮转盘中央的剩余秒数：`剩余 7 s`（西语按 `1 s` / 多秒取复数形态）。
pub(super) fn dial_left_text(into: i64) -> String {
  let left = slot_remaining(into);
  tp("knowledge.bc-dial-left", left as u32, &[&left.to_string()])
}

/// 轮转盘下方说明：`180 秒 · 18 时隙`。
pub(super) fn dial_foot_text() -> String {
  tf(
    "knowledge.bc-dial-foot",
    &[&CYCLE_SECS.to_string(), &BEACONS.len().to_string()],
  )
}

/// 时隙进度读数：`时隙进度 3 / 10 秒`。
pub(super) fn slot_progress_text(into: i64) -> String {
  tf(
    "knowledge.bc-slot-progress",
    &[&into.to_string(), &SLOT_SECS.to_string()],
  )
}

/// 时隙进度条的读屏名：`本台时隙已过约 3 秒，共 10 秒`。
pub(super) fn slot_bar_aria(into: i64) -> String {
  tf(
    "knowledge.bc-slot-bar-aria",
    &[&into.to_string(), &SLOT_SECS.to_string()],
  )
}

/// 本台剩余秒数（复用既有模板 `knowledge.about-s-left-for`）。
pub(super) fn remaining_text(into: i64) -> String {
  tf(
    "knowledge.about-s-left-for",
    &[&slot_remaining(into).to_string()],
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(item_count_text(HOW_TO_LISTEN_TAGS.len()), "3 条");
    assert_eq!(struct_note_text(), "18 × 10 秒 = 180 秒一轮");
    assert_eq!(rot_meta_text(), "18 台 · 序号即时隙顺序 · 每台 10 秒");
    assert_eq!(
      rot_foot_text(),
      "序号 01 → 18 就是 10 秒时隙顺序：每列自上而下，再右移一列；当前行随本机 UTC 时钟变化。"
    );
    assert_eq!(bands_meta_text(), "5 个频率 · 20m → 10m");
    assert_eq!(
      sig_meta_text(),
      "每台 10 秒 · 4 个约 1 秒长划 · 每级 −10 dB"
    );
    assert_eq!(how_meta_text(), "3 条");
    assert_eq!(slot_of_text(1, BEACONS.len()), "时隙 02 / 18");
    assert_eq!(dial_left_text(3), "剩余 7 s");
    assert_eq!(dial_foot_text(), "180 秒 · 18 时隙");
    assert_eq!(slot_progress_text(3), "时隙进度 3 / 10 秒");
    assert_eq!(slot_bar_aria(3), "本台时隙已过约 3 秒，共 10 秒");
    assert_eq!(remaining_text(3), "本台剩余约 7 秒");
  }

  #[test]
  fn scope_and_footnotes_keep_only_reader_facing_copy() {
    for key in [
      "knowledge.bc-scope",
      "knowledge.bc-struct-note",
      "knowledge.bc-rot-meta",
      "knowledge.bc-rot-foot",
      "knowledge.bc-bands-meta",
      "knowledge.bc-bands-foot",
      "knowledge.bc-sig-meta",
      "knowledge.bc-sig-bar-note",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "crates/",
        "派生",
        "单测",
        "本板",
        "版式",
        "数据契约",
        "族级参考",
        "STATIC",
        "SIG ·",
        "LOCAL",
        "快照",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
