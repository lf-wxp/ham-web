//! 现代风 `/repeater` 的文案与派生单测：词条齐全、计数与读数由 core 派生、元数据对齐。

use std::collections::HashMap;

use ham_web_core::chirp_csv::SkipCounts;
use ham_web_core::repeater::{
  DIGITAL_ACCESS, DIGITAL_CHAIN, DIGITAL_GATEWAYS, INTERNET_GATEWAYS, INTERNET_TAGS,
  PRINCIPLE_SHAPES, REPEATER_CONCEPTS, digital_hotspot_count, digital_kind_tone,
  digital_protocol_count,
};

use super::labels::*;

/// 读者文案（页头、四块面板、图注与 aria）用到的全部词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.rpt-kicker",
  "knowledge.rpt-title-en",
  "knowledge.rpt-scope",
  "knowledge.mdm-concept-count",
  "knowledge.rpt-count-digital",
  "knowledge.rpt-count-gateways",
  "knowledge.rpt-count-hotspots",
  "knowledge.rpt-desk-state-idle",
  "knowledge.rpt-count-desk",
  "knowledge.dm-kind-count",
  "knowledge.dcm-protocol-count",
  "knowledge.rpt-count-sets",
  "knowledge.rpt-unit-desk",
  "knowledge.rpt-path-title",
  "knowledge.rpt-path-remote",
  "knowledge.rpt-path-01-note",
  "knowledge.rpt-path-02-name",
  "knowledge.rpt-path-02-note",
  "knowledge.rpt-path-03-name",
  "knowledge.cb-flow-who-local",
  "knowledge.rpt-path-04-name",
  "knowledge.rpt-local-file",
  "knowledge.rpt-path-foot",
  "knowledge.rpt-readout-principles",
  "knowledge.rpt-readout-principles-note",
  "knowledge.rpt-readout-digital",
  "knowledge.rpt-readout-gateways",
  "knowledge.rpt-readout-desk",
  "knowledge.rpt-readout-desk-note",
  "knowledge.ft8-modes-meta",
  "knowledge.fl-readout-aria",
  "knowledge.rpt-basics-title",
  "knowledge.aa-primer-meta",
  "knowledge.rpt-basics-intro",
  "knowledge.rpt-basics-note",
  "knowledge.rpt-viz-rx",
  "knowledge.dvn-hop-repeater",
  "knowledge.rpt-viz-tx",
  "knowledge.rpt-viz-duplex-cap",
  "knowledge.ft8-vhf-mark",
  "knowledge.rpt-viz-uhf",
  "knowledge.rpt-viz-vhf-mhz",
  "knowledge.rpt-viz-uhf-mhz",
  "knowledge.rpt-viz-offset-cap",
  "morse.match-label",
  "knowledge.rpt-viz-open",
  "knowledge.rpt-viz-mismatch",
  "knowledge.rpt-viz-closed",
  "knowledge.rpt-viz-tone-cap",
  "knowledge.rpt-viz-send",
  "knowledge.rpt-viz-return",
  "knowledge.rpt-viz-echo-cap",
  "knowledge.rpt-net-title",
  "knowledge.rpt-net-meta",
  "knowledge.rpt-net-note",
  "knowledge.rpt-net-access",
  "knowledge.rpt-desk-title",
  "knowledge.rpt-desk-intro",
  "knowledge.rpt-steps-aria",
  "knowledge.rpt-step-1",
  "knowledge.rpt-step-4",
  "knowledge.rpt-chirp-title",
  "knowledge.rpt-summary-foot",
  "knowledge.rpt-results-aria",
  "knowledge.rpt-no-match",
  "knowledge.rpt-map-tag",
  "knowledge.rpt-desk-note",
  "knowledge.rpt-voip-title",
  "knowledge.rpt-voip-intro",
  "knowledge.rpt-voip-note",
  "knowledge.rpt-voip-id",
  // 复用的词条
  "shell.repeaters-gateways",
  "radio.repeater-principles-digital-repeaters",
  "radio.country-region",
  "radio.country-region-e-g",
  "radio.filter",
  "radio.filter-callsign-city",
  "radio.records",
  "radio.offset",
  "radio.ctcss",
  "radio.city",
  "radio.use",
  "radio.status-column",
  "radio.data-from-the-public",
  "radio.lookup-failed-or-no",
  "radio.chirp-hint",
  "radio.chirp-only-amateur-bands",
  "radio.chirp-skip-off-air",
  "radio.chirp-export",
  "radio.chirp-exported",
  "radio.chirp-skipped-bad-frequency",
  "radio.chirp-skipped-off-air",
  "radio.chirp-skipped-out-of-band",
  "radio.chirp-skipped-unsupported-tone",
  "radio.horizon-column",
  "radio.horizon-draw",
  "radio.horizon-drawn",
  "radio.horizon-draw-aria",
  "radio.horizon-no-coords",
  "radio.horizon-title",
  "radio.horizon-height",
  "radio.horizon-height-placeholder",
  "radio.horizon-need-height",
  "radio.horizon-bad-height",
  "radio.horizon-radius",
  "radio.horizon-map-aria",
  "radio.horizon-note",
  "log.callsign",
  "log.look-up",
  "log.looking-up",
  "log.close",
  "contest.freq",
  "common.enter-a-country-region",
  "exam.formula-item-count",
  "knowledge.dvn-chain-payload-label",
  "knowledge.por-result-failed-tag",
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
  assert_eq!(
    head_count_text(),
    "4 概念 · 4 数字中继 · 3 互联网网关 · 1 查询台"
  );
  assert_eq!(basics_meta_text(), "4 条概念");
  assert_eq!(net_meta_text(), "4 种 · 3 协议 + 1 热点");
  assert_eq!(voip_meta_text(), "3 套");
  assert_eq!(path_cache_text(), "7 天缓存 · 最多 500 条");
  assert_eq!(readout_desk_note(), "RepeaterBook · 7 天缓存");
  assert_eq!(readout_digital_note(), "3 协议 + 1 热点");
  assert_eq!(readout_principles_note(), "异频 / 频差 / 亚音 / 回波");
  assert_eq!(readout_gateways_note(), "EchoLink · IRLP · AllStar");
  assert!(desk_note_text().contains("7 天"));
  assert!(desk_note_text().contains("500 条"));
  assert!(desk_note_text().contains("9000"));
}

#[test]
fn metadata_lines_up_with_the_core_tables() {
  assert_eq!(PRINCIPLE_SHAPES.len(), REPEATER_CONCEPTS.len());
  assert_eq!(DIGITAL_ACCESS.len(), DIGITAL_GATEWAYS.len());
  assert_eq!(INTERNET_TAGS.len(), INTERNET_GATEWAYS.len());
  assert_eq!(DIGITAL_CHAIN.len(), 4);
  assert_eq!(digital_protocol_count(), 3);
  assert_eq!(digital_hotspot_count(), 1);
  let tones: Vec<&str> = DIGITAL_GATEWAYS
    .iter()
    .map(|(_, kind, _)| digital_kind_tone(kind))
    .collect();
  assert_eq!(tones, vec!["", "blue", "", "gold"]);
}

#[test]
fn export_text_helpers_cover_every_skip_reason() {
  assert_eq!(exported_text(2), "已导出 2 条");
  let skipped = SkipCounts {
    bad_frequency: 1,
    off_air: 2,
    out_of_band: 0,
    unsupported_tone: 1,
  };
  assert_eq!(
    skip_lines(&skipped),
    vec![
      "1 条因频率缺失或无效被跳过".to_owned(),
      "2 条因已停用被跳过".to_owned(),
      "1 条因亚音不是标准 CTCSS 被跳过".to_owned(),
    ]
  );
  assert!(skip_lines(&SkipCounts::default()).is_empty());
  assert_eq!(or_dash(""), "—");
  assert_eq!(or_dash("88.5"), "88.5");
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
