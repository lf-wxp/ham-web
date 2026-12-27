//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_modeling::{
  MODELING_CALC_META, MODELING_PATTERN_META, MODELING_SOFTWARE, MODELING_STEP_META, MODELING_STEPS,
  MODELING_TIP_META, MODELING_TIPS, MODELING_TOOLS,
};
use ham_web_core::antenna_pattern::PatternKind;

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.amt-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_amt_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".amt-")) {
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
  assert_eq!(software_count_text(), "4 款软件");
  assert_eq!(steps_count_text(), "4 步流程");
  assert_eq!(patterns_count_text(), "11 型方向图");
  assert_eq!(calculators_count_text(), "3 个估算器");
  assert_eq!(azimuth_count(), 7);
  assert_eq!(elevation_count(), 4);
  assert_eq!(scope_meta_text(), "11 型 · 7 方位 + 4 仰角 · 归一化");
  assert_eq!(pipeline_meta_text(), "4 步");
  assert_eq!(rail_az_meta_text(), "7 · 0–360°");
  assert_eq!(rail_el_meta_text(), "4 · 0–90°");
  assert_eq!(software_meta_text(), "4 款软件 · 4 步流程");
  assert_eq!(notes_meta_text(), "4 条 · 5 个关联计算器");
  assert_eq!(estimate_meta_text(), "3 个估算器 · 本地公式 · 随输入即时");
  assert_eq!(tools_note_text(), "5 个链接跳到 /tools 的对应锚点。");
  assert_eq!(
    pattern_switch_text(),
    "方位 7 型 · 仰角 4 型；Tab 进入轨道，方向键换型。"
  );
  assert_eq!(height_value_text(0.5), "0.50 λ");
  assert_eq!(height_value_text(1.0), "1.00 λ");
  assert_eq!(
    readout_software_sub_text(),
    "EZNEC / MMANA-GAL / 4NEC2 / NEC2 内核"
  );
  assert_eq!(readout_patterns_sub_text(), "7 方位 + 4 仰角 · 纯示意");
  assert_eq!(director_label_text(0), "引向器 1");
  assert_eq!(director_label_text(1), "引向器 2");
  assert_eq!(meter_text(10.035), "10.04");
  assert_eq!(meter_text(5.0), "5.00");
  for text in [
    software_count_text(),
    steps_count_text(),
    patterns_count_text(),
    calculators_count_text(),
    scope_meta_text(),
    pipeline_meta_text(),
    software_meta_text(),
    notes_meta_text(),
    estimate_meta_text(),
    tools_note_text(),
    pattern_switch_text(),
    readout_patterns_sub_text(),
    director_label_text(2),
  ] {
    assert!(!text.contains("{}"), "计数里残留占位符：{text}");
  }
}

#[test]
fn pattern_facts_step_words_and_tips_resolve() {
  for meta in &MODELING_PATTERN_META {
    for fact in ["shape", "peak", "use", "note"] {
      let key = pattern_fact_key(meta.kind, fact);
      assert!(
        key.starts_with(concat!("knowledge", ".amt-p-")),
        "缺少词条键：{fact}"
      );
      let text = pattern_fact_text(meta.kind, fact);
      assert!(!text.is_empty() && text != key, "{key} 缺少译文");
      assert_eq!(text, t(key));
    }
    assert!(!pattern_en_text(meta.kind).is_empty());
    assert_eq!(pattern_key(meta.kind), meta.key);
    assert_eq!(pattern_by_key(meta.key), Some(meta.kind));
    let plane = pattern_plane_text(meta.kind);
    assert!(!plane.is_empty() && !plane.starts_with("knowledge."));
  }
  assert_eq!(pattern_by_key("unknown"), None);
  assert_eq!(pattern_fact_key(PatternKind::DipoleE, "unknown"), "");
  assert_eq!(pattern_fact_text(PatternKind::DipoleE, "unknown"), "");
  assert_eq!(
    pattern_fact_key(PatternKind::Yagi2, "peak"),
    pattern_fact_key(PatternKind::Yagi, "peak")
  );

  for meta in &MODELING_STEP_META {
    let key = step_words_key(meta.key).unwrap_or_else(|| panic!("{} 缺少动作词", meta.key));
    let text = step_words_text(meta.key);
    assert!(!text.is_empty() && text != key);
    assert_eq!(text, t(key));
  }
  assert_eq!(step_words_key("unknown"), None);
  assert_eq!(step_words_text("unknown"), "");

  for meta in &MODELING_TIP_META {
    for (key, text) in [
      (tip_name_key(meta.key), tip_name_text(meta.key)),
      (tip_short_key(meta.key), tip_short_text(meta.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", meta.key));
      assert!(!text.is_empty() && text != key);
      assert_eq!(text, t(key));
    }
  }
  assert_eq!(tip_name_key("unknown"), None);
  assert_eq!(tip_name_text("unknown"), "");
  assert_eq!(tip_short_key("unknown"), None);
  assert_eq!(tip_short_text("unknown"), "");

  for tool in &MODELING_TOOLS {
    let text = t(tool.label_key);
    assert!(
      !text.is_empty() && text != tool.label_key,
      "{}",
      tool.label_key
    );
    assert!(tool.path.starts_with("/tools#"));
  }
  for &(name, kind, desc) in MODELING_SOFTWARE {
    assert!(!name.is_empty() && !kind.is_empty() && !desc.is_empty());
  }
  assert_eq!(MODELING_CALC_META.len(), 3);
  assert_eq!(MODELING_TIPS.len(), MODELING_TIP_META.len());
  assert_eq!(MODELING_STEPS.len(), MODELING_STEP_META.len());
}

#[test]
fn reader_copy_has_no_design_notes() {
  let zh_forbidden = [
    "逐字照录",
    "照录",
    "原文",
    "原文顺序",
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
    "全量上页",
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
  let zh_source = source_amt_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_amt_copy(lang)).collect();
  assert_eq!(zh_source.len(), 144, "zh amt 词条数应为 144");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 144, "{lang} amt 词条数应为 144");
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
    for text in zh_source
      .get(key)
      .unwrap_or_else(|| panic!("zh 缺少 {key}"))
    {
      check("zh", key, text);
    }
    for (lang, source) in locales.iter().zip(&sources) {
      for text in source
        .get(key)
        .unwrap_or_else(|| panic!("{lang} 缺少 {key}"))
      {
        check(lang, key, text);
      }
    }
  }
  // 11 型方向图 × 4 条读法格的词条键都已登记（match 分支的字面量再核对一次）。
  for meta in &MODELING_PATTERN_META {
    for fact in ["shape", "peak", "use", "note"] {
      let key = pattern_fact_key(meta.kind, fact);
      assert!(zh_source.contains_key(key), "缺少 {key}");
    }
  }
  assert_eq!(PatternKind::all().len(), MODELING_PATTERN_META.len());
  // 各读法格的解析文案也不得撞中文（共享分支按 key 判等）。
  let mut seen: HashMap<String, &str> = HashMap::new();
  for meta in &MODELING_PATTERN_META {
    for fact in ["shape", "peak", "use", "note"] {
      let key = pattern_fact_key(meta.kind, fact);
      let text = t(key);
      if let Some(prev) = seen.get(&text) {
        assert_eq!(prev, &key, "读法格词条中文重复：{prev} / {key}");
      }
      seen.insert(text, key);
    }
  }
}
