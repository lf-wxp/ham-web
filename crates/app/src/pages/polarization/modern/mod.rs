//! 天线极化（现代风）：按设计板 `pg_polarization` 落成 S9「极化对表台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `4 类型 · 4 条要点 · 12 段文字` /
//! 副标题 / 范围说明 / 四问读法索引 + 340px 波前仪）→ 01 四类极化（四张极化板：编号 /
//! 英文 / 波前字形 / 名称 / 说明 / 读法键）→ 02 极化匹配（正交对表 + 四行要点）→
//! 03 判断四问（四张检查卡）。页头与 01 在首屏同步挂载，02 与 03 各包 `Deferred`
//! 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 类极化、4 条要点与 4 问（由要点改写）来自
//! `ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS}`（编译期常量），
//! 中文原文经 `kt_tracked` 走知识库词典；波前仪几何由 `ham_web_core::page_head_svg::
//! pol_wavefront_geometry` 按宽度重绘，所有计数由数组长度派生。页面没有筛选 / 搜索 / 存储 /
//! 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，设计板专用的页尾位置 / 版式状态 /
//! 数据契约 / 族级参考面板与页头签名徽标不进产品页。

mod align_instrument;
mod align_panel;
mod align_svg;
mod chain_panel;
mod head;
mod head_side;
mod page;
mod step_card;
mod tip_row;
mod type_card;
mod type_glyph;
mod types_panel;
mod wave_lite;
mod wavefront;
mod wavefront_svg;

use ham_web_core::polarization::{POLARIZATION_TIPS, POLARIZATION_TYPES};

use crate::i18n::{t, tf, tp};
use crate::kit_modern::instrument_parts::ReadPathItem;

pub(crate) use page::ModernPolarizationPage;

/// 极化缩写不译（设计口径：RHCP / LHCP 缩写不译）。
pub(super) const POL_RHCP: &str = "RHCP / LHCP";

/// 4 类极化的英文扫读标签词条键（顺序与 `POLARIZATION_TYPES` 一致）。
pub(super) const TYPE_EN: [&str; 4] = [
  "knowledge.pol-type-1-en",
  "knowledge.an-fam-vertical-en",
  "knowledge.pol-type-3-en",
  "knowledge.pol-type-4-en",
];

/// 4 类极化的读法键标签词条键（顺序与 `POLARIZATION_TYPES` 一致）。
pub(super) const TYPE_READ_K: [&str; 4] = [
  "knowledge.pol-label-field",
  "knowledge.pol-label-field",
  "knowledge.pol-label-sense",
  "tools.position",
];

/// 4 类极化的读法键词条键（顺序与 `POLARIZATION_TYPES` 一致）。
pub(super) const TYPE_READ: [&str; 4] = [
  "knowledge.pol-type-1-read",
  "knowledge.pol-type-2-read",
  "knowledge.pol-type-3-read",
  "knowledge.pol-type-4-read",
];

/// 4 类极化的色相键（`data-tone`，顺序与 `POLARIZATION_TYPES` 一致）。
pub(super) const TYPE_TONES: [&str; 4] = ["accent", "blue", "green", "gold"];

/// 4 类极化的字形键（`data-kind`，顺序与 `POLARIZATION_TYPES` 一致）。
pub(super) const TYPE_KINDS: [&str; 4] = ["horizontal", "vertical", "circular", "elliptical"];

/// 4 条要点的标签词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const TIP_TAG: [&str; 4] = [
  "knowledge.pol-tip-tag-1",
  "knowledge.band",
  "radio.satellite",
  "knowledge.pol-tip-tag-4",
];

/// 4 条要点的读法键词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const TIP_KEY: [&str; 4] = [
  "knowledge.pol-tip-key-1",
  "knowledge.pol-tip-key-2",
  "knowledge.pol-type-3-read",
  "knowledge.pol-tip-key-4",
];

/// 4 条要点的色相键（`data-tone`，顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const TIP_TONES: [&str; 4] = ["accent", "blue", "green", "gold"];

/// 4 问的英文扫读标签词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const STEP_EN: [&str; 4] = [
  "knowledge.pol-q1-en",
  "knowledge.pol-q2-en",
  "knowledge.pol-q3-en",
  "knowledge.pol-q4-en",
];

/// 4 问的问题词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const STEP_TITLE: [&str; 4] = [
  "knowledge.pol-q1-title",
  "knowledge.pol-q2-title",
  "knowledge.pol-q3-title",
  "knowledge.pol-q4-title",
];

/// 4 问的判据词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const STEP_JUDGE: [&str; 4] = [
  "knowledge.pol-q1-judge",
  "knowledge.pol-q2-judge",
  "tools.rain-pol-c",
  "knowledge.pol-tip-key-4",
];

/// 4 问的读到词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const STEP_READ: [&str; 4] = [
  "knowledge.pol-q1-read",
  "knowledge.pol-q2-read",
  "knowledge.pol-q3-read",
  "knowledge.pol-q4-read",
];

/// 4 问的说明词条键（顺序与 `POLARIZATION_TIPS` 一致）。
pub(super) const STEP_DETAIL: [&str; 4] = [
  "knowledge.pol-q1-detail",
  "knowledge.pol-q2-detail",
  "knowledge.pol-q3-detail",
  "knowledge.pol-q4-detail",
];

/// 顺序与 03 的四问一致。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("Q1", "knowledge.pol-readpath-q1", "accent"),
  ("Q2", "knowledge.band", "blue"),
  ("Q3", "knowledge.pol-label-sense", "green"),
  ("Q4", "knowledge.pol-label-station", "gold"),
];

/// 波前仪四形态图例的词条键（顺序：水平 / 垂直 / 圆 / 椭圆）。
pub(super) const LEGEND_KEYS: [&str; 4] = [
  "tools.ground-wave-pol-horizontal",
  "tools.ground-wave-pol-vertical",
  "knowledge.pol-legend-circular",
  "knowledge.pol-legend-elliptical",
];

/// 窄屏四形态速览的读法词条键（顺序与 `LEGEND_KEYS` 一致）。
pub(super) const LITE_KEYS: [&str; 4] = [
  "knowledge.pol-type-1-read",
  "knowledge.pol-type-2-read",
  "knowledge.pol-type-3-read",
  "knowledge.pol-lite-elliptical",
];

const _: () = assert!(TYPE_EN.len() == POLARIZATION_TYPES.len());
const _: () = assert!(TYPE_READ_K.len() == POLARIZATION_TYPES.len());
const _: () = assert!(TYPE_READ.len() == POLARIZATION_TYPES.len());
const _: () = assert!(TYPE_TONES.len() == POLARIZATION_TYPES.len());
const _: () = assert!(TYPE_KINDS.len() == POLARIZATION_TYPES.len());
const _: () = assert!(TIP_TAG.len() == POLARIZATION_TIPS.len());
const _: () = assert!(TIP_KEY.len() == POLARIZATION_TIPS.len());
const _: () = assert!(TIP_TONES.len() == POLARIZATION_TIPS.len());
const _: () = assert!(STEP_EN.len() == POLARIZATION_TIPS.len());
const _: () = assert!(STEP_TITLE.len() == POLARIZATION_TIPS.len());
const _: () = assert!(STEP_JUDGE.len() == POLARIZATION_TIPS.len());
const _: () = assert!(STEP_READ.len() == POLARIZATION_TIPS.len());
const _: () = assert!(STEP_DETAIL.len() == POLARIZATION_TIPS.len());
const _: () = assert!(READPATH.len() == POLARIZATION_TIPS.len());
const _: () = assert!(LEGEND_KEYS.len() == POLARIZATION_TYPES.len());
const _: () = assert!(LITE_KEYS.len() == POLARIZATION_TYPES.len());

/// 4 类极化的计数（页头）：`4 类型`。
pub(super) fn type_count_text() -> String {
  let count = POLARIZATION_TYPES.len();
  let n = count.to_string();
  tp("knowledge.dm-type-count", count, &[&n])
}

/// 4 条要点的计数（页头）：`4 条要点`。
pub(super) fn tip_count_text() -> String {
  let count = POLARIZATION_TIPS.len();
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 原文段数：每条类型两个字段（名称 + 说明）加每条要点。
pub(super) fn segment_count() -> usize {
  POLARIZATION_TYPES.len() * 2 + POLARIZATION_TIPS.len()
}

/// 原文段数计数（页头）：`12 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = segment_count();
  let n = count.to_string();
  tp("knowledge.wspr-segment-count", count, &[&n])
}

/// 波前仪面板标签（页头）：`4 形态`，按类型数派生；复用 TV 形态页的「形态」量词词条
/// （中文释义唯一，不能另立同意见词条）；英 / 西语由 `.md-pol-wave-flag` 转大写显示。
pub(super) fn scope_flag_text() -> String {
  let count = POLARIZATION_TYPES.len();
  let n = count.to_string();
  tp("knowledge.atv-form-count", count, &[&n])
}

/// 01 面板口径：`4 类极化`。
pub(super) fn types_meta_text() -> String {
  let count = POLARIZATION_TYPES.len();
  let n = count.to_string();
  tp("knowledge.pol-types-meta", count, &[&n])
}

/// 02 面板口径：`4 条`（复用公式页的通用「条」词条）。
pub(super) fn align_meta_text() -> String {
  let count = POLARIZATION_TIPS.len();
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 03 面板口径：`4 问`（复用天线型式用途索引的「问」词条）。
pub(super) fn chain_meta_text() -> String {
  let count = POLARIZATION_TIPS.len();
  let n = count.to_string();
  tp("knowledge.an-picker-q-count", count, &[&n])
}

/// 页头范围说明：范围 + 两个计数 + 相邻专题指向（设计期说明已清理）。
pub(super) fn scope_text() -> String {
  let types = POLARIZATION_TYPES.len().to_string();
  let tips = POLARIZATION_TIPS.len().to_string();
  tf("knowledge.pol-scope", &[&types, &tips])
}

/// 4 问的说明：把要点压成短句，仍走 `t` 走界面词典。
pub(super) fn step_detail(index: usize) -> String {
  let key = STEP_DETAIL.get(index).copied().unwrap_or(STEP_DETAIL[0]);
  t(key)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(type_count_text(), "4 类型");
    assert_eq!(tip_count_text(), "4 条要点");
    assert_eq!(segment_count(), 12);
    assert_eq!(segment_count_text(), "12 段文字");
    assert_eq!(scope_flag_text(), "4 形态");
    // 01 / 03 标题里的「四类」「四问」是字面文案；core 表长度变化时必须同步改文案与标题。
    assert_eq!(POLARIZATION_TYPES.len(), 4);
    assert_eq!(POLARIZATION_TIPS.len(), 4);
    assert!(t("knowledge.pol-types-title").contains("四类"));
    assert!(t("knowledge.pol-chain-title").contains("四问"));
    assert_eq!(types_meta_text(), "4 类极化");
    assert_eq!(align_meta_text(), "4 条");
    assert_eq!(chain_meta_text(), "4 问");
    assert_eq!(
      scope_text(),
      "只做速查：电场方向怎样分出 4 种极化、收发极化对不上会怎样，以及 4 条选择与匹配要点。天线型式、匹配与馈线、天线阵列分别属于 /antennas、/feedline、/antenna-array。"
    );
    assert_eq!(crate::data::kt_tracked(POLARIZATION_TYPES[0].0), "水平极化");
    assert_eq!(crate::data::kt_tracked(POLARIZATION_TYPES[3].0), "椭圆极化");
  }

  #[test]
  fn key_tables_follow_the_source_order() {
    assert_eq!(TYPE_TONES, ["accent", "blue", "green", "gold"]);
    assert_eq!(TIP_TONES, ["accent", "blue", "green", "gold"]);
    assert_eq!(
      TYPE_KINDS,
      ["horizontal", "vertical", "circular", "elliptical"]
    );
    assert_eq!(READPATH.map(|(q, _, _)| q), ["Q1", "Q2", "Q3", "Q4"]);
    assert_eq!(
      READPATH.map(|(_, key, _)| key),
      [
        "knowledge.pol-readpath-q1",
        "knowledge.band",
        "knowledge.pol-label-sense",
        "knowledge.pol-label-station",
      ]
    );
    let mut seen = std::collections::HashSet::new();
    for kind in TYPE_KINDS {
      assert!(seen.insert(kind), "重复的极化色相键：{kind}");
    }
    for index in 0..POLARIZATION_TIPS.len() {
      assert_eq!(step_detail(index), t(STEP_DETAIL[index]));
    }
  }

  #[test]
  fn reader_copy_has_no_design_notes() {
    for key in [
      "knowledge.pol-scope",
      "knowledge.pol-scope-title",
      "knowledge.pol-scope-note",
      "knowledge.pol-types-title",
      "knowledge.pol-types-meta",
      "knowledge.pol-types-foot",
      "knowledge.pol-align-title",
      "knowledge.pol-align-note",
      "knowledge.pol-tips-foot",
      "knowledge.pol-chain-title",
      "knowledge.pol-chain-foot",
      "knowledge.pol-q1-detail",
      "knowledge.pol-q2-detail",
      "knowledge.pol-q3-detail",
      "knowledge.pol-q4-detail",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "逐字照录",
        "照录",
        "原文",
        "派生",
        "路由外壳",
        "页尾",
        "版式状态",
        "数据契约",
        "族级参考",
        "STATIC",
        "SIG ·",
        "POLARIZATION_TYPES",
        "POLARIZATION_TIPS",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
