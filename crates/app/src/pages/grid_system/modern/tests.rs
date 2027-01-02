//! 现代风 `/grid` 的文案与派生单测：词条齐全、无设计期说明、计数与读数由 core 派生。
//!
//! 位数、示例码、短精度、用途短句、缩放格数与字位由 `ham-web-core` 的测试覆盖；
//! 这里只核对三语词条与显示结果。

use std::collections::HashMap;

use ham_web_core::grid_system::{
  GRID_LEVELS, GRID_NOTES, grid_level_example, grid_level_name, grid_level_short, grid_level_use,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、三块面板、图注与 aria）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.gr-kicker",
  "knowledge.gr-title-en",
  "knowledge.gr-scope",
  "knowledge.gr-link-tools",
  "knowledge.gr-index-title",
  "knowledge.gr-index-range",
  "knowledge.gr-index-aria",
  "knowledge.gr-level-name-3",
  "knowledge.gr-level-name-4",
  "knowledge.gr-short-1",
  "knowledge.gr-short-2",
  "knowledge.gr-short-3",
  "knowledge.gr-short-4",
  "knowledge.gr-use-1",
  "knowledge.gr-use-3",
  "knowledge.gr-use-4",
  "knowledge.gr-bits-unit",
  "knowledge.gr-standard",
  "knowledge.gr-chars-title",
  "knowledge.gr-chars-meta",
  "knowledge.gr-plate-title",
  "knowledge.gr-code-aria",
  "knowledge.gr-pair-aria",
  "knowledge.gr-ghost-aria",
  "knowledge.gr-note-no-example",
  "knowledge.gr-readbar-lon-en",
  "knowledge.gr-readbar-lat-en",
  "knowledge.gr-readbar-std-en",
  "knowledge.gr-chars-foot",
  "knowledge.gr-ladder-title",
  "knowledge.gr-zoom-numeric",
  "knowledge.gr-zoom-unknown",
  "knowledge.gr-zoom-title",
  "knowledge.gr-zoom-sub",
  "knowledge.gr-zoom-label-cells",
  "knowledge.gr-zoom-label-none",
  "knowledge.gr-zoom-factor-unknown",
  "knowledge.gr-zoom-note",
  "knowledge.gr-example-empty",
  "knowledge.gr-ladder-foot",
  "knowledge.gr-notes-title",
  "knowledge.gr-note-key-order",
  "knowledge.gr-note-key-standard",
  "knowledge.gr-note-key-cross",
  "knowledge.gr-glyph-lon",
  "knowledge.gr-glyph-lat",
  // 复用的词条
  "knowledge.radiogram-field",
  "log.grid",
  "knowledge.dvn-tier-tag-t2",
  "radio.maidenhead-grid-locator",
  "radio.grid-levels-precision-uses",
  "radio.longitude",
  "radio.latitude",
  "shell.grid-map",
  "knowledge.rst-level-count",
  "knowledge.eqsl-count-notes",
  "exam.formula-item-count",
  "common.pair",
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
  assert_eq!(level_count_text(), "4 级");
  assert_eq!(note_count_text(), "3 条说明");
  assert_eq!(zoom_numeric_text(), "3 级有数值");
  assert_eq!(zoom_unknown_text(), "1 级未给数值");
  assert_eq!(ladder_meta_text(), "4 级 · 3 级有数值 · 1 级未给数值");
  assert_eq!(notes_meta_text(), "3 条");
  assert_eq!(locator_text(), "OM89EW");
  assert_eq!(chars_meta_text(), "OM89EW · 6 位示例 + 2 位扩展");
  assert_eq!(
    axis_positions_text(),
    ("1 · 3 · 5".to_owned(), "2 · 4 · 6".to_owned())
  );
  assert_eq!(axis_legend_text(), "LON · LAT · LON · LAT · LON · LAT");
  assert_eq!(ghost_extra_text(), "+2");
  assert_eq!(GRID_LEVELS.len(), 4);
  assert_eq!(GRID_NOTES.len(), 3);
}

#[test]
fn chinese_labels_match_the_core_strings() {
  for index in 0..GRID_LEVELS.len() {
    assert_eq!(level_name_text(index), grid_level_name(index).unwrap());
    assert_eq!(level_short_text(index), grid_level_short(index).unwrap());
    assert_eq!(level_use_text(index), grid_level_use(index).unwrap());
    assert_eq!(
      level_bit_text(index),
      GRID_LEVELS[index].0.strip_suffix(" 位").unwrap()
    );
  }
  assert_eq!(level_name_text(0), "字段");
  assert_eq!(level_name_text(1), "网格");
  assert_eq!(level_name_text(2), "子网格");
  assert_eq!(level_name_text(3), "扩展精度");
  assert_eq!(level_short_text(2), "5′ × 2.5′");
  assert_eq!(level_use_text(1), "最常用");
  assert_eq!(level_use_text(3), "卫星、测向");
  assert_eq!(level_example(1), "OM89");
  assert_eq!(level_example(3), "");
  assert_eq!(standard_example(), "OM89");
  assert_eq!(pair_char_text(0, 0), "O");
  assert_eq!(pair_char_text(2, 1), "W");
  assert_eq!(lon_word_text(), "经度");
  assert_eq!(lat_word_text(), "纬度");
  assert_eq!(lon_tag_text(), "LONGITUDE");
  assert_eq!(lat_tag_text(), "LATITUDE");
  assert_eq!(standard_tag_text(), "STANDARD EXCHANGE");
  for (index, expected) in ["×1", "×10", "×24", "×?"].into_iter().enumerate() {
    assert_eq!(zoom_factor_text(index), expected);
  }
  assert_eq!(zoom_label_text(0), "10 × 10 格");
  assert_eq!(zoom_label_text(1), "1 / 10 × 1 / 10");
  assert_eq!(zoom_label_text(2), "1 / 24 × 1 / 24");
  assert_eq!(zoom_label_text(3), "未给细分");
  assert_eq!(zoom_factors(), [10, 24]);
  assert_eq!(
    zoom_note_text(),
    "10 × 10 与 24 × 24 只表示上一级被细分的格数，不是地图，也不按面积等比。"
  );
  assert_eq!(example_empty_text(), "— 未给示例");
  assert_eq!(no_example_text(), "未给示例");
  assert_eq!(ladder_foot_text(), "8 位没有数值精度，不折算成公里。");
  assert_eq!(
    chars_foot_text(),
    "8 位只标扩展精度，没有示例，也没有细分规则。"
  );
}

#[test]
fn aria_labels_name_each_group_and_flag_the_standard() {
  assert_eq!(pair_aria_text(0), "字段 FIELD：O M，20° × 10°");
  assert_eq!(pair_aria_text(1), "网格 SQUARE：8 9，2° × 1° · 交换标准");
  assert_eq!(pair_aria_text(2), "子网格 SUBSQUARE：E W，5′ × 2.5′");
  assert_eq!(
    ghost_aria_text(),
    "扩展精度 EXTENDED：+2 位，更高精度，未给示例"
  );
  assert_eq!(code_aria_text(), "OM89EW 加 2 位扩展精度的字位拆解");
  assert_eq!(note_key_text(0), "LON → LAT");
  assert_eq!(note_key_text(1), "4 位 / STANDARD");
  assert_eq!(note_key_text(2), "CROSS / TOOLS");
  assert_eq!(note_kind(0), "order");
  assert_eq!(note_kind(1), "standard");
  assert_eq!(note_kind(2), "cross");
  assert_eq!(note_tone(0), "accent");
  assert_eq!(note_tone(1), "gold");
  assert_eq!(note_tone(2), "blue");
  assert_eq!(
    (0..GRID_LEVELS.len()).map(level_tone).collect::<Vec<_>>(),
    ["accent", "gold", "blue", "green"]
  );
  assert!(level_is_standard(1));
  assert_eq!(
    (0..GRID_LEVELS.len())
      .filter(|&index| level_is_standard(index))
      .count(),
    1
  );
  assert_eq!(glyph_first_char(), "O");
  assert_eq!(glyph_second_char(), "M");
}

#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.trim().is_empty() && text != *key, "缺少词条：{key}");
  }
  assert_eq!(t("knowledge.gr-scope").matches("{}").count(), 2);
  assert_eq!(scope_parts().len(), 3);
  assert_eq!(tools_link_text(), "距离 / 方位");
}

#[test]
fn page_keys_resolve_in_every_locale() {
  let catalogs = ["zh", "en", "es"].map(|lang| (lang, source_catalog(lang)));
  let zh = &catalogs[0].1;
  let placeholder_count = |value: &serde_json::Value| -> Vec<usize> {
    let count = |text: &str| text.matches("{}").count();
    match value {
      serde_json::Value::String(text) => vec![count(text)],
      serde_json::Value::Object(forms) => forms
        .values()
        .map(|v| count(v.as_str().expect("复数变体必须是字符串")))
        .collect(),
      _ => panic!("词条应为字符串或复数对象"),
    }
  };
  for key in PAGE_KEYS {
    let expected = placeholder_count(zh.get(*key).unwrap_or_else(|| panic!("zh 缺少 {key}")));
    assert_eq!(expected.len(), 1, "zh 词条 {key} 应为单条文本");
    let expected = expected[0];
    for (lang, catalog) in &catalogs {
      let value = catalog
        .get(*key)
        .unwrap_or_else(|| panic!("{lang} 源词典缺少 {key}"));
      let text = match value {
        serde_json::Value::String(text) => text.clone(),
        serde_json::Value::Object(forms) => forms
          .get("other")
          .and_then(serde_json::Value::as_str)
          .unwrap_or_else(|| panic!("{lang} {key} 缺少复数 other 变体"))
          .to_owned(),
        _ => panic!("{lang} {key} 应为字符串或复数对象"),
      };
      assert!(!text.trim().is_empty(), "{lang} {key} 译文为空");
      assert_ne!(text, *key, "{lang} {key} 未命中词条");
      assert!(
        !text.contains("knowledge."),
        "{lang} {key} 含未解析 key：{text}"
      );
      if *lang != "zh" {
        assert!(
          !crate::i18n::has_cjk(&text),
          "{lang} {key} 仍含中文：{text}"
        );
      }
      for count in placeholder_count(value) {
        assert_eq!(
          count, expected,
          "{lang} {key} 占位符个数与中文不一致：{value}"
        );
      }
    }
  }
}

#[test]
fn reader_copy_has_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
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
      "GRID_LEVELS",
      "GRID_NOTES",
    ] {
      assert!(
        !text.contains(forbidden),
        "{key} 含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

#[test]
fn core_levels_translate_through_the_knowledge_dictionary() {
  assert_eq!(
    crate::data::kt_tracked(GRID_LEVELS[0].2),
    "经度 20° × 纬度 10°，覆盖大区域。"
  );
  assert_eq!(
    crate::data::kt_tracked(GRID_NOTES[1]),
    "通联中通常交换 4 位网格（如 OM89），用于距离与方向计算。"
  );
  for index in 0..3 {
    assert!(grid_level_example(index).is_some());
  }
}
