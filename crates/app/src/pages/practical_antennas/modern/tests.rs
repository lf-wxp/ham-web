//! 这里只核对词条与显示结果；数量、车道覆盖与比例由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::practical_antennas::{
  PRACTICAL_ANTENNAS_TABLE, PRACTICAL_LANES, practical_model_name,
};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.pt-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_pt_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".pt-")) {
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
  assert_eq!(concept_count_text(), "4 概念");
  assert_eq!(plan_count_text(), "5 方案");
  assert_eq!(model_count_text(), "2 模型");
  assert_eq!(segment_count_text(), "27 段文字");
  assert_eq!(figure_meta_text(), "4 场景 · 5 候选");
  assert_eq!(readout_rows_sub_text(), "4 条场景车道归拢");
  assert_eq!(readout_models_sub_text(), "2/5 挂 .nec 模板");
  assert_eq!(readout_tips_sub_text(), "发射侧 2 · 接收侧 2");
  assert_eq!(shortlist_meta_text(), "5 种 · 3 字段 + 模型 · 2/5 可加载");
  assert_eq!(notes_meta_text(), "4 条 · 4 图");
  assert_eq!(tips_meta_text(), "4 条 · 发射侧 2 + 接收侧 2");
  assert_eq!(group_meta_text("tx"), "2 条 · F1–F2");
  assert_eq!(group_meta_text("rx"), "2 条 · F3–F4");
  assert_eq!(tip_group_count("tx"), 2);
  assert_eq!(tip_group_count("rx"), 2);
}

#[test]
fn lane_and_group_keys_all_resolve() {
  for lane in PRACTICAL_LANES {
    for key in [lane_label_key(lane.key), lane_note_key(lane.key)] {
      let key = key.expect("已登记车道应有词条键");
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    assert!(matches!(lane.tone, "accent" | "blue" | "green" | "gold"));
  }
  for group in ["tx", "rx"] {
    let key = group_title_key(group).expect("已登记分组应有词条键");
    let text = t(key);
    assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
  }
  assert_eq!(lane_label_key("not-a-lane"), None);
  assert_eq!(lane_note_key("not-a-lane"), None);
  assert_eq!(group_title_key("not-a-group"), None);
}

#[test]
fn reader_copy_has_no_design_notes() {
  let zh_forbidden = [
    "逐字照录",
    "照录",
    "原文顺序",
    "顺序不变",
    "源顺序",
    "源自 core",
    "取自 core",
    "crates/",
    "路由外壳",
    "页尾",
    "版式状态",
    "数据契约",
    "族级参考",
    "呈现派生",
    "STATIC",
    "SIG ·",
    "不写 URL",
    "不新增数据",
  ];
  // en / es 同口径：设计期说明（来源 / 派生 / 契约 / 外壳 / 签名徽标）不进产品文案。
  let latin_forbidden = [
    "verbatim",
    "core",
    "static",
    "sig ·",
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
  // 中文走编译期内嵌词典 `t()`；en / es 读源词典（单测没有运行时语言包）。
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_pt_copy(lang)).collect();
  for (lang, source) in locales.iter().zip(&sources) {
    assert!(
      source.len() >= 99,
      "{lang} pt 词条缺少：{} 条",
      source.len()
    );
  }
  let all_keys: HashSet<&str> = sources
    .iter()
    .flat_map(|source| source.keys().map(String::as_str))
    .collect();
  assert_eq!(sources[0].len(), sources[1].len(), "en / es 词条数应一致");
  for key in all_keys {
    let zh = t(key);
    check("zh", key, &zh);
    for (lang, source) in locales.iter().zip(&sources) {
      let texts = source
        .get(key)
        .unwrap_or_else(|| panic!("{lang} 缺少 {key}"));
      for text in texts {
        check(lang, key, text);
      }
    }
  }
  // 其余页面词条也可回到既有 `keys` 列表核对（车道 / 分组 key 由 core 表驱动）。
  for lane in PRACTICAL_LANES {
    assert!(lane_label_key(lane.key).is_some());
    assert!(lane_note_key(lane.key).is_some());
  }
}

#[test]
fn model_name_keys_match_the_solver_names() {
  for &(_name, _feature, _scene, template) in PRACTICAL_ANTENNAS_TABLE {
    if template.is_empty() {
      continue;
    }
    let key = model_name_key(template).unwrap_or_else(|| panic!("{template} 缺少模型名词条"));
    let solver_name = practical_model_name(template).expect("模板应存在");
    assert_eq!(t(key), solver_name);
    assert_eq!(model_name_text(template), solver_name);
  }
  // 已登记模板的 en / es 译文存在且不是中文（源词典直读，不依赖运行时语言包）。
  for lang in ["en", "es"] {
    let source = source_pt_copy(lang);
    for &(_name, _feature, _scene, template) in PRACTICAL_ANTENNAS_TABLE {
      if template.is_empty() {
        continue;
      }
      let key = model_name_key(template).expect("上一步已校验模板有词条键");
      let text = source
        .get(key)
        .unwrap_or_else(|| panic!("{lang} 缺少 {key}"))
        .first()
        .unwrap_or_else(|| panic!("{lang} {key} 为空"));
      assert!(!crate::i18n::has_cjk(text), "{lang} {key} 仍含中文：{text}");
      assert_ne!(*text, t(key), "{lang} {key} 与中文相同");
    }
  }
}

#[test]
fn unknown_template_falls_back_to_the_solver_name_or_id() {
  assert_eq!(model_name_key("not-a-template"), None);
  assert_eq!(model_name_text("not-a-template"), "not-a-template");
}
