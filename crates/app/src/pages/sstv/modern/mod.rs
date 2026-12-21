//! SSTV 慢扫描电视（现代风）：按设计板 `pg_sstv` 落成 S9「显影台」（SCAN BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 四概念索引，右侧 296px 接收屏）→ 扫描解剖（4 张概念图示卡）→ 模式尺
//! （0–270 秒共用时间轴 + 8 条模式行）→ 波段梯 5 个频率 | 接收条 4 条要点。
//!
//! 数据口径：4 条概念、8 条模式、5 个频率与 4 条要点全部来自 `ham_web_core::sstv`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。族标签、概念标签与图示、
//! 时间尺、波段徽标、侧带 chip、操作域与关键词 chip 只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 /
//! 页尾位置面板与页头签名徽标不进产品页。

mod band_row;
mod bands_panel;
mod concept_card;
mod concept_glyph;
mod concepts_panel;
mod head;
mod index;
mod mode_row;
mod modes_panel;
mod monitor;
mod notes_panel;
mod page;
mod panel_foot;
mod time_axis;
mod tip_row;

use ham_web_core::sstv::{
  SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIME_MAX, SSTV_TIPS, SstvFamily, sstv_freq_mhz,
};
use ham_web_core::text::format_ordinal;

use crate::data::kt_tracked;
use crate::i18n::{mode_count_text, pair, tf, tp};

pub(crate) use page::ModernSstvPage;

/// 4 个概念的呈现派生：图示标识与标签词条键（整帧 / 像素 / 每行 / 模式）。
/// 下标与 `SSTV_CONCEPTS` 一一对应。
pub(super) struct ConceptMeta {
  pub glyph: &'static str,
  pub tag_key: &'static str,
}

pub(super) const CONCEPT_META: [ConceptMeta; SSTV_CONCEPTS.len()] = [
  ConceptMeta {
    glyph: "frame",
    tag_key: "knowledge.sv-concept-tag-frame",
  },
  ConceptMeta {
    glyph: "tone",
    tag_key: "knowledge.sv-concept-tag-pixel",
  },
  ConceptMeta {
    glyph: "sync",
    tag_key: "knowledge.sv-concept-tag-line",
  },
  ConceptMeta {
    glyph: "vis",
    tag_key: "knowledge.sv-concept-tag-mode",
  },
];

/// 模式族标签词条键（专属名，三语一致）。
pub(super) fn family_key(family: SstvFamily) -> &'static str {
  match family {
    SstvFamily::Robot => "knowledge.sv-family-robot",
    SstvFamily::Martin => "knowledge.sv-family-martin",
    SstvFamily::Scottie => "knowledge.sv-family-scottie",
    SstvFamily::Pd => "knowledge.sv-family-pd",
  }
}

/// 一条操作要点的呈现派生：操作域色相标识与标签 / 关键词词条键。
/// 标签与关键词都从条文原文摘出，只用于扫读，不是额外参数。
pub(super) struct TipMeta {
  pub domain: &'static str,
  pub label_key: &'static str,
  pub key_key: &'static str,
}

/// 与 `SSTV_TIPS` 同序：接收 → 接口 → 空间 → 礼仪。
pub(super) const TIP_META: [TipMeta; SSTV_TIPS.len()] = [
  TipMeta {
    domain: "rx",
    label_key: "knowledge.atv-tip-tag-4",
    key_key: "knowledge.sv-tip-key-ssb",
  },
  TipMeta {
    domain: "audio",
    label_key: "knowledge.sv-tip-tag-audio",
    key_key: "knowledge.sv-tip-key-line",
  },
  TipMeta {
    domain: "space",
    label_key: "knowledge.sv-tip-tag-space",
    key_key: "knowledge.sv-tip-key-iss",
  },
  TipMeta {
    domain: "etiquette",
    label_key: "knowledge.dvn-tip-tag-etiquette",
    key_key: "knowledge.sv-tip-key-listen",
  },
];

/// 概念条数的复数文案。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 频率条数的复数文案。
pub(super) fn freq_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rt-freq-count", count, &[&n])
}

/// 操作要点条数的复数文案。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 条目数的复数文案（接收条面板头口径用）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 波段数的复数文案。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rt-band-count", count, &[&n])
}

/// 操作域数的复数文案。
pub(super) fn domain_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rt-domain-count", count, &[&n])
}

/// 页头读数：`4 概念 · 8 模式 · 5 频率 · 4 条要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &concept_count_text(SSTV_CONCEPTS.len()),
      &mode_count_text(SSTV_MODES.len()),
    ),
    &pair(
      &freq_count_text(SSTV_FREQS.len()),
      &tip_count_text(SSTV_TIPS.len()),
    ),
  )
}

/// 扫描解剖面板头口径：`4 概念`。
pub(super) fn concepts_meta_text() -> String {
  concept_count_text(SSTV_CONCEPTS.len())
}

/// 时间尺满量程的显示文本（`270`），由 core 常量派生，三语文案只写 `{}` 占位。
pub(super) fn time_max_text() -> String {
  format!("{SSTV_TIME_MAX:.0}")
}

/// 模式尺面板头口径：`8 模式 · 0–270 秒`。
pub(super) fn modes_meta_text() -> String {
  pair(
    &mode_count_text(SSTV_MODES.len()),
    &tf("knowledge.sv-ruler-range", &[&time_max_text()]),
  )
}

/// 波段梯面板头口径：`5 个波段 · 3.845 → 28.680 MHz`（首尾频点取自 `SSTV_FREQS`）。
pub(super) fn bands_meta_text() -> String {
  // 从与波段行相同的译文取数，保留西语小数逗号和末尾的零。
  let first = SSTV_FREQS
    .first()
    .map(|(_, raw)| kt_tracked(raw))
    .unwrap_or_default();
  let last = SSTV_FREQS
    .last()
    .map(|(_, raw)| kt_tracked(raw))
    .unwrap_or_default();
  pair(
    &band_count_text(SSTV_FREQS.len()),
    &tf(
      "knowledge.rt-band-range",
      &[sstv_freq_mhz(&first), sstv_freq_mhz(&last)],
    ),
  )
}

/// 接收条面板头口径：`4 条 · 4 个操作域`。
pub(super) fn notes_meta_text() -> String {
  pair(
    &item_count_text(SSTV_TIPS.len()),
    &domain_count_text(TIP_META.len()),
  )
}

/// 两位序号（`01`–`08` / `01`–`04`）。
pub(super) fn ordinal(index: usize) -> String {
  format_ordinal(index)
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(SSTV_CONCEPTS.len()), "4 概念");
    assert_eq!(mode_count_text(SSTV_MODES.len()), "8 模式");
    assert_eq!(freq_count_text(SSTV_FREQS.len()), "5 频率");
    assert_eq!(tip_count_text(SSTV_TIPS.len()), "4 条要点");
    assert_eq!(summary_text(), "4 概念 · 8 模式 · 5 频率 · 4 条要点");
    assert_eq!(concepts_meta_text(), "4 概念");
    assert_eq!(time_max_text(), "270");
    assert!(t("knowledge.sv-ruler-range").contains("{}"));
    assert!(t("knowledge.sv-axis-note").contains("{}"));
    assert_eq!(modes_meta_text(), "8 模式 · 0–270 秒");
    assert_eq!(bands_meta_text(), "5 个波段 · 3.845 → 28.680 MHz");
    assert_eq!(notes_meta_text(), "4 条 · 4 个操作域");
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(CONCEPT_META.len(), SSTV_CONCEPTS.len());
    assert_eq!(TIP_META.len(), SSTV_TIPS.len());
    assert_eq!(
      CONCEPT_META.each_ref().map(|meta| meta.glyph),
      ["frame", "tone", "sync", "vis"]
    );
    assert_eq!(
      TIP_META.each_ref().map(|meta| meta.domain),
      ["rx", "audio", "space", "etiquette"]
    );
    let keys = CONCEPT_META
      .iter()
      .map(|meta| meta.tag_key)
      .chain(
        TIP_META
          .iter()
          .flat_map(|meta| [meta.label_key, meta.key_key]),
      )
      .chain([
        "knowledge.sv-kicker",
        "knowledge.sv-title-en",
        "knowledge.sv-scope",
        "knowledge.sv-monitor-label",
        "knowledge.sv-monitor-tag",
        "knowledge.sv-monitor-note",
        "knowledge.sv-ribbon-vis",
        "knowledge.sv-ribbon-sync",
        "knowledge.sv-ribbon-pixels",
        "knowledge.sv-concepts-panel",
        "knowledge.sv-concepts-foot",
        "knowledge.sv-modes-panel",
        "knowledge.sv-ruler-range",
        "knowledge.sv-axis-title",
        "knowledge.sv-axis-note",
        "knowledge.sv-readout-label",
        "knowledge.sv-modes-foot",
        "knowledge.sv-family-robot",
        "knowledge.sv-family-martin",
        "knowledge.sv-family-scottie",
        "knowledge.sv-family-pd",
        "knowledge.rt-bands-panel",
        "knowledge.sv-notes-panel",
        "knowledge.sv-tip-tag-audio",
        "knowledge.sv-tip-tag-space",
        "knowledge.sv-notes-foot",
      ]);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    assert_eq!(t(family_key(SstvFamily::Robot)), "ROBOT");
    assert_eq!(t(family_key(SstvFamily::Martin)), "MARTIN");
    assert_eq!(t(family_key(SstvFamily::Scottie)), "SCOTTIE");
    assert_eq!(t(family_key(SstvFamily::Pd)), "PD");
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let concepts = t("knowledge.sv-concepts-foot");
    assert!(concepts.contains("只表达"));
    assert!(!concepts.contains("原文") && !concepts.contains("照录") && !concepts.contains("core"));
    let modes = t("knowledge.sv-modes-foot");
    assert!(modes.contains("不是扫描波形"));
    assert!(!modes.contains("原文") && !modes.contains("照录") && !modes.contains("core"));
    let notes = t("knowledge.sv-notes-foot");
    assert!(notes.contains("扫读"));
    assert!(!notes.contains("勾选") && !notes.contains("保存"));
    assert!(!notes.contains("原文") && !notes.contains("照录") && !notes.contains("core"));
    let scope = t("knowledge.sv-scope");
    assert!(!scope.contains("页尾") && !scope.contains("路由外壳"));
    let monitor = t("knowledge.sv-monitor-note");
    assert!(monitor.contains("示意"));
    assert!(!monitor.contains("取自"));
  }
}
