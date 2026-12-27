//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_theory::{
  THEORY_SECTION_META, THEORY_SECTIONS, TheoryFormulaKind, theory_example_count,
  theory_formula_count, theory_formula_id, theory_formula_index,
};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.ath-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_ath_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".ath-")) {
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
  assert_eq!(section_count_text(), "4 小节");
  assert_eq!(formula_count_text(), "11 公式");
  assert_eq!(example_count_text(), "2 个实例");
  assert_eq!(
    intro_text(),
    "只做速查：四个量各给一条公式与一句说明——在哪测（远场边界 r = 2D²/λ）、有多宽（BW ≈ f₀/Q）、多弱能收（G/T）、隔多远（d ≥ λ/2）。天线型式、匹配与馈线、天线建模、测量实验室分别属于 /antennas、/feedline、/antenna-modeling、/measurement-lab。"
  );
  assert_eq!(read_label_at(0), "在哪测");
  assert_eq!(read_label_at(1), "有多宽");
  assert_eq!(read_label_at(2), "多弱能收");
  assert_eq!(read_label_at(3), "隔多远");
  assert_eq!(bench_title_text(), "理论台 / THEORY BENCH");
  assert_eq!(bench_flag_text(), "4 QUANTITIES");
  assert_eq!(bench_lite_aria_text(), "四个量速览");
  assert_eq!(
    bench_note_text(),
    "示意：四种量的关系图，不是计算器或读数；公式与说明在 01–04。"
  );
  assert_eq!(section_title_text(0), "01 近场 / 远场边界 / NEAR–FAR");
  assert_eq!(section_title_text(1), "02 天线 Q 与带宽 / Q & BANDWIDTH");
  assert_eq!(section_title_text(2), "03 噪声温度与 G/T / NOISE & G/T");
  assert_eq!(section_title_text(3), "04 互耦 / MUTUAL COUPLING");
  for (index, meta) in THEORY_SECTION_META.iter().enumerate() {
    let title = section_title_text(index);
    let core_title = THEORY_SECTIONS[index].0;
    assert!(
      title.contains(core_title),
      "{title} 应包含 core 节标题 {core_title}"
    );
    assert!(title.starts_with(meta.no), "{title} 应以节序号开头");
    assert!(
      title.ends_with(&format!("/ {}", meta.en)),
      "{title} 应以英文小标结尾"
    );
  }
  assert_eq!(section_meta_text(0), "3 条 · 含实例");
  assert_eq!(section_meta_text(1), "3 条 · 含实例");
  assert_eq!(section_meta_text(2), "3 条");
  assert_eq!(section_meta_text(3), "2 条");
  assert_eq!(inst_title_text("range"), "距离轴 / RANGE");
  assert_eq!(inst_title_text("q"), "谐振峰 / RESONANCE");
  assert_eq!(inst_title_text("noise"), "噪声温度 / NOISE");
  assert_eq!(inst_title_text("coupling"), "单元间距 / SPACING");
  assert_eq!(inst_reads_aria_text(0), "近场 / 远场边界要点");
  assert_eq!(inst_reads_aria_text(3), "互耦要点");
  assert_eq!(theory_formula_count(), 11);
  assert_eq!(theory_example_count(), 2);
  for text in [
    section_count_text(),
    formula_count_text(),
    example_count_text(),
    intro_text(),
    bench_title_text(),
    bench_flag_text(),
    bench_lite_aria_text(),
    bench_note_text(),
    section_meta_text(0),
    section_meta_text(2),
  ] {
    assert!(!text.contains("{}"), "计数或文案残留占位符：{text}");
  }
}

#[test]
fn section_and_formula_labels_resolve_for_every_row() {
  assert_eq!(THEORY_SECTION_META.len(), THEORY_SECTIONS.len());
  for (index, meta) in THEORY_SECTION_META.iter().enumerate() {
    for (key, text) in [
      (read_label_key(meta.key), read_label_text(meta.key)),
      (inst_title_key(meta.key), inst_title_text(meta.key)),
      (inst_note_key(meta.key), inst_note_text(meta.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", meta.key));
      assert!(!text.is_empty() && text != key, "{} 缺少译文", meta.key);
      assert_eq!(text, t(key));
    }
    let title = section_title_text(index);
    let core_title = THEORY_SECTIONS[index].0;
    assert!(
      title.contains(core_title),
      "{title} 应包含 core 节标题 {core_title}"
    );
    assert!(title.starts_with(meta.no), "{title} 应以节序号开头");
    assert!(
      title.ends_with(&format!("/ {}", meta.en)),
      "{title} 应以英文小标结尾"
    );
    let reads = inst_reads(meta.key).unwrap_or_else(|| panic!("{} 缺少仪器读数", meta.key));
    for (label_key, value_key) in reads {
      for key in [label_key, value_key] {
        let text = t(key);
        assert!(!text.is_empty() && text != key, "{key} 缺少译文");
      }
    }
    let aria = inst_reads_aria_text(index);
    assert!(!aria.contains("{}"), "读数无障碍名残留占位符：{aria}");
    assert!(aria.contains("要点"), "{aria}");
  }
  assert_eq!(read_label_key("unknown"), None);
  assert_eq!(read_label_text("unknown"), "");
  assert_eq!(section_title_text(usize::MAX), "");
  assert_eq!(section_meta_text(usize::MAX), "");
  assert_eq!(inst_title_key("unknown"), None);
  assert_eq!(inst_title_text("unknown"), "");
  assert!(inst_reads("unknown").is_none());
  assert_eq!(inst_note_key("unknown"), None);
  assert_eq!(inst_note_text("unknown"), "");
  assert_eq!(inst_reads_aria_text(usize::MAX), "");
  assert_eq!(read_label_at(usize::MAX), "");

  let mut read_keys = HashSet::new();
  let mut checked = 0;
  for (section, (_, rows)) in THEORY_SECTIONS.iter().enumerate() {
    for (row, formula) in rows.iter().enumerate() {
      let index = theory_formula_index(section, row).expect("小节内条目应有扁平下标");
      let id = theory_formula_id(index);
      let key =
        formula_read_key(formula.key).unwrap_or_else(|| panic!("{} 缺少读法键", formula.key));
      assert!(read_keys.insert(key), "{id} 的读法键与其它条目重复：{key}");
      let text = t(key);
      assert!(!text.is_empty() && text != key, "{id} 缺少译文");
      assert_eq!(text, crate::i18n::t(key));
      let is_example = example_cmp_keys(formula.key).is_some();
      assert_eq!(
        is_example,
        formula.kind == TheoryFormulaKind::Example,
        "{id} 的两栏对照与条目类型不一致"
      );
      if let Some(cells) = example_cmp_keys(formula.key) {
        for [band, meta, value] in cells {
          for key in [band, meta, value] {
            let text = t(key);
            assert!(!text.is_empty() && text != key, "{id} 缺少对照译文 {key}");
          }
        }
      }
      checked += 1;
    }
  }
  assert_eq!(checked, theory_formula_count());
  assert_eq!(read_keys.len(), theory_formula_count());
  assert_eq!(formula_read_key("unknown"), None);
  assert!(example_cmp_keys("unknown").is_none());
  assert!(
    example_cmp_keys("far-field").is_none(),
    "非实例条目不应有对照"
  );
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
    "KATEX",
    "外壳追加",
    "全量上页",
  ];
  // en / es 同口径：设计期说明（来源 / 派生 / 契约 / 外壳 / 签名徽标）不进产品文案。
  let latin_forbidden = [
    "verbatim",
    "core",
    "static",
    "sig ·",
    "katex",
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
  let zh_source = source_ath_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_ath_copy(lang)).collect();
  assert_eq!(zh_source.len(), 60, "zh ath 词条数应为 60");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 60, "{lang} ath 词条数应为 60");
  }
  let all_keys: HashSet<&str> = zh_source
    .keys()
    .chain(sources.iter().flat_map(|source| source.keys()))
    .map(String::as_str)
    .collect();
  assert_eq!(zh_source.len(), sources[0].len(), "zh / en 词条数应一致");
  assert_eq!(sources[0].len(), sources[1].len(), "en / es 词条数应一致");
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
