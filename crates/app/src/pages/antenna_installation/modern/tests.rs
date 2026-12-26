//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_installation::{INSTALL_GATES, INSTALL_SUPPORTS};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.ai-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_ai_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".ai-")) {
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
  assert_eq!(support_count_text(), "3 种支撑");
  assert_eq!(tip_count_text(), "4 条要点");
  assert_eq!(related_count_text(), "3 条相关主题");
  assert_eq!(record_count(), 7);
  assert_eq!(readout_supports_sub_text(), "便携撑杆 / 桅杆 / 铁塔");
  assert_eq!(readout_tips_sub_text(), "高度 / 拉线 / 进线 / 安全");
  assert_eq!(readout_records_sub_text(), "3 行 + 4 条 · 全部列出");
  assert_eq!(related_count(), 3);
  assert_eq!(related_sub_text(), "射频安全 · 接地与防雷 · 天线型式");
  assert_eq!(ladder_meta_text(), "3 级 · 方式 / 规模 / 用途");
  assert_eq!(gates_meta_text(), "4 条 · H/G/F/S");
  for text in [
    support_count_text(),
    tip_count_text(),
    related_count_text(),
    readout_records_sub_text(),
    ladder_meta_text(),
    gates_meta_text(),
  ] {
    assert!(!text.contains("{}"), "计数里残留占位符：{text}");
  }
}

#[test]
fn support_and_gate_labels_resolve() {
  for support in INSTALL_SUPPORTS {
    let key = support_tag_key(support.key).expect("支撑标签词条");
    let text = t(key);
    assert!(
      !text.is_empty() && text != key,
      "{} 缺少标签译文",
      support.key
    );
    assert_eq!(support_tag_text(support.key), text);
  }
  assert_eq!(support_tag_key("unknown"), None);
  assert_eq!(support_tag_text("unknown"), "");

  for gate in INSTALL_GATES {
    let name_key = gate_name_key(gate.key).expect("关名词条");
    let short_key = gate_short_key(gate.key).expect("摘录词条");
    let name = t(name_key);
    let short = t(short_key);
    assert!(
      !name.is_empty() && name != name_key,
      "{} 缺少关名词条",
      gate.key
    );
    assert!(
      !short.is_empty() && short != short_key,
      "{} 缺少摘录词条",
      gate.key
    );
    assert_eq!(gate_name_text(gate.key), name);
    assert_eq!(gate_short_text(gate.key), short);
  }
  // 关名「高度」复用既有 `radio.altitude-label`（中文即「高度」）。
  assert_eq!(gate_name_text("height"), "高度");
  assert_eq!(gate_name_key("unknown"), None);
  assert_eq!(gate_name_text("unknown"), "");
  assert_eq!(gate_short_key("unknown"), None);
  assert_eq!(gate_short_text("unknown"), "");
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
    "不写 URL",
    "外壳追加",
    "全量上页",
  ];
  // en / es 同口径：设计期说明（来源 / 派生 / 契约 / 外壳 / 签名徽标）不进产品文案。
  let latin_forbidden = [
    "verbatim",
    "core",
    "static",
    "sig ·",
    "no calc",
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
  let zh_source = source_ai_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_ai_copy(lang)).collect();
  assert_eq!(zh_source.len(), 30, "zh ai 词条数应为 30");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 30, "{lang} ai 词条数应为 30");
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
      }
    }
  }
}
