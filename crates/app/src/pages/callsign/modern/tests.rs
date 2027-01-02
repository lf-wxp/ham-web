//! 现代风 `/callsign` 的文案与派生单测：词条齐全、计数与读数由 core 派生、无未知字段。

use std::collections::HashMap;

use ham_web_core::callsign::{CALLSIGN_RULES, CALLSIGN_TIPS, DX_FACT_IDS, ONLINE_FIELDS};
use ham_web_core::zone::{ZONE_SCHEMES, entity_count};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、六块面板、图注与 aria）用到的全部词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.cls-kicker",
  "knowledge.cls-title-en",
  "knowledge.cls-scope",
  "knowledge.cls-count-fields",
  "knowledge.cls-count-rows",
  "knowledge.cls-count-rules",
  "knowledge.cls-count-dx",
  "knowledge.cls-count-tips",
  "knowledge.cls-readout-parsed",
  "knowledge.cls-readout-parsed-note",
  "knowledge.cls-readout-dxcc",
  "knowledge.cls-readout-dxcc-note",
  "knowledge.cls-readout-ref",
  "knowledge.cls-readout-ref-note",
  "knowledge.cls-readout-zones-note",
  "knowledge.cls-anatomy-title",
  "knowledge.cls-anatomy-meta",
  "knowledge.cls-seg-note-1",
  "knowledge.cls-seg-note-2",
  "knowledge.cls-seg-note-4",
  "knowledge.cls-seg-note-5",
  "knowledge.cls-parse-help",
  "knowledge.cls-live-parse",
  "knowledge.cls-decode-title",
  "knowledge.cls-decode-meta",
  "knowledge.cls-group-identity",
  "knowledge.cls-group-anatomy",
  "knowledge.cls-group-relation",
  "knowledge.cls-online-title",
  "knowledge.cls-online-idle",
  "knowledge.cls-dx-title",
  "knowledge.cls-dx-reliability-hint",
  "knowledge.cls-dx-terminator-hint",
  "knowledge.cls-dx-nec-hint",
  "knowledge.cls-atlas-title",
  "knowledge.cls-count-tables",
  "knowledge.cls-atlas-chip-area",
  "knowledge.cls-atlas-chip-slash",
  "knowledge.cls-atlas-number-note",
  "knowledge.cls-map-title",
  "knowledge.cls-map-mode-cq",
  "knowledge.cls-map-mode-itu",
  "knowledge.cls-map-current",
  "knowledge.cls-map-legend-highlight",
  "knowledge.cls-map-legend-land",
  "knowledge.cls-map-legend-line",
  "knowledge.cls-tips-title",
  "knowledge.cls-tip-tag-1",
  "knowledge.cls-tip-tag-2",
  "knowledge.cls-tip-tag-3",
  "knowledge.cls-tip-tag-4",
  "knowledge.cls-tip-tag-5",
  // 复用的词条
  "knowledge.zn-mode-aria",
  "knowledge.zn-count-zones",
  "knowledge.rg-format-structure",
  "exam.class-column",
  "radio.rule",
  "radio.callsign-knowledge-hub",
  "radio.callsign-lookup",
  "radio.enter-a-callsign-to-analyze",
  "radio.taking-bg4xyz-as-an",
  "radio.callsign-structure",
  "radio.chinese-station-class-second",
  "radio.call-area-table",
  "radio.slash-suffix",
  "radio.callsign-rules",
  "radio.callsign-example",
  "radio.see-prefix-page-for",
  "shell.callsign-prefixes",
  "tools.callsign-knowledge",
];

fn source_catalog(lang: &str) -> HashMap<String, serde_json::Value> {
  let dir = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    .join("../../data/i18n")
    .join(lang);
  let entries = std::fs::read_dir(&dir).unwrap_or_else(|e| panic!("读不到 {}：{e}", dir.display()));
  let mut out = HashMap::new();
  for entry in entries {
    let path = entry.expect("读取词典目录失败").path();
    if path.extension().and_then(|ext| ext.to_str()) != Some("json") {
      continue;
    }
    let text = std::fs::read_to_string(&path).expect("读取源词典失败");
    let value: serde_json::Value = serde_json::from_str(&text).expect("源词典必须是合法 JSON");
    for (key, value) in value.as_object().expect("源词典顶层应为对象") {
      out.insert(key.clone(), value.clone());
    }
  }
  out
}

#[test]
fn counts_and_meta_derive_from_the_core_tables() {
  assert_eq!(field_count_text(), "12 解析字段");
  assert_eq!(row_count_text(), "26 表行");
  assert_eq!(rule_count_text(), "6 条规则");
  assert_eq!(dx_count_text(), "5 项 DX 判读");
  assert_eq!(tip_count_text(), "5 条用法");
  assert_eq!(anatomy_meta_text(), "示例 BG4XYZ · 5 段");
  assert_eq!(decode_meta_text(), "本地 12 项 · 在线 5 项");
  assert_eq!(atlas_meta_text(), "4 张表 · 26 表行 · 6 条规则");
  assert_eq!(map_meta_text(), "CQ 40 / ITU 90");
  assert_eq!(map_mode_cq_text(), "CQ（40）");
  assert_eq!(map_mode_itu_text(), "ITU（90）");
  assert_eq!(anatomy_count(), 5);
  assert_eq!(CALLSIGN_RULES.len(), 6);
  assert_eq!(CALLSIGN_TIPS.len(), 5);
  assert_eq!(DX_FACT_IDS.len(), 5);
  assert_eq!(ONLINE_FIELDS.len(), 5);
}

#[test]
fn readout_values_derive_from_core() {
  let parsed = readout_parsed();
  assert_eq!(parsed.value, "12");
  assert_eq!(parsed.label, "本地解析");
  assert_eq!(parsed.note, "项 · 离线可用");
  let dxcc = readout_dxcc();
  assert_eq!(dxcc.value, entity_count().to_string());
  assert_eq!(dxcc.value, "340");
  assert_eq!(dxcc.label, "DXCC 前缀库");
  assert_eq!(dxcc.note, "实体 · 内置");
  let atlas = readout_atlas();
  assert_eq!(atlas.value, "26");
  assert_eq!(atlas.label, "参考台账");
  assert_eq!(atlas.note, "行 · 4 张表");
  let zones = readout_zones();
  assert_eq!(zones.value, format!("{:02}", ZONE_SCHEMES.len()));
  assert_eq!(zones.value, "02");
  assert_eq!(zones.label, "分区制式");
  assert_eq!(zones.note, "套 · CQ 40 / ITU 90");
}

#[test]
fn labels_cover_every_core_field_and_segment() {
  // 12 个本地解析字段都有登记的中文文案（不是回退原键）。
  for id in all_field_ids() {
    let label = field_label(id);
    assert_ne!(label, id, "{id} 没有登记字段文案");
    assert!(!label.is_empty(), "{id} 文案为空");
  }
  for id in ONLINE_FIELDS {
    let label = online_field_label(id);
    assert_ne!(label, *id, "{id} 没有登记在线字段文案");
  }
  assert_eq!(online_fields_text(), "姓名 · QTH · 网格 · 国家 · 数据来源");
  assert_eq!(group_title("identity"), "身份 / IDENTITY");
  assert_eq!(group_title("anatomy"), "结构 / ANATOMY");
  assert_eq!(group_title("relation"), "关系 / RELATION");
  assert_eq!(anatomy(0).role, "prefix");
  assert_eq!(seg_label(0), "前缀 / PREFIX");
  assert_eq!(seg_label(4), "斜杠后缀 / SLASH");
  assert_eq!(seg_note(0), "国家 / 地区代号");
  assert_eq!(seg_note(2), "上海 · 山东 · 江苏");
  assert_eq!(seg_note(4), "可选 · 操作方式 / 异地");
  assert_eq!(tip_tag(0), "离线");
  assert_eq!(tip_tag(4), "查表");
  assert_eq!(tip_tone(0), "green");
  assert_eq!(tip_tone(3), "accent");
  assert_eq!(
    t("knowledge.cls-anatomy-title"),
    "01 解剖条 / ANATOMY STRIP"
  );
}

#[test]
fn dictionary_has_every_page_key_in_all_locales() {
  for lang in ["zh", "en", "es"] {
    let catalog = source_catalog(lang);
    for key in PAGE_KEYS {
      let value = catalog
        .get(*key)
        .unwrap_or_else(|| panic!("{lang} 缺少词条 {key}"));
      let present = match value {
        serde_json::Value::String(s) => !s.is_empty(),
        serde_json::Value::Object(map) => map.contains_key("other"),
        _ => false,
      };
      assert!(present, "{lang} 的 {key} 为空或缺少复数变体");
    }
  }
}
