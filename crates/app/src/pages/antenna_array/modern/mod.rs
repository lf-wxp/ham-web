//! 天线阵列与相控阵（现代风）：按设计板 `pg_antenna_array` 落成 S9「阵列孔径台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `4 概念 · 5 型式 · 4 条要点` /
//! 副标题 / 结构索引 / 读法三行 / 范围说明 + 420px 相控阵孔径示意）→ 4 项读数 →
//! 01 原理链（4 条概念：微图 + 原文 + 读法）→ 02 五型图谱（5 种型式：排布图 /
//! 原文 + 扫读标签 / 波束图）→ 03 设计要点（间距门 / 四路馈电 / 移相链 / 倍增梯）。
//!
//! 数据口径：4 条概念、5 种型式与 4 条要点来自 `ham_web_core::antenna_array`（编译期常量），
//! 中文原文经 `kt_tracked` 走知识库词典；倍增梯与间距尺的刻度由 core 的派生函数换算；
//! 图示只复述原文关系，所有计数由数组长度派生。页面没有筛选 / 搜索 / 存储 / 请求；
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，设计板专用的 04 页尾 / 版式状态 /
//! 数据契约 / 族级参考面板与页头签名徽标不进产品页。

mod alignment_panel;
mod aperture;
mod aperture_svg;
mod art;
mod atlas_panel;
mod concept_card;
mod concept_chain;
mod head;
mod page;
mod readout;
mod readouts;
mod spacing_ruler;
mod stack_ladder;
mod tip_card;
mod type_row;

use ham_web_core::antenna_array::{
  ARRAY_CONCEPTS, ARRAY_SPACING_SAFE_HI, ARRAY_SPACING_SAFE_LO, ARRAY_STACK_GAIN_DB, ARRAY_TIPS,
  ARRAY_TYPES, spacing_pct, split_array_type_name, stack_gain_db,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp, tp_around};

pub(crate) use page::ModernAntennaArrayPage;

/// 4 条概念卡的英文扫读标签词条键（顺序与 `ARRAY_CONCEPTS` 一致）。
pub(super) const CONCEPT_EN: [&str; 4] = [
  "knowledge.aa-c1-en",
  "knowledge.aa-c2-en",
  "knowledge.aa-c3-en",
  "knowledge.aa-c4-en",
];

/// 4 条概念卡的读法词条键（顺序与 `ARRAY_CONCEPTS` 一致）。
pub(super) const CONCEPT_READ: [&str; 4] = [
  "knowledge.aa-c1-read",
  "knowledge.aa-c2-read",
  "knowledge.aa-c3-read",
  "knowledge.aa-c4-read",
];

/// 5 种型式的排布扫读标签词条键（顺序与 `ARRAY_TYPES` 一致）。
pub(super) const TYPE_LAYOUT_TAG: [&str; 5] = [
  "knowledge.aa-a1-layout",
  "knowledge.aa-a2-layout",
  "knowledge.aa-a3-layout",
  "knowledge.aa-a4-layout",
  "knowledge.aa-a5-layout",
];

/// 5 种型式的波束扫读标签词条键（顺序与 `ARRAY_TYPES` 一致）。
pub(super) const TYPE_BEAM_TAG: [&str; 5] = [
  "knowledge.aa-a1-beam",
  "knowledge.aa-a2-beam",
  "knowledge.aa-a3-beam",
  "knowledge.aa-a4-beam",
  "knowledge.aa-a5-beam",
];

/// 5 种型式的色相键（`data-kind`，顺序与 `ARRAY_TYPES` 一致）。
pub(super) const TYPE_KINDS: [&str; 5] = ["stack", "collinear", "phased", "broadside", "endfire"];

/// 4 条设计要点的标题词条键（顺序与 `ARRAY_TIPS` 一致）。
pub(super) const TIP_TITLE: [&str; 4] = [
  "knowledge.aa-label-spacing",
  "tools.nec-feed",
  "knowledge.aa-t3-title",
  "knowledge.aa-t4-title",
];

/// 4 条设计要点的英文小标词条键（顺序与 `ARRAY_TIPS` 一致）。
pub(super) const TIP_EN: [&str; 4] = [
  "knowledge.aa-t1-en",
  "knowledge.aa-t2-en",
  "knowledge.aa-t3-en",
  "knowledge.aa-c3-en",
];

/// 4 条设计要点的口径旗标词条键（顺序与 `ARRAY_TIPS` 一致）。
pub(super) const TIP_FLAG: [&str; 4] = [
  "knowledge.lor-tip-tag-boundary",
  "knowledge.dsp-role-condition",
  "knowledge.band",
  "knowledge.aa-t4-flag",
];

/// 4 条设计要点的锚点键（`data-tip`，顺序与 `ARRAY_TIPS` 一致）。
pub(super) const TIP_KEYS: [&str; 4] = ["spacing", "feed", "phase", "stack"];

const _: () = assert!(CONCEPT_EN.len() == ARRAY_CONCEPTS.len());
const _: () = assert!(CONCEPT_READ.len() == ARRAY_CONCEPTS.len());
const _: () = assert!(TYPE_LAYOUT_TAG.len() == ARRAY_TYPES.len());
const _: () = assert!(TYPE_BEAM_TAG.len() == ARRAY_TYPES.len());
const _: () = assert!(TYPE_KINDS.len() == ARRAY_TYPES.len());
const _: () = assert!(TIP_TITLE.len() == ARRAY_TIPS.len());
const _: () = assert!(TIP_EN.len() == ARRAY_TIPS.len());
const _: () = assert!(TIP_FLAG.len() == ARRAY_TIPS.len());
const _: () = assert!(TIP_KEYS.len() == ARRAY_TIPS.len());

/// 4 条概念计数（页头）：`4 概念`。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 5 种型式计数（页头）：`5 型式`。
pub(super) fn type_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.an-type-total", count, &[&n])
}

/// 4 条要点计数（页头）：`4 条要点`。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 从「{} 量词」词条里取占位符后的单位词（`条` / `型` 及英西语复数）。
pub(super) fn count_unit(key: &str, count: usize) -> String {
  tp_around(key, count).1.trim().to_owned()
}

/// 01 面板口径：`4 条概念`。
pub(super) fn primer_meta_text() -> String {
  let count = ARRAY_CONCEPTS.len();
  let n = count.to_string();
  tp("knowledge.aa-primer-meta", count, &[&n])
}

/// 02 面板口径：`5 种型式`。
pub(super) fn atlas_meta_text() -> String {
  let count = ARRAY_TYPES.len();
  let n = count.to_string();
  tp("knowledge.aa-atlas-meta", count, &[&n])
}

/// 03 面板口径：`4 条`（复用公式页的通用「条」词条）。
pub(super) fn alignment_meta_text() -> String {
  let count = ARRAY_TIPS.len();
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 页头范围说明：范围 + 三个计数 + 相邻专题指向（设计期说明已清理）。
pub(super) fn scope_text() -> String {
  let concepts = ARRAY_CONCEPTS.len().to_string();
  let types = ARRAY_TYPES.len().to_string();
  let tips = ARRAY_TIPS.len().to_string();
  tf("knowledge.aa-scope", &[&concepts, &types, &tips])
}

/// 型式主名称（去掉中文名称后附带的英文小字）：中文界面 `端射阵 End-fire` → `端射阵`，
/// 英 / 西语本地化整名原样返回。
pub(super) fn localized_type_name(full: &str) -> String {
  let localized = kt_tracked(full);
  split_array_type_name(&localized).0.to_owned()
}

/// 读数 2 的小注：`八木堆叠 → 端射阵`（名称随知识库词典翻译）。
pub(super) fn readout_types_sub() -> String {
  let first = ARRAY_TYPES
    .first()
    .map(|(name, _)| localized_type_name(name))
    .unwrap_or_default();
  let last = ARRAY_TYPES
    .last()
    .map(|(name, _)| localized_type_name(name))
    .unwrap_or_default();
  tf("log.health-detail", &[&first, &last])
}

/// 读数 4 的值：`+3`（每倍增益，取自 core 的 `ARRAY_STACK_GAIN_DB`）。
pub(super) fn per_double_value() -> String {
  format!("+{}", ARRAY_STACK_GAIN_DB as u32)
}

/// 倍增梯每一格的增益标签：`0 dB` / `+3 dB` / `+6 dB` / `+9 dB`。
pub(super) fn stack_gain_text(units: u32) -> String {
  let db = stack_gain_db(units) as u32;
  if db == 0 {
    format!("{db} dB")
  } else {
    format!("+{db} dB")
  }
}

/// 间距尺区间带的 CSS 变量：0.5λ–1λ 在 0–1.5λ 尺面上的左右百分比。
pub(super) fn spacing_band_style() -> String {
  format!(
    "--aa-safe-left:{:.2}%;--aa-safe-right:{:.2}%",
    spacing_pct(ARRAY_SPACING_SAFE_LO),
    spacing_pct(ARRAY_SPACING_SAFE_HI)
  )
}

/// 概念微图的无障碍名称：`天线阵示意`。
pub(super) fn art_aria(term: &str) -> String {
  tf("knowledge.aa-art-aria", &[term])
}

/// 型式排布图的无障碍名称：`共线阵排布示意图`。
pub(super) fn layout_aria(name: &str) -> String {
  tf("knowledge.aa-layout-aria", &[name])
}

/// 型式波束图的无障碍名称：`共线阵波束示意图`。
pub(super) fn beam_aria(name: &str) -> String {
  tf("knowledge.aa-beam-aria", &[name])
}

/// 型式行「排布 · …」扫读标签。
pub(super) fn layout_tag_text(index: usize) -> String {
  let key = TYPE_LAYOUT_TAG
    .get(index)
    .copied()
    .unwrap_or("knowledge.aa-label-layout");
  tf("knowledge.aa-tag-layout", &[&t(key)])
}

/// 型式行「波束 · …」扫读标签。
pub(super) fn beam_tag_text(index: usize) -> String {
  let key = TYPE_BEAM_TAG
    .get(index)
    .copied()
    .unwrap_or("knowledge.aa-label-beam");
  tf("knowledge.aa-tag-beam", &[&t(key)])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(ARRAY_CONCEPTS.len()), "4 概念");
    assert_eq!(type_count_text(ARRAY_TYPES.len()), "5 型式");
    assert_eq!(tip_count_text(ARRAY_TIPS.len()), "4 条要点");
    assert_eq!(primer_meta_text(), "4 条概念");
    assert_eq!(atlas_meta_text(), "5 种型式");
    assert_eq!(alignment_meta_text(), "4 条");
    assert_eq!(count_unit("exam.formula-item-count", 4), "条");
    assert_eq!(count_unit("knowledge.an-type-count", 5), "型");
    assert_eq!(per_double_value(), "+3");
    assert_eq!(stack_gain_text(1), "0 dB");
    assert_eq!(stack_gain_text(2), "+3 dB");
    assert_eq!(stack_gain_text(4), "+6 dB");
    assert_eq!(stack_gain_text(8), "+9 dB");
    assert_eq!(
      spacing_band_style(),
      "--aa-safe-left:33.33%;--aa-safe-right:66.67%"
    );
    assert_eq!(readout_types_sub(), "八木堆叠 → 端射阵");
    assert_eq!(layout_tag_text(0), "排布 · 上下 / 左右并列");
    assert_eq!(beam_tag_text(2), "波束 · 快速扫描 · 无需机械转动");
    assert_eq!(layout_aria("共线阵"), "共线阵排布示意图");
    assert_eq!(beam_aria("共线阵"), "共线阵波束示意图");
    assert_eq!(art_aria("天线阵"), "天线阵示意");
    assert_eq!(
      scope_text(),
      "阵列速查：4 个核心概念、5 种常见阵列、4 条设计要点。天线型式见 /antennas，天线极化见 /polarization，天线建模见 /antenna-modeling。"
    );
  }

  #[test]
  fn type_kinds_and_tags_follow_the_source_order() {
    assert_eq!(
      TYPE_KINDS,
      ["stack", "collinear", "phased", "broadside", "endfire"]
    );
    assert_eq!(localized_type_name("八木堆叠"), "八木堆叠");
    assert_eq!(localized_type_name("共线阵 Collinear"), "共线阵");
    assert_eq!(localized_type_name("端射阵 End-fire"), "端射阵");
    let mut seen = std::collections::HashSet::new();
    for kind in TYPE_KINDS {
      assert!(seen.insert(kind), "重复的型式色相键：{kind}");
    }
  }

  #[test]
  fn reader_copy_has_no_design_notes() {
    for key in [
      "knowledge.aa-scope",
      "knowledge.aa-aperture-flag",
      "knowledge.aa-aperture-cap",
      "knowledge.aa-primer-intro",
      "knowledge.aa-primer-foot",
      "knowledge.aa-atlas-intro",
      "knowledge.aa-atlas-foot",
      "knowledge.aa-alignment-intro",
      "knowledge.aa-alignment-foot",
      "knowledge.aa-ruler-near",
      "knowledge.aa-ruler-safe",
      "knowledge.aa-ruler-far",
      "knowledge.aa-ruler-warn",
      "knowledge.aa-ladder-foot",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "逐字照录",
        "照录",
        "原文",
        "复述",
        "新增",
        "业务读数",
        "产品读数",
        "core",
        "派生",
        "路由外壳",
        "页尾",
        "版式状态",
        "数据契约",
        "族级参考",
        "STATIC",
        "SIG ·",
        "ARRAY_CONCEPTS",
        "ARRAY_TYPES",
        "ARRAY_TIPS",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
