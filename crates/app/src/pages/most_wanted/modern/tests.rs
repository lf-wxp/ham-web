//! 现代风 `/most-wanted` 的文案与派生单测：词条齐全、无设计期说明、读数与 aria 文本由 core 派生。

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、阶梯样本、读数、实时榜、猎取清单、读法与策略）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "shell.dxcc-most-wanted",
  "log.dxcc-most-wanted-list",
  "log.rarity-concepts",
  "log.chasing-strategy",
  "log.search-prefix-or-entity",
  "log.worked",
  "log.fetching-the-live-list",
  "log.the-live-list-is",
  "log.data-from-club-log",
  "radio.rarity",
  "radio.log",
  "rpg.dex-unit",
  "knowledge.fl-readpath-aria",
  "knowledge.aw-readpath-label",
  "knowledge.anz-scope-label",
  "knowledge.fl-readout-aria",
  "knowledge.rare-kicker",
  "knowledge.rare-title-en",
  "knowledge.rare-count-entities",
  "knowledge.rare-count-levels",
  "knowledge.rare-count-live",
  "knowledge.rare-intro",
  "knowledge.rare-readpath-1",
  "knowledge.rare-readpath-2",
  "knowledge.rare-readpath-3",
  "knowledge.rare-tag-live",
  "knowledge.rare-tag-watch",
  "knowledge.rare-scope",
  "knowledge.rare-specimen-head",
  "knowledge.rare-specimen-tag",
  "knowledge.rare-specimen-note",
  "knowledge.rare-specimen-foot",
  "knowledge.rare-specimen-foot-right",
  "knowledge.rare-specimen-aria",
  "knowledge.rare-readout-entities",
  "knowledge.rare-readout-live",
  "knowledge.rare-readout-notes",
  "knowledge.rare-readout-unit-levels",
  "knowledge.rare-readout-unit-count",
  "knowledge.rare-readout-entities-note",
  "knowledge.rare-readout-levels-note",
  "knowledge.rare-readout-live-note",
  "knowledge.rare-readout-notes-note",
  "knowledge.rare-live-title",
  "knowledge.rare-live-meta",
  "knowledge.rare-live-intro",
  "knowledge.rare-live-state-loading",
  "knowledge.rare-live-state-ready",
  "learning.unavailable",
  "knowledge.rare-live-source",
  "knowledge.rare-live-legend-adif",
  "knowledge.rare-live-legend-bar",
  "knowledge.rare-live-row-aria",
  "knowledge.rare-live-grid-aria",
  "knowledge.rare-live-foot-2",
  "knowledge.rare-live-fallback-link",
  "knowledge.rare-watch-title",
  "knowledge.rare-watch-meta",
  "knowledge.rare-watch-intro",
  "knowledge.rare-search-label",
  "knowledge.rare-search-hint",
  "knowledge.rare-progress-manual",
  "knowledge.rare-checkbox-aria",
  "radio.not-worked-label",
  "knowledge.rare-source-log",
  "knowledge.rare-empty",
  "knowledge.rare-watch-foot-1",
  "knowledge.rare-watch-foot-2",
  "knowledge.rare-notes-title",
  "knowledge.rare-notes-meta",
  "knowledge.rare-concepts-meta",
  "knowledge.rare-tips-meta",
  "knowledge.rare-notes-foot",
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
  "示例状态",
  "CORE ORDER",
  "固定行动色",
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
  assert_eq!(entity_count_text(), "20 个内置实体");
  assert_eq!(level_count_text(), "3 档稀有度");
  assert_eq!(live_count_text(), "实时榜最多 30 条");
  assert!(scope_text().contains("20 个常被追的稀有前缀"));
  assert_eq!(
    specimen_note_text(),
    "三档合计 5 + 11 + 4：结构示意，不含个人进度。"
  );
  assert_eq!(specimen_foot_right_text(), "20 · 3 档");
  assert_eq!(
    specimen_aria_text(),
    "结构示意：20 个内置稀有实体按 极稀有 5、稀有 11、较稀有 4 三档分组；这是结构示意，不是实时榜单，也不含个人进度。"
  );

  let cells = readout_cells();
  assert_eq!(cells.len(), 4);
  let values: Vec<&str> = cells.iter().map(|cell| cell.value.as_str()).collect();
  assert_eq!(values, ["20", "03", "30", "08"]);
  let units: Vec<&str> = cells.iter().map(|cell| cell.unit.as_str()).collect();
  assert_eq!(units, ["个", "档", "条目", "条目"]);
  let labels: Vec<&str> = cells.iter().map(|cell| cell.label.as_str()).collect();
  assert_eq!(labels, ["内置实体", "稀有度", "实时上限", "概念与策略"]);
  let notes: Vec<&str> = cells.iter().map(|cell| cell.note.as_str()).collect();
  assert_eq!(
    notes,
    [
      "常追前缀 20 条",
      "5 · 11 · 4 三档",
      "Club Log · 缓存 6 小时",
      "概念 4 · 策略 4",
    ]
  );
  let tones: Vec<&str> = cells.iter().map(|cell| cell.tone).collect();
  assert_eq!(tones, ["accent", "gold", "blue", "violet"]);

  assert_eq!(
    live_meta_text(),
    "Club Log · 最多 30 条 · 服务端缓存 6 小时"
  );
  assert_eq!(live_row_aria_text(1, 344), "第 1 名，ADIF 编号 344");
  assert!(live_grid_aria_text(30).contains("30 条"));
  assert!(live_foot_2_text().contains("30 条"));
  assert!(live_foot_2_text().contains("服务端缓存 6 小时"));

  assert_eq!(
    watch_meta_text(),
    "20 个内置实体 · 手动勾选 + 日志识别 · 本地保存"
  );
  assert_eq!(search_hint_text(3), "3 / 20 条 · 不区分大小写");
  // 进度分计与组头已通联数的标签复用既有词条，数值与文案分开渲染（数值加粗）。
  assert_eq!(t("knowledge.rare-progress-manual"), "手动");
  assert_eq!(t("radio.log"), "日志");
  assert_eq!(t("log.worked"), "已通联");
  assert_eq!(pad2(2), "02");
  assert_eq!(progress_value_text(6), "06 / 20");
  assert_eq!(
    checkbox_aria_text("朝鲜", "P5", true, false),
    "朝鲜（P5），已通联"
  );
  assert_eq!(
    checkbox_aria_text("朝鲜", "P5", true, true),
    "朝鲜（P5），已通联；来源：通联日志"
  );
  assert_eq!(
    checkbox_aria_text("朝鲜", "P5", false, false),
    "朝鲜（P5），未通联"
  );
  assert_eq!(empty_text(), "没有匹配的前缀或实体；清空关键词恢复 20 条。");

  assert_eq!(notes_meta_text(), "4 条概念 · 4 条策略");
  assert_eq!(concepts_meta_text(), "CONCEPTS · 4");
  assert_eq!(tips_meta_text(), "FIELD NOTES · 4");

  for text in [
    t("knowledge.rare-intro"),
    t("knowledge.rare-live-intro"),
    t("knowledge.rare-watch-intro"),
    t("knowledge.rare-watch-foot-1"),
    t("knowledge.rare-watch-foot-2"),
    t("knowledge.rare-notes-foot"),
    scope_text(),
    specimen_aria_text(),
    specimen_note_text(),
    watch_meta_text(),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
    assert!(!text.contains("knowledge."), "词条未命中词典：{text}");
  }
}

/// 读源词典（`data/i18n/{lang}/*.json`）：非中文词条在单测里不走运行时语言包，`t()` 会回退中文。
fn source_catalog(lang: &str) -> std::collections::HashMap<String, serde_json::Value> {
  let dir = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    .join("../../data/i18n")
    .join(lang);
  let entries = std::fs::read_dir(&dir).unwrap_or_else(|e| panic!("读不到 {}：{e}", dir.display()));
  let mut out = std::collections::HashMap::new();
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
fn page_keys_resolve_in_every_locale() {
  // 三份源词典逐一核对：key 必须存在且有非空译文（复数取 other）；en / es 不得残留中文。
  let catalogs = ["zh", "en", "es"].map(|lang| (lang, source_catalog(lang)));
  for (lang, catalog) in &catalogs {
    for key in PAGE_KEYS {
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
      if *lang != "zh" {
        assert!(
          !crate::i18n::has_cjk(&text),
          "{lang} {key} 仍含中文：{text}"
        );
      }
    }
  }
  // 当前语言（中文）下真走一次 t()，确认 key 未被运行时改写。
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(
      !text.is_empty() && text != *key,
      "词条 {key} 未命中词典：{text}"
    );
  }
}
