//! 这里只核对词条与显示结果；派生、计数与数据由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::repeater_build::{REPEATER_BUILD_META, REPEATER_MAINT_META};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.rpb-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_copy(lang: &str) -> HashMap<String, Vec<String>> {
  let path = format!(
    "{}/../../data/i18n/{lang}/knowledge.json",
    env!("CARGO_MANIFEST_DIR")
  );
  let text = std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("读不到源词典 {path}：{e}"));
  let value: serde_json::Value = serde_json::from_str(&text).expect("源词典必须是合法 JSON");
  let map = value.as_object().expect("源词典顶层应为对象");
  let mut out = HashMap::new();
  for (key, value) in map {
    // 拼开写，避免 i18n-check 把前缀当词条 key。
    if !key.starts_with(concat!("knowledge", ".rpb-")) {
      continue;
    }
    let texts: Vec<String> = match value {
      serde_json::Value::String(s) => vec![s.clone()],
      serde_json::Value::Object(forms) => forms
        .values()
        .map(|form| {
          form
            .as_str()
            .unwrap_or_else(|| panic!("{lang} {key} 的复数形式应为字符串"))
            .to_owned()
        })
        .collect(),
      _ => panic!("{lang} {key} 应为字符串或复数对象"),
    };
    out.insert(key.clone(), texts);
  }
  out
}

#[test]
fn counts_and_meta_follow_the_source_rows() {
  assert_eq!(build_count_text(), "5 个建设要素");
  assert_eq!(maint_count_text(), "4 条维护要点");
  assert_eq!(related_count_text(), "3 条相关主题");
  assert_eq!(related_count(), 3);
  assert_eq!(site_meta_text(), "5 项 · B1–B5");
  assert_eq!(maint_meta_text(), "4 条 · 检测 / 日志 / 防雷 / 合规");
  assert_eq!(
    plate_aria_text(),
    "中继台台站铭牌：5 个建设要素、4 条维护要点；双工器收发隔离度通常不低于 80 dB，频差示例 ±5 MHz"
  );
  for text in [
    build_count_text(),
    maint_count_text(),
    related_count_text(),
    site_meta_text(),
    maint_meta_text(),
    plate_aria_text(),
  ] {
    assert!(!text.contains("{}"), "计数里残留占位符：{text}");
  }
}

/// 跨域合并的中文词典：复用词的词条落在其它域文件（如 `filters.json`、`tools.json`）。
fn zh_flat() -> HashMap<String, String> {
  let dir = format!("{}/../../data/i18n/zh", env!("CARGO_MANIFEST_DIR"));
  let mut out = HashMap::new();
  for entry in std::fs::read_dir(&dir).expect("读不到 zh 词典目录") {
    let path = entry.expect("目录项").path();
    if path.extension().and_then(|e| e.to_str()) != Some("json") {
      continue;
    }
    let text = std::fs::read_to_string(&path).expect("读词典文件");
    let value: serde_json::Value = serde_json::from_str(&text).expect("词典必须是合法 JSON");
    for (key, value) in value.as_object().expect("顶层应为对象") {
      if let Some(text) = value.as_str() {
        out.insert(key.clone(), text.to_owned());
      }
    }
  }
  out
}

#[test]
fn core_labels_resolve_and_unknown_values_fall_back() {
  let zh = zh_flat();
  for meta in REPEATER_BUILD_META {
    let key = domain_key(meta.domain).unwrap_or_else(|| panic!("缺少分组词条：{}", meta.domain));
    assert_eq!(domain_text(meta.domain), t(key));
    assert_eq!(zh.get(key).map(String::as_str), Some(meta.domain));
    for &word in meta.words {
      let key = word_key(word).unwrap_or_else(|| panic!("缺少摘词词条：{word}"));
      assert_eq!(word_text(word), t(key));
      assert_eq!(
        zh.get(key).map(String::as_str),
        Some(word),
        "{word} 的中文词条与 core 值不一致"
      );
    }
  }
  for meta in REPEATER_MAINT_META {
    let key = tag_key(meta.tag).unwrap_or_else(|| panic!("缺少标签词条：{}", meta.tag));
    assert_eq!(tag_text(meta.tag), t(key));
    assert_eq!(zh.get(key).map(String::as_str), Some(meta.tag));
    for &object in meta.objects {
      let key = word_key(object).unwrap_or_else(|| panic!("缺少摘词词条：{object}"));
      assert_eq!(word_text(object), t(key));
      assert_eq!(
        zh.get(key).map(String::as_str),
        Some(object),
        "{object} 的中文词条与 core 值不一致"
      );
    }
  }
  // 未登记的值回落 core 原文，不静默落到第一项。
  assert_eq!(domain_key("unknown"), None);
  assert_eq!(tag_key("unknown"), None);
  assert_eq!(word_key("unknown"), None);
  assert_eq!(domain_text("unknown"), "unknown");
  assert_eq!(tag_text("unknown"), "unknown");
  assert_eq!(word_text("unknown"), "unknown");
}

#[test]
fn reader_copy_has_no_design_notes() {
  let zh_forbidden = [
    "逐字照录",
    "照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "路由外壳",
    "页尾",
    "版式状态",
    "数据契约",
    "族级参考",
    "STATIC",
    "SIG ·",
    "NO INPUT",
    "不写 URL",
    "外壳追加",
  ];
  // en / es 同口径：设计期说明（来源 / 派生 / 契约 / 外壳 / 签名徽标）不进产品文案。
  let latin_forbidden = [
    "verbatim",
    "core",
    "static",
    "sig ·",
    "no input",
    "data contract",
    "layout state",
    "family reference",
    "derived from",
    "source order",
    "route shell",
    "url",
  ];
  let check = |lang: &str, key: &str, text: &str| {
    assert!(
      !text.trim().is_empty() && text != key,
      "{lang} {key} 缺少译文"
    );
    let lowered = text.to_lowercase();
    for forbidden in zh_forbidden {
      assert!(
        !text.contains(forbidden),
        "{lang} {key} 含设计期说明「{forbidden}」：{text}"
      );
    }
    for forbidden in latin_forbidden {
      assert!(
        !lowered.contains(forbidden),
        "{lang} {key} 含设计期说明「{forbidden}」：{text}"
      );
    }
    if lang != "zh" {
      assert!(!crate::i18n::has_cjk(text), "{lang} {key} 仍含中文：{text}");
    }
  };
  let zh_source = source_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_copy(lang)).collect();
  assert_eq!(zh_source.len(), 52, "zh rpb 词条数应为 52");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 52, "{lang} rpb 词条数应为 52");
  }
  let all_keys: HashSet<&str> = zh_source
    .keys()
    .chain(sources.iter().flat_map(|source| source.keys()))
    .map(String::as_str)
    .collect();
  assert_eq!(sources[0].len(), sources[1].len(), "en / es 词条数应一致");
  assert_eq!(zh_source.len(), sources[0].len(), "zh / en 词条数应一致");
  for key in all_keys {
    let zh = t(key);
    check("zh", key, &zh);
    let zh_texts = zh_source
      .get(key)
      .unwrap_or_else(|| panic!("zh 缺少 {key}"));
    for text in zh_texts {
      check("zh", key, text);
    }
    for (lang, source) in locales.iter().zip(&sources) {
      let texts = source
        .get(key)
        .unwrap_or_else(|| panic!("{lang} 缺少 {key}"));
      for text in texts {
        check(lang, key, text);
        // 复数词条的占位符数量与中文一致。
        if let Some(zh_forms) = zh_source.get(key) {
          assert_eq!(
            text.matches("{}").count(),
            zh_forms[0].matches("{}").count(),
            "{lang} {key} 占位符数量不一致"
          );
        }
      }
    }
  }
}
