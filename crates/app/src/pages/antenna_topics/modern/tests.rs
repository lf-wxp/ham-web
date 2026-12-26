//! 这里只核对词条与显示结果；结构、几何与派生数字由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_topics::{
  ATP_DROOP_ROWS, ATP_EFFICIENCY_ROWS, ATP_GAIN_MARKS, ATP_GAIN_POWER, ATP_REFLECTION_ROWS,
  ATP_TOPICS, atp_group_concepts, atp_model_name,
};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.atp-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_atp_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".atp-")) {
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
  assert_eq!(topic_count_text(), "4 专题");
  assert_eq!(concept_count_text(), "30 概念");
  assert_eq!(tip_count_text(), "14 要点");
  assert_eq!(segment_count_text(), "74 段文字");
  assert_eq!(model_count(), 1);
  assert_eq!(readout_concepts_sub_text(), "8 / 6 / 7 / 9 · 按专题");
  assert_eq!(readout_tips_sub_text(), "4 / 4 / 3 / 3 · 按专题");
  assert_eq!(readout_segments_sub_text(), "60 概念字段 + 14 要点");
  assert_eq!(readout_models_sub_text(), "lpda-14-28mhz · 一次性交接");
  assert_eq!(panel_meta_text(&ATP_TOPICS[0]), "8 概念 · 4 要点 · 2 组");
  assert_eq!(panel_meta_text(&ATP_TOPICS[1]), "6 概念 · 4 要点 · 2 组");
  assert_eq!(panel_meta_text(&ATP_TOPICS[2]), "7 概念 · 3 要点 · 2 组");
  assert_eq!(panel_meta_text(&ATP_TOPICS[3]), "9 概念 · 3 要点 · 3 组");
  assert_eq!(lpda_meta_text(), "7 概念 · 3 要点 · 1 个模型");
}

#[test]
fn key_reads_cover_every_concept() {
  for (index, topic) in ATP_TOPICS.iter().enumerate() {
    assert_eq!(
      KEY_READS[index].len(),
      topic.concepts.len(),
      "{} 的 KEY 数量应与概念条数一致",
      topic.key
    );
    for concept in 0..topic.concepts.len() {
      let key = key_read_key(index, concept).expect("已登记概念应有 KEY 词条");
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
  }
  assert_eq!(key_read_key(4, 0), None);
  assert_eq!(key_read_key(0, 8), None);
}

#[test]
fn key_reads_match_each_source_concept() {
  // KEY 跟源条目走：陷阱 03–05 在源数组里是「代价 / 杂散电容 / 非谐振陷阱」。
  let expected = [
    ("代价", "损耗 · 带宽窄 · 重量 / 风阻 · 造价 / 维护"),
    ("杂散电容", "杂散电容与陷阱并联 · 谐振点往低处拉"),
    ("非谐振陷阱", "低波段感抗 · 高波段容抗 · 带宽不会变宽"),
  ];
  for (offset, (term, key_text)) in expected.iter().enumerate() {
    let concept = 2 + offset;
    assert_eq!(ATP_TOPICS[1].concepts[concept].0, *term);
    let key = key_read_key(1, concept).expect("陷阱概念应有 KEY");
    assert_eq!(t(key), *key_text, "{term}");
  }
  for lang in ["en", "es"] {
    let source = source_atp_copy(lang);
    let loss = source
      .get("knowledge.atp-key-trap-03")
      .and_then(|texts| texts.first())
      .unwrap_or_else(|| panic!("{lang} 缺少 atp-key-trap-03"));
    let stray = source
      .get("knowledge.atp-key-trap-04")
      .and_then(|texts| texts.first())
      .unwrap_or_else(|| panic!("{lang} 缺少 atp-key-trap-04"));
    let nonres = source
      .get("knowledge.atp-key-trap-05")
      .and_then(|texts| texts.first())
      .unwrap_or_else(|| panic!("{lang} 缺少 atp-key-trap-05"));
    match lang {
      "en" => {
        assert_eq!(
          loss,
          "Loss · narrow bandwidth · weight / wind load · cost / maintenance"
        );
        assert_eq!(
          stray,
          "Stray capacitance is in parallel with the trap · pulls resonance lower"
        );
        assert_eq!(
          nonres,
          "Inductive reactance low, capacitive high · bandwidth does not widen"
        );
      }
      "es" => {
        assert_eq!(
          loss,
          "Pérdidas · banda estrecha · peso / viento · coste / mantenimiento"
        );
        assert_eq!(
          stray,
          "La capacidad parásita va en paralelo con la trampa · baja la resonancia"
        );
        assert_eq!(
          nonres,
          "Reactancia inductiva en baja, capacitiva en alta · el ancho de banda no aumenta"
        );
      }
      _ => unreachable!(),
    }
  }
}

#[test]
fn trap_groups_follow_semantic_display_order() {
  let trap = &ATP_TOPICS[1];
  let group_a: Vec<_> = atp_group_concepts(trap, &trap.groups[0])
    .into_iter()
    .map(|(term, _)| term)
    .collect();
  let group_b: Vec<_> = atp_group_concepts(trap, &trap.groups[1])
    .into_iter()
    .map(|(term, _)| term)
    .collect();
  assert_eq!(
    group_a,
    [
      "并联谐振 LC",
      "双波段偶极子怎么工作",
      "杂散电容",
      "非谐振陷阱"
    ]
  );
  assert_eq!(group_b, ["代价", "替代方案"]);
}

#[test]
fn group_index_and_section_keys_all_resolve() {
  for (index, topic) in ATP_TOPICS.iter().enumerate() {
    for group in topic.groups {
      let copy = group_copy(index, group.key).expect("已登记分组应有词条");
      for key in [copy.label, copy.hint] {
        let text = t(key);
        assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      }
    }
    for key in [
      section_lead_key(index).unwrap(),
      section_foot_key(index).unwrap(),
      tips_title_key(index).unwrap(),
      index_name_key(index).unwrap(),
      index_hint_key(index).unwrap(),
      index_key_key(index).unwrap(),
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
  }
  assert!(group_copy(0, "C").is_none());
  assert!(group_copy(4, "A").is_none());
  assert!(section_lead_key(4).is_none());
  assert!(section_foot_key(4).is_none());
  assert_eq!(index_name_key(4), None);
  assert_eq!(index_key_key(4), None);
}

#[test]
fn figure_text_follows_the_core_derivations() {
  assert_eq!(eff_top_text(&ATP_EFFICIENCY_ROWS[0]), "36 + 36 Ω");
  assert_eq!(eff_percent_text(&ATP_EFFICIENCY_ROWS[0]), "50%");
  assert_eq!(eff_foot_text(0), "辐射 36 Ω + 地损 36 Ω");
  assert_eq!(eff_em_text(0), "−3 dB");
  assert_eq!(eff_top_text(&ATP_EFFICIENCY_ROWS[1]), "36 + 14 Ω");
  assert_eq!(eff_percent_text(&ATP_EFFICIENCY_ROWS[1]), "72%");
  assert_eq!(eff_foot_text(1), "馈点 50 Ω · 驻波比 1.00");
  assert_eq!(eff_em_text(1), "效率仍只有 72%");
  assert_eq!(eff_foot_text(2), "");
  assert_eq!(eff_em_text(2), "");

  assert_eq!(DROOP_LABEL_KEYS.len(), ATP_DROOP_ROWS.len());
  assert_eq!(droop_ohm_text(0), "约 23 Ω");
  assert_eq!(droop_ohm_text(1), "约 43 Ω");
  assert_eq!(droop_ohm_text(3), "约 60 Ω");
  assert_eq!(droop_ohm_text(4), "");
  assert_eq!(radial_good_text(), "≥ 90 根");
  assert_eq!(radial_best_text(), "120 根");
  assert_eq!(radial_mark_text(), "75%");

  assert_eq!(CHOICE_NAME_KEYS.len(), 4);
  assert_eq!(CHOICE_TEXT_KEYS.len(), 4);
  assert_eq!(CHOICE_NOTE_KEYS.len(), 4);
  assert_eq!(choice_count_text(), "4 种做法");
  assert_eq!(wedge_meta_text(), "τ 0.90 · σ 0.16 · 12 根");

  let cells = lpda_cells();
  assert_eq!(cells.len(), 8);
  let values: Vec<&str> = cells.iter().map(|(_, value, _)| value.as_str()).collect();
  assert_eq!(
    values,
    [
      "6.40",
      "8.9°",
      "1.59",
      "3.19",
      "12.0 → 12",
      "10.7 m",
      "23.5 m",
      "6.4 m"
    ]
  );
  assert_eq!(cells[0].0, "cot α");
  assert_eq!(cells[0].2, "4σ ÷ (1 − τ)");
  assert_eq!(cells[4].2, "取整后 12 根");
  assert_eq!(cells[6].0, "臂长 L");
  assert_eq!(cells[7].0, "σ 0.05");
  assert_eq!(cells[7].2, "臂长缩到");
  assert_eq!(
    lpda_alt_texts(),
    [
      "σ = 0.05",
      "cot α = 2.0",
      "臂长缩到 6.4 m",
      "N = 9.7，取 10 根"
    ]
  );

  assert_eq!(model_head_text(), "MODEL / lpda-14-28mhz");
  assert_eq!(model_tag_text(), "12 根 · 11 条交叉线");
  assert_eq!(model_name_text(), atp_model_name().unwrap());

  assert_eq!(gain_mark_left(&ATP_GAIN_MARKS[0]), "left:18%");
  assert_eq!(gain_mark_left(&ATP_GAIN_MARKS[1]), "left:78%");
  assert_eq!(gain_dbd_tick(&ATP_GAIN_MARKS[0]), "0");
  assert_eq!(gain_dbd_tick(&ATP_GAIN_MARKS[1]), "6");
  assert_eq!(gain_dbi_tick(&ATP_GAIN_MARKS[0]), "2.15");
  assert_eq!(gain_dbi_tick(&ATP_GAIN_MARKS[1]), "8.15");
  assert_eq!(gain_fill_style(), "left:18%;width:60%");
  assert_eq!(gain_bridge_value(), "+2.15 dB");
  assert_eq!(gain_power_ratio(&ATP_GAIN_POWER[0]), "6.5×");
  assert_eq!(gain_power_ratio(&ATP_GAIN_POWER[1]), "4.0×");
  assert_eq!(gain_power_ref(&ATP_GAIN_POWER[0]), "8.15 dBi");
  assert_eq!(gain_power_ref(&ATP_GAIN_POWER[1]), "6 dBd");
  assert_eq!(GAIN_POWER_LABEL_KEYS.len(), ATP_GAIN_POWER.len());

  assert_eq!(REFL_LABEL_KEYS.len(), ATP_REFLECTION_ROWS.len());
  assert_eq!(
    reflection_value_text(&ATP_REFLECTION_ROWS[0]),
    "+4.8–6.9 dB"
  );
  assert_eq!(
    reflection_value_text(&ATP_REFLECTION_ROWS[1]),
    "+3.2–5.6 dB"
  );
  assert_eq!(
    reflection_bar_style(&ATP_REFLECTION_ROWS[0]),
    "left:68.6%;width:30%"
  );
  assert_eq!(
    reflection_bar_style(&ATP_REFLECTION_ROWS[1]),
    "left:45.7%;width:34.3%"
  );
  assert_eq!(reflection_axis_end(), "7 dB");

  assert_eq!(METHOD_TAG_KEYS.len(), 3);
  assert_eq!(METHOD_NAME_KEYS.len(), 3);
  assert_eq!(METHOD_TEXT_KEYS.len(), 3);
  assert_eq!(METHOD_TONES.len(), 3);
  assert_eq!(METHOD_CHIP_KEYS.len(), 5);
  for key in METHOD_TAG_KEYS
    .iter()
    .chain(METHOD_NAME_KEYS.iter())
    .chain(METHOD_TEXT_KEYS.iter())
    .chain(METHOD_CHIP_KEYS.iter())
  {
    let text = t(key);
    assert!(!text.trim().is_empty() && text != *key, "{key} 缺少译文");
  }
}

#[test]
fn reader_copy_has_no_design_notes() {
  let zh_forbidden = [
    "逐字照录",
    "照录",
    "原文",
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
    "分组、读图",
    "逐条保留",
    "算式复述",
    "与概念正文一致",
    "STATIC",
    "SIG ·",
    "不写 URL",
    "不新增数据",
  ];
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
    "restates arithmetic",
    "definition and note is kept",
    "agrupa, dibuja",
    "match the concept text",
    "coinciden con el texto",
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
  let zh_source = source_atp_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_atp_copy(lang)).collect();
  for (lang, source) in locales.iter().zip(&sources) {
    assert!(
      source.len() >= 150,
      "{lang} atp 词条缺少：{} 条",
      source.len()
    );
  }
  let all_keys: HashSet<&str> = sources
    .iter()
    .flat_map(|source| source.keys().map(String::as_str))
    .collect();
  assert_eq!(sources[0].len(), sources[1].len(), "en / es 词条数应一致");
  assert_eq!(zh_source.len(), sources[0].len(), "zh / en 词条数应一致");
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
}

#[test]
fn model_name_matches_the_solver_template_in_every_locale() {
  let solver_name = atp_model_name().expect("lpda-14-28mhz 模板应存在");
  assert_eq!(t("knowledge.atp-model-name"), solver_name);
  for lang in ["en", "es"] {
    let source = source_atp_copy(lang);
    let text = source
      .get("knowledge.atp-model-name")
      .and_then(|texts| texts.first())
      .unwrap_or_else(|| panic!("{lang} 缺少模型名词条"));
    assert!(!crate::i18n::has_cjk(text), "{lang} 模型名仍含中文：{text}");
    assert_ne!(*text, solver_name, "{lang} 模型名与中文相同");
  }
}
