//! 现代风 `/dxpedition` 的文案与派生单测：词条齐全、无设计期说明、摘词映射覆盖 core。
//!
//! 这里只核对词条与显示结果；元数据长度、计数与航线几何由 core 的测试覆盖。

use ham_web_core::dxpedition::{DXPED_CONCEPT_META, DXPED_STRIP_ROWS, DXPED_TIP_META};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、远征条、读数、档案卡、规程与 split）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "radio.dxpeditions",
  "radio.dxpeditions-and-chasing-rare",
  "radio.key-concepts-heading",
  "knowledge.dxp-kicker",
  "knowledge.dxp-title-en",
  "knowledge.dxp-intro",
  "knowledge.dxp-bound",
  "knowledge.dxp-readpath-1",
  "knowledge.dxp-readpath-2",
  "knowledge.aw-readpath-label",
  "knowledge.af-readout-after",
  "knowledge.fl-readpath-aria",
  "knowledge.anz-scope-label",
  "knowledge.dxp-strip-title",
  "knowledge.dxp-strip-aria",
  "knowledge.dxp-strip-foot-note",
  "knowledge.dxp-schematic",
  "knowledge.dxp-origin",
  "knowledge.dxp-target",
  "knowledge.fl-readout-aria",
  "knowledge.dxp-readout-concepts-note",
  "knowledge.dxp-readout-protocol",
  "knowledge.dxp-readout-protocol-note",
  "knowledge.dxp-readout-text",
  "knowledge.dxp-readout-text-note",
  "knowledge.dxp-readout-search",
  "knowledge.dxp-readout-search-note",
  "knowledge.dxp-readout-unit-tips",
  "knowledge.dxp-readout-unit-search",
  "knowledge.bn-readout-segments",
  "knowledge.dxp-dossier-title",
  "knowledge.dxp-dossier-intro",
  "knowledge.dxp-key-label",
  "knowledge.dxp-route-aria",
  "knowledge.dxp-rarity-more",
  "knowledge.dxp-rarity-less",
  "knowledge.dxp-rarity-tag",
  "knowledge.dxp-rarity-aria",
  "knowledge.dxp-crew-operator-value",
  "knowledge.dxp-crew-radio-value",
  "knowledge.dxp-crew-bands",
  "knowledge.dxp-crew-bands-value",
  "knowledge.dxp-crew-shift",
  "knowledge.dxp-crew-shift-value",
  "knowledge.dxp-crew-aria",
  "knowledge.dxp-fund-foundation",
  "knowledge.dxp-fund-donation",
  "knowledge.dxp-fund-oqrs",
  "knowledge.dxp-fund-aria",
  "knowledge.dxp-log-when",
  "knowledge.dxp-log-check",
  "knowledge.dxp-log-aria",
  "knowledge.dxp-protocol-title",
  "knowledge.dxp-protocol-intro",
  "knowledge.dxp-split-aria",
  "knowledge.dxp-split-lanes",
  "knowledge.dxp-split-tx",
  "knowledge.dxp-split-rx",
  "knowledge.dxp-split-mark-no",
  "knowledge.dxp-split-mark-yes",
  "knowledge.dxp-split-note",
  "knowledge.mdm-concept-count",
  "knowledge.lc-tip-count",
  "knowledge.wspr-segment-count",
  "knowledge.dcm-step-count",
  "exam.formula-item-count",
  "rpg.dex-unit",
  "log.operator",
  "log.rig",
  "log.time",
  "contest.freq",
  "radio.zone-label",
  "radio.prefix",
  "radio.continent",
  "knowledge.cw-phase-close-title",
  "knowledge.anz-tag-noise",
];

/// 读者文案不得残留设计期说明。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ·",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "外壳追加",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
  "静态速查",
  "原文顺序",
  "原文",
  "示意样本",
];

#[test]
fn page_keys_exist_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.trim().is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

#[test]
fn readouts_and_derived_copy_follow_core() {
  assert_eq!(concept_count_text(), "5 概念");
  assert_eq!(tip_count_text(), "5 要点");
  assert_eq!(segment_count_text(), "15 段文字");
  assert_eq!(dossier_meta_text(), "5 条");
  assert_eq!(protocol_meta_text(), "5 步");

  let cells = readout_cells();
  assert_eq!(cells.len(), 4);
  let values: Vec<&str> = cells.iter().map(|cell| cell.value.as_str()).collect();
  assert_eq!(values, ["05", "05", "15", "10"]);
  let units: Vec<&str> = cells.iter().map(|cell| cell.unit.as_str()).collect();
  assert_eq!(units, ["个", "步", "段文字", "条命中"]);
  let labels: Vec<&str> = cells.iter().map(|cell| cell.label.as_str()).collect();
  assert_eq!(labels, ["核心概念", "追台规程", "正文段", "站内搜索"]);
  let notes: Vec<&str> = cells.iter().map(|cell| cell.note.as_str()).collect();
  assert_eq!(
    notes,
    [
      "D1–D5 · 五张档案卡",
      "情报 → 纪律 → 轮候 → 确认 → 禁则",
      "5 × 2 + 5 段",
      "5 概念 + 5 要点",
    ]
  );
  let tones: Vec<&str> = cells.iter().map(|cell| cell.tone).collect();
  assert_eq!(tones, ["accent", "blue", "gold", "violet"]);

  assert_eq!(
    concept_key_text("临时设台 · 满足全球需求"),
    "临时设台 · 满足全球需求"
  );
  assert_eq!(strip_row_text("赞助 · 募捐 · OQRS"), "赞助 · 募捐 · OQRS");
  assert_eq!(strip_row_text("Club Log · LoTW"), "Club Log · LoTW");
  assert_eq!(phase_text("收尾"), "收尾");
  assert_eq!(short_text("不制造干扰"), "不制造干扰");
  assert_eq!(chip_text("公告板"), "公告板");
  assert_eq!(chip_text("DX Cluster"), "DX Cluster");
  assert_eq!(chip_text("split"), "split");

  for text in [
    concept_count_text(),
    tip_count_text(),
    segment_count_text(),
    dossier_meta_text(),
    protocol_meta_text(),
    t("knowledge.dxp-intro"),
    t("knowledge.dxp-bound"),
    t("knowledge.dxp-strip-aria"),
    t("knowledge.dxp-strip-foot-note"),
    t("knowledge.dxp-route-aria"),
    t("knowledge.dxp-rarity-aria"),
    t("knowledge.dxp-crew-aria"),
    t("knowledge.dxp-fund-aria"),
    t("knowledge.dxp-log-aria"),
    t("knowledge.dxp-protocol-intro"),
    t("knowledge.dxp-split-aria"),
    t("knowledge.dxp-split-note"),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
    assert!(!text.contains("knowledge."), "词条未命中词典：{text}");
  }
}

#[test]
fn mapping_tables_cover_every_core_excerpt() {
  for meta in &DXPED_CONCEPT_META {
    assert!(
      CONCEPT_KEY_KEYS.iter().any(|&(name, _)| name == meta.key),
      "概念摘词未登记词条：{}",
      meta.key
    );
    assert_eq!(concept_key_text(meta.key), meta.key);
  }

  for row in &DXPED_STRIP_ROWS {
    assert!(
      STRIP_ROW_KEYS.iter().any(|&(name, _)| name == row.text),
      "远征条摘词未登记词条：{}",
      row.text
    );
    assert_eq!(strip_row_text(row.text), row.text);
  }

  for meta in &DXPED_TIP_META {
    assert!(
      PHASE_KEYS.iter().any(|&(name, _)| name == meta.phase),
      "规程阶段未登记词条：{}",
      meta.phase
    );
    assert!(
      SHORT_KEYS.iter().any(|&(name, _)| name == meta.short),
      "规程短名未登记词条：{}",
      meta.short
    );
    assert_eq!(phase_text(meta.phase), meta.phase);
    assert_eq!(short_text(meta.short), meta.short);
    for chip in meta.chips {
      let needs_translation = chip
        .chars()
        .any(|ch| ('\u{4E00}'..='\u{9FFF}').contains(&ch));
      if needs_translation {
        assert!(
          CHIP_KEYS.iter().any(|&(name, _)| name == *chip),
          "摘词标签未登记词条：{chip}"
        );
      }
      assert_eq!(chip_text(chip), *chip);
    }
  }

  for key in PAGE_KEYS {
    let text = t(key);
    assert!(
      !text.contains("knowledge."),
      "词条 {key} 未命中词典：{text}"
    );
  }
}

#[test]
fn unknown_excerpts_fall_back_to_core_wording() {
  assert_eq!(concept_key_text("新概念摘词"), "新概念摘词");
  assert_eq!(strip_row_text("新远征条摘词"), "新远征条摘词");
  assert_eq!(phase_text("新阶段"), "新阶段");
  assert_eq!(short_text("新短名"), "新短名");
  assert_eq!(chip_text("新标签"), "新标签");
}
