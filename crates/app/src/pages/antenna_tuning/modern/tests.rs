//! 这里只核对词条与显示结果；派生、计数与几何由 core 的测试覆盖。

use std::collections::{HashMap, HashSet};

use ham_web_core::antenna_tuning::{TUNING_STEP_META, TUNING_TIP_META};

use super::labels::*;
use crate::i18n::t;

/// 从源词典（`data/i18n/{lang}/knowledge.json`）读全部 `knowledge.at-*` 文案。
///
/// 不读 `public/data/i18n/`（`i18n-pack` 产物，且非中文词条在单测里没走运行时包加载，
/// `t()` 会回退中文）；源词典是手写入库的唯一事实，测试直接看它。
fn source_at_copy(lang: &str) -> HashMap<String, Vec<String>> {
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
    if !key.starts_with(concat!("knowledge", ".at-")) {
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
  assert_eq!(step_count_text(), "4 步");
  assert_eq!(tip_count_text(), "4 条要点");
  assert_eq!(record_count_text(), "12 段文字");
  assert_eq!(quiz_count_text(), "自测 3 题");
  assert_eq!(
    intro_text(),
    "四步是一圈闭环：先扫频找谐振点，再按谐振偏哪边判断振子长短，逐次少量修剪并复扫，最后用驻波比与带宽验收；四条要点是让读数可信的测量条件。"
  );
  assert_eq!(readout_steps_sub_text(), "初测 / 判断 / 修剪 / 验证");
  assert_eq!(
    readout_tips_sub_text(),
    "留余量 / 原位测 / 测天线端 / 边测边记"
  );
  assert_eq!(readout_records_sub_text(), "4 步 + 4 条 · 全部列出");
  assert_eq!(readout_quiz_sub_text(), "从「天线」题库抽题 · 无题时不出现");
  assert_eq!(loop_meta_text(), "4 步 · 一圈闭环");
  assert_eq!(
    loop_intro_text(),
    "四步按顺序读，但不是一个一次性清单：每次动过振子，都回到 01 复扫。小图只画本步的关系，整句说明在每一步里。"
  );
  assert_eq!(loop_aria_text(), "调试闭环的四步");
  assert_eq!(
    loop_return_text(),
    "修剪 / 加长之后回到 01 复扫，直到 04 的驻波与带宽满足需要。"
  );
  assert_eq!(steps_aria_text(), "四条调试步骤");
  assert_eq!(tips_meta_text(), "4 条 · 测量条件");
  assert_eq!(
    tips_intro_text(),
    "四条都是让读数可信的条件：修剪留余量、天线在原位、尽量测天线端、边测边记。整句说明在卡内。"
  );
  assert_eq!(tips_aria_text(), "四条调试要点");
  assert_eq!(sweep_low_text(), "偏低 · 偏长");
  assert_eq!(sweep_high_text(), "偏高 · 偏短");
  assert_eq!(step_name_text(0), "初测");
  assert_eq!(step_name_text(1), "判断");
  assert_eq!(step_name_text(2), "修剪");
  assert_eq!(step_name_text(3), "验证");
  assert_eq!(quiz_count(), 3);
  assert_eq!(record_count(), 12);
  for text in [
    step_count_text(),
    tip_count_text(),
    record_count_text(),
    quiz_count_text(),
    intro_text(),
    readout_steps_sub_text(),
    readout_tips_sub_text(),
    readout_records_sub_text(),
    readout_quiz_sub_text(),
    loop_meta_text(),
    loop_intro_text(),
    loop_aria_text(),
    loop_return_text(),
    steps_aria_text(),
    tips_meta_text(),
    tips_intro_text(),
    tips_aria_text(),
    sweep_low_text(),
    sweep_high_text(),
  ] {
    assert!(!text.contains("{}"), "计数里残留占位符：{text}");
  }
}

#[test]
fn step_tip_and_figure_labels_resolve() {
  for meta in &TUNING_STEP_META {
    for (key, text) in [
      (step_short_key(meta.key), step_short_text(meta.key)),
      (step_read_key(meta.key), step_read_text(meta.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", meta.key));
      assert!(!text.is_empty() && text != key, "{} 缺少译文", meta.key);
      assert_eq!(text, t(key));
    }
    let fig_keys = match step_fig_keys(meta.key) {
      Some(StepFigKeys::Sweep { find_min, sweep }) => vec![("sweep", find_min), ("sweep", sweep)],
      Some(StepFigKeys::Judge {
        resonance,
        low,
        long,
        high,
        short,
      }) => vec![
        ("judge", resonance),
        ("judge", low),
        ("judge", long),
        ("judge", high),
        ("judge", short),
      ],
      Some(StepFigKeys::Trim {
        margin,
        small,
        resweep,
      }) => vec![("trim", margin), ("trim", small), ("trim", resweep)],
      Some(StepFigKeys::Verify { bandwidth }) => vec![("verify", bandwidth)],
      None => panic!("{} 缺少小图文字", meta.key),
    };
    let expected_len = match meta.key {
      "sweep" => 2,
      "judge" => 5,
      "trim" => 3,
      _ => 1,
    };
    assert_eq!(
      fig_keys.len(),
      expected_len,
      "{} 的小图文字数量与图形位置不一致",
      meta.key
    );
    for (_, key) in fig_keys {
      let text = t(key);
      assert!(
        !text.is_empty() && text != key,
        "{} 的小图文字 {key} 缺少译文",
        meta.key
      );
      assert!(!text.contains("{}"), "小图文字残留占位符：{text}");
    }
  }
  assert_eq!(step_short_key("unknown"), None);
  assert_eq!(step_short_text("unknown"), "");
  assert_eq!(step_read_key("unknown"), None);
  assert_eq!(step_read_text("unknown"), "");
  assert!(step_fig_keys("unknown").is_none());

  for meta in &TUNING_TIP_META {
    for (key, text) in [
      (tip_name_key(meta.key), tip_name_text(meta.key)),
      (tip_short_key(meta.key), tip_short_text(meta.key)),
    ] {
      let key = key.unwrap_or_else(|| panic!("{} 缺少词条", meta.key));
      assert!(!text.is_empty() && text != key, "{} 缺少译文", meta.key);
      assert_eq!(text, t(key));
    }
  }
  assert_eq!(tip_name_key("unknown"), None);
  assert_eq!(tip_name_text("unknown"), "");
  assert_eq!(tip_short_key("unknown"), None);
  assert_eq!(tip_short_text("unknown"), "");

  for &(key, tone) in &SWEEP_LEGEND {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "{key} 缺少译文");
    assert!(
      ["blue", "green", "gold"].contains(&tone),
      "未知图例色相：{tone}"
    );
  }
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
  let zh_source = source_at_copy("zh");
  let locales = ["en", "es"];
  let sources: Vec<_> = locales.iter().map(|lang| source_at_copy(lang)).collect();
  assert_eq!(zh_source.len(), 52, "zh at 词条数应为 52");
  for (lang, source) in locales.iter().zip(&sources) {
    assert_eq!(source.len(), 52, "{lang} at 词条数应为 52");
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
