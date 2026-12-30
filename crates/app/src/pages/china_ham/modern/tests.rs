//! 现代风 `/china-ham` 的文案与派生单测：词条齐全、无设计期说明、计数与读数由源表派生。
//!
//! 这里只核对词条与显示结果；端点、偏移、分段与信标常量由 core 的测试覆盖。

use ham_web_core::china_ham::{
  CHINA_HAM_CONCEPTS, CHINA_HAM_TIPS, CHM_CONCEPT_META, CHM_TIP_META, PMR_VS_HAM, XW2_TRANSPONDERS,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、频段归属梯、面板标题与口径、图注、卡内标签）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.china-ham",
  "knowledge.china-ham-subtitle",
  "knowledge.chm-kicker",
  "knowledge.chm-title-en",
  "knowledge.chm-scope",
  "knowledge.mdm-concept-count",
  "knowledge.chm-count-transponders",
  "knowledge.chm-count-aspects",
  "knowledge.lc-tip-count",
  "knowledge.chm-band-title",
  "knowledge.chm-band-scale",
  "knowledge.chm-band-down-role",
  "knowledge.chm-band-down-tag",
  "knowledge.chm-band-pmr-role",
  "knowledge.chm-band-pmr-tag",
  "knowledge.chm-band-ham-role",
  "knowledge.chm-band-ham-meta",
  "knowledge.lor-band-license-licensed",
  "knowledge.chm-band-note",
  "knowledge.chm-band-aria",
  "knowledge.chm-concepts-title",
  "knowledge.chm-concepts-meta",
  "knowledge.chm-seg-space",
  "knowledge.chm-seg-space-en",
  "knowledge.chm-seg-ground",
  "knowledge.chm-seg-ground-en",
  "exam.formula-item-count",
  "knowledge.chm-xw2-title",
  "knowledge.chm-xw2-meta",
  "knowledge.chm-modes-aria",
  "knowledge.chm-range-down",
  "knowledge.chm-range-up",
  "knowledge.chm-range-beacon",
  "knowledge.chm-delta-head",
  "knowledge.chm-delta-sr",
  "knowledge.china-ham-downlink",
  "knowledge.china-ham-uplink",
  "knowledge.china-ham-beacon",
  "knowledge.chm-short-down",
  "knowledge.chm-short-up",
  "radio.satellite",
  "knowledge.chm-xw2-foot",
  "knowledge.chm-pair-title",
  "knowledge.chm-pair-meta",
  "knowledge.china-ham-pmr",
  "knowledge.china-ham-ham",
  "knowledge.lor-band-license-exempt",
  "knowledge.chm-stamp-ham",
  "knowledge.chm-ch20-aria",
  "knowledge.chm-ch20-mid",
  "knowledge.chm-ch20-foot",
  "knowledge.chm-pmr-note",
  "knowledge.chm-ham-aria",
  "knowledge.chm-ham-foot",
  "knowledge.chm-ham-note",
  "knowledge.china-ham-dimension",
  "knowledge.chm-guard",
  "knowledge.chm-tips-title",
];

/// 读者文案不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend(MODE_CHIP_KEYS.iter().map(|key| t(key)));
  texts.extend(TIP_TAG_KEYS.iter().map(|key| t(key)));
  texts.extend([
    count_concepts_text(),
    count_transponders_text(),
    count_aspects_text(),
    count_tips_text(),
    scope_text(),
    concepts_meta_text(),
    xw2_meta_text(),
    pair_meta_text(),
    band_down_tag_text(),
    band_pmr_tag_text(),
    band_ham_meta_text(),
    band_aria_text(),
    ch20_aria_text(),
    ch20_mid_text(),
    pmr_note_text(),
    ham_aria_text(),
    ham_foot_text(),
    ham_note_text(),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "取自表内读数",
      "表内读数",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
      "独立路由",
      "不写 URL",
      "不落盘",
      "译键",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面用到的词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
  for key in MODE_CHIP_KEYS.iter().chain(TIP_TAG_KEYS.iter()) {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
}

/// 中文界面下：要点标签与 core 元数据逐字一致；色相与图示键齐全。
#[test]
fn chinese_labels_match_the_core_meta() {
  assert_eq!(TIP_TAG_KEYS.len(), CHM_TIP_META.len());
  for (index, meta) in CHM_TIP_META.iter().enumerate() {
    assert_eq!(
      t(TIP_TAG_KEYS[index]),
      meta.tag,
      "标签词条与 core 原词不一致"
    );
  }
  assert_eq!(t("knowledge.china-ham-pmr"), "公众对讲机（409 MHz）");
  assert_eq!(t("knowledge.china-ham-ham"), "业余手台（UHF）");
  assert_eq!(t("knowledge.china-ham-downlink"), "下行（接收）");
  assert_eq!(t("knowledge.china-ham-uplink"), "上行（发射）");
  assert_eq!(t("knowledge.china-ham-beacon"), "CW 信标");
  assert_eq!(t("radio.linear-inverting"), "反相");
  assert_eq!(t("knowledge.chm-stamp-ham"), "需证书 + 执照");
  assert_eq!(t("knowledge.chm-guard"), "不得越界");
}

/// 页头计数、面板口径与段轨条数都由源表长度派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(CHINA_HAM_CONCEPTS.len(), 4);
  assert_eq!(XW2_TRANSPONDERS.len(), 6);
  assert_eq!(PMR_VS_HAM.len(), 6);
  assert_eq!(CHINA_HAM_TIPS.len(), 4);
  assert_eq!(CHM_CONCEPT_META.len(), CHINA_HAM_CONCEPTS.len());

  assert_eq!(count_concepts_text(), "4 概念");
  assert_eq!(count_transponders_text(), "6 转发器");
  assert_eq!(count_aspects_text(), "6 维对比");
  assert_eq!(count_tips_text(), "4 要点");
  assert_eq!(concepts_meta_text(), "4 条 · A 太空段 2 + B 地面段 2");
  assert_eq!(xw2_meta_text(), "6 星 × 4 字段 · 发射设计值");
  assert_eq!(pair_meta_text(), "6 维对比 · 2 种身份");
  assert_eq!(segment_count_text(2), "2 条");
  assert!(scope_text().contains(&XW2_TRANSPONDERS.len().to_string()));
}

/// 面板标题自带 01–04 编号与英文短名，保留旧页四个标题的中文。
#[test]
fn panel_titles_keep_the_original_names() {
  for (key, no, en, zh) in [
    (
      "knowledge.chm-concepts-title",
      "01",
      "FOUR TERMS",
      "核心概念",
    ),
    (
      "knowledge.chm-xw2-title",
      "02",
      "TRANSPONDER DECK",
      "希望二号（XW-2）转发器频率",
    ),
    (
      "knowledge.chm-pair-title",
      "03",
      "TWO LICENCES",
      "公众对讲机 vs 业余手台",
    ),
    ("knowledge.chm-tips-title", "04", "KEY POINTS", "要点"),
  ] {
    let title = t(key);
    assert!(title.starts_with(no), "{title}");
    assert!(title.contains(en), "{title}");
    assert!(title.contains(zh), "{title}");
  }
}

/// 读数格式：频段端点、信标偏移、业余段条与信道格末格编号。
#[test]
fn derived_readouts_keep_their_format() {
  assert_eq!(band_down_tag_text(), "6 星");
  assert_eq!(band_pmr_tag_text(), "20 信道");
  assert_eq!(band_ham_meta_text(), "含 435.040–435.340 卫星上行");
  assert!(band_aria_text().contains("145.675"));
  assert!(band_aria_text().contains("409.9875"));
  assert!(band_aria_text().contains("非等比"));

  assert_eq!(freq_value("145.675 MHz"), "145.675");
  assert_eq!(freq_unit("145.675 MHz"), "MHz");
  assert_eq!(delta_label("15"), "−15 kHz");
  assert_eq!(delta_sr_text("15"), "信标比下行低 15 kHz");
  assert_eq!(
    range_text(("145.675".to_owned(), "145.990".to_owned())),
    "145.675–145.990"
  );

  assert_eq!(ch20_mid_text(), "20 信道 · 12.5 kHz");
  assert_eq!(ch_last_label(), "CH 20");
  assert!(ch20_aria_text().contains("409.7500"));
  assert!(ch20_aria_text().contains("20"));
  assert_eq!(ham_foot_text(), "435.040–435.340 ↑");
  assert!(ham_note_text().contains("430–440"));
  assert!(pmr_note_text().contains("附件 3"));
}

/// 读者需要的读图提示保留：非等比、附件 3、在轨以 AMSAT 为准、设备限制是越界边界。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.chm-band-scale").contains("非等比"));
  assert!(t("knowledge.chm-band-aria").contains("非等比"));
  // `role="img"` 下的图注对读屏不可见，U/V 反相与 409 不在业余段内由 aria 承担。
  assert!(t("knowledge.chm-band-aria").contains("U/V 反相"));
  assert!(t("knowledge.chm-band-aria").contains("409 不落在 430–440 业余段内"));
  assert!(t("knowledge.chm-pmr-note").contains("附件 3"));
  assert!(t("knowledge.chm-xw2-foot").contains("AMSAT"));
  assert!(t("knowledge.chm-ham-note").contains("按频率等比"));
  assert!(t("knowledge.chm-guard").contains("越界"));
}
