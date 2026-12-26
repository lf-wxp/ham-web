//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_farm::{FARM_FACTOR_META, FARM_FACTORS, FARM_GROUPS, FARM_TIP_META};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.af-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_af_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".af-")) {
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
  assert_eq!(factor_count_text(), "6 条规划要素");
  assert_eq!(group_count_text(), "3 组");
  assert_eq!(tip_count_text(), "4 条实践要点");
  assert_eq!(after_count_text(), "自测 3 题 + 3 条相关");
  assert_eq!(
    intro_text(),
    "一张台站总平面先把 6 条规划要素放回同一块场地：边界与邻居、四类天线、间距、高度分层、馈线汇线与旋转 / 切换；再用 4 条实践要点补上正交布置、滤波隔离、读数台账与防雷接地。"
  );
  assert_eq!(readout_factors_sub_text(), "每条对应总图一个锚点");
  assert_eq!(readout_order_sub_text(), "场地 → 落位 → 布线");
  assert_eq!(readout_tips_sub_text(), "布局 / 隔离 / 台账 / 接地");
  assert_eq!(readout_after_sub_text(), "自测 3 题 + 相关主题 3 条");
  assert_eq!(readout_after_unit(), "项");
  assert_eq!(ledger_meta_text(), "6 条 · 3 组");
  assert_eq!(
    ledger_intro_text(),
    "6 条要素分成 3 组：先量场地、再列天线清单，然后排间距与高度，最后决定馈线怎么走、天线怎么切。F1–F6 与总图的 A1–A6 一一对应。"
  );
  assert_eq!(tips_meta_text(), "4 条");
  assert_eq!(quiz_count(), 3);
  assert_eq!(related_count(), 3);
  assert_eq!(group_aria_text("场地与清单", 2), "场地与清单：2 条规划要素");
  for text in [
    factor_count_text(),
    group_count_text(),
    tip_count_text(),
    after_count_text(),
    intro_text(),
    readout_after_sub_text(),
    ledger_meta_text(),
    ledger_intro_text(),
    tips_meta_text(),
    group_aria_text("场地与清单", 2),
  ] {
    assert!(!text.contains("{}"), "计数里残留占位符：{text}");
  }
}

#[test]
fn group_factor_and_tip_labels_resolve() {
  for group in FARM_GROUPS {
    for (key, text) in [
      (group_label_key(group.key), group_label_text(group.key)),
      (group_en_key(group.key), group_en_text(group.key)),
      (group_note_key(group.key), group_note_text(group.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", group.key));
      assert!(!text.is_empty() && text != key, "{} 缺少译文", group.key);
      assert_eq!(text, t(key));
    }
  }
  assert_eq!(group_label_key("unknown"), None);
  assert_eq!(group_label_text("unknown"), "");
  assert_eq!(group_en_key("unknown"), None);
  assert_eq!(group_en_text("unknown"), "");
  assert_eq!(group_note_key("unknown"), None);
  assert_eq!(group_note_text("unknown"), "");

  for (index, meta) in FARM_FACTOR_META.iter().enumerate() {
    let key = factor_en_key(meta.key).expect("要素英文小标词条");
    let text = factor_en_text(meta.key);
    assert!(!text.is_empty() && text != key, "{} 缺少英文小标", meta.key);
    assert_eq!(text, t(key));
    let chips = factor_chip_keys(meta.key);
    assert!(!chips.is_empty(), "{} 缺少摘录胶囊", meta.key);
    for &chip_key in chips {
      let chip = t(chip_key);
      assert!(
        !chip.is_empty() && chip != chip_key,
        "{} 的摘录 {chip_key} 缺少译文",
        meta.key
      );
      assert!(!chip.contains("{}"), "摘录残留占位符：{chip}");
    }
    assert_eq!(factor_term_for_link(meta.no), FARM_FACTORS[index].0);
  }
  assert_eq!(factor_en_key("unknown"), None);
  assert_eq!(factor_en_text("unknown"), "");
  assert!(factor_chip_keys("unknown").is_empty());
  assert_eq!(factor_term_for_link("F9"), "");

  for meta in FARM_TIP_META {
    for (key, text) in [
      (tip_title_key(meta.key), tip_title_text(meta.key)),
      (tip_aria_key(meta.key), tip_aria_text(meta.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", meta.key));
      assert!(!text.is_empty() && text != key, "{} 缺少译文", meta.key);
      assert_eq!(text, t(key));
    }
  }
  assert_eq!(tip_title_key("unknown"), None);
  assert_eq!(tip_title_text("unknown"), "");
  assert_eq!(tip_aria_key("unknown"), None);
  assert_eq!(tip_aria_text("unknown"), "");
  assert_eq!(tip_links_label(), "对应要素");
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
    "NO CALC",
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
    "shell",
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
  let zh_source = source_af_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_af_copy(lang)).collect();
  assert_eq!(zh_source.len(), 67, "zh af 词条数应为 67");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 67, "{lang} af 词条数应为 67");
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
