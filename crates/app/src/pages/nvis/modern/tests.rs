//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::nvis::{NVIS_CONCEPT_META, NVIS_CONCEPTS, NVIS_FORMS, NVIS_TIP_META};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.nvis-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_nvis_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".nvis-")) {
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
  assert_eq!(concept_count_text(), "5 概念");
  assert_eq!(tip_count_text(), "4 要点");
  assert_eq!(record_count_text(), "9 条");
  assert_eq!(path_meta_text(), "2 概念 · 01–02");
  assert_eq!(freq_meta_text(), "2 概念 · 03–04");
  assert_eq!(low_meta_text(), "1 概念 · 3 种形态");
  assert_eq!(notes_meta_text(), "4 条要点");
  assert_eq!(fact_freq_value(), "1.8–7.5");
  assert_eq!(fact_height_value(), "1/10–1/4");
  assert_eq!(fact_bands_value(), "昼 40m/60m · 夜 80m/160m");
  assert_eq!(disc_cover_value(), "0–500");
  assert_eq!(trade_cover_value(), "0–500");
  assert!(disc_aria_text().contains("0–500 km"));
  assert!(disc_note_text().contains("0–500 km"));
  assert!(path_aria_text().contains("0–500km"));
  assert_eq!(legend_cover_text(), "0–500 km 覆盖");
  assert_eq!(flow_step_text(0), "天线向正上方辐射");
  assert_eq!(flow_step_text(1), "经电离层近乎垂直反射");
  assert_eq!(flow_step_text(2), "覆盖 0–500km 地波盲区");
  assert_eq!(flow_step_text(9), "");
  assert_eq!(freq_range_parts(), ("1.8", "7.5"));
  assert_eq!(height_range_parts(), ("1/10", "1/4"));
  assert_eq!(day_bands(), ["40m", "60m"]);
  assert_eq!(night_bands(), ["80m", "160m"]);
  assert_eq!(concept_key_text(0), "0–500 km 盲区补位");
  assert_eq!(concept_key_text(1), "正上方 · 近乎垂直反射");
  assert_eq!(concept_key_text(2), "1.8–7.5 MHz");
  assert_eq!(concept_key_text(3), "昼 40/60 · 夜 80/160");
  assert_eq!(concept_key_text(4), "1/10–1/4 λ · 低架");
  assert_eq!(concept_key_text(5), "");
  for text in [
    concept_count_text(),
    tip_count_text(),
    record_count_text(),
    path_meta_text(),
    freq_meta_text(),
    low_meta_text(),
    notes_meta_text(),
    fact_bands_value(),
    disc_aria_text(),
    disc_note_text(),
    path_aria_text(),
    legend_cover_text(),
    flow_step_text(0),
    flow_step_text(1),
    flow_step_text(2),
    concept_key_text(0),
    concept_key_text(1),
    concept_key_text(2),
    concept_key_text(3),
    concept_key_text(4),
  ] {
    assert!(!text.contains("{}"), "文案里残留占位符：{text}");
  }
}

#[test]
fn concept_tip_and_form_labels_resolve() {
  for (index, meta) in NVIS_CONCEPT_META.iter().enumerate() {
    assert_eq!(concept_meta(index).key, meta.key);
    assert!(!concept_term(index).is_empty(), "{} 缺少术语", meta.key);
    assert!(
      NVIS_CONCEPTS[index].1 == concept_desc(index),
      "{} 说明未对齐原文",
      meta.key
    );
    let key = concept_key_text(index);
    assert!(!key.is_empty() && !key.contains("knowledge."));
    assert_eq!(concept_meta(index).no, meta.no);
  }

  for meta in &NVIS_TIP_META {
    let tag_key = tip_tag_key(meta.key).unwrap_or_else(|| panic!("{} 缺少旗标词条", meta.key));
    let key_i18n = tip_key_i18n(meta.key).unwrap_or_else(|| panic!("{} 缺少扫读键词条", meta.key));
    let tag = t(tag_key);
    let key_text = t(key_i18n);
    assert!(
      !tag.is_empty() && tag != tag_key,
      "{} 缺少旗标译文",
      meta.key
    );
    assert!(
      !key_text.is_empty() && key_text != key_i18n,
      "{} 缺少扫读键译文",
      meta.key
    );
    assert_eq!(tip_tag_text(meta.key), tag);
    assert_eq!(tip_key_text(meta.key), key_text);
  }
  assert_eq!(tip_tag_key("unknown"), None);
  assert_eq!(tip_tag_text("unknown"), "");
  assert_eq!(tip_key_i18n("unknown"), None);
  assert_eq!(tip_key_text("unknown"), "");

  assert_eq!(NVIS_FORMS.len(), 3);
  for index in 0..NVIS_FORMS.len() {
    let form = form_at(index);
    let key = form_label_key(form).unwrap_or_else(|| panic!("{form} 缺少形态词条"));
    let label = t(key);
    assert!(!label.is_empty() && label != key, "{form} 缺少形态译文");
    assert_eq!(form_label_text(form), label);
    // 中文形态名都能在「天线形态」原文里找到。
    assert!(NVIS_CONCEPTS[4].1.contains(&label), "原文缺少形态 {label}");
  }
  assert_eq!(form_at(9), "");
  assert_eq!(form_label_key("unknown"), None);
  assert_eq!(form_label_text("unknown"), "");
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
  let zh_source = source_nvis_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_nvis_copy(lang)).collect();
  assert_eq!(zh_source.len(), 55, "zh nvis 词条数应为 55");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 55, "{lang} nvis 词条数应为 55");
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
