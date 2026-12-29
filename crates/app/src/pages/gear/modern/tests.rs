//! 这里只核对词条与显示结果；规模计数、分组与排序由 core 的测试覆盖。

use ham_web_core::gear::{GEAR, MAX_COMPARE, gear_counts};
use ham_web_core::gear_score::{Axis, PRESETS};
use ham_web_core::gear_user::UserField;

use super::labels::*;
use super::radar_series;
use crate::i18n::t;

/// 读者文案（导语、范围说明、面板口径、脚印与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.gear-kicker"),
    t("knowledge.gear-title-en"),
    t("knowledge.gear-intro"),
    t("knowledge.gear-scope"),
    t("knowledge.gear-readpath-picks"),
    t("knowledge.gear-readpath-select"),
    t("knowledge.gear-readpath-compare"),
    t("knowledge.gear-readpath-measure"),
    t("knowledge.gear-matrix-title"),
    t("knowledge.gear-matrix-rx"),
    t("knowledge.gear-matrix-norx"),
    t("knowledge.gear-short-hf"),
    t("knowledge.gear-short-portable"),
    t("knowledge.gear-short-handheld"),
    t("knowledge.gear-short-mobile"),
    t("knowledge.ws-scope-sdr"),
    t("knowledge.gear-short-accessory"),
    t("knowledge.gear-readout-models"),
    t("knowledge.gear-readout-picks-sub"),
    t("knowledge.gear-readout-rx"),
    t("knowledge.gear-readout-limit"),
    t("knowledge.gear-picks-title"),
    t("knowledge.gear-picks-intro"),
    t("knowledge.gear-select-title"),
    t("knowledge.gear-select-intro"),
    t("knowledge.gear-step-category-meta"),
    t("knowledge.gear-step-models"),
    t("knowledge.gear-step-models-meta"),
    t("knowledge.gear-step-presets-meta"),
    t("knowledge.gear-preset-dx-hint"),
    t("knowledge.gear-preset-contest-hint"),
    t("knowledge.gear-preset-field-hint"),
    t("knowledge.gear-preset-satellite-hint"),
    t("knowledge.gear-tray-aria"),
    t("knowledge.gear-tray-label"),
    t("knowledge.gear-weights-aria"),
    t("knowledge.gear-model-state-selected"),
    t("knowledge.gear-model-state-unselected"),
    t("knowledge.gear-compare-title"),
    t("knowledge.gear-compare-meta"),
    t("knowledge.gear-compare-intro"),
    t("knowledge.gear-radar-sub"),
    t("knowledge.gear-radar-legend-aria"),
    t("knowledge.gear-legend-solid"),
    t("knowledge.gear-legend-own"),
    t("knowledge.gear-legend-own-note"),
    t("knowledge.gear-radar-aria"),
    t("knowledge.gear-score-list-aria"),
    t("knowledge.gear-score-nomissing"),
    t("knowledge.gear-score-formula"),
    t("knowledge.gear-table-aria"),
    t("knowledge.gear-group-library"),
    t("knowledge.gear-group-rx"),
    t("knowledge.gear-group-verdict"),
    t("knowledge.gear-best-tag"),
    t("knowledge.gear-table-hint-label"),
    t("knowledge.gear-table-hint"),
    t("knowledge.gear-measure-title"),
    t("knowledge.gear-measure-meta"),
    t("knowledge.gear-measure-intro"),
    t("knowledge.gear-ledger-aria"),
    t("knowledge.gear-field-rmdr"),
    t("knowledge.gear-field-phase"),
    t("knowledge.gear-badge-baseline"),
    t("knowledge.gear-badge-record"),
    t("knowledge.gear-conditions-label"),
    t("knowledge.gear-measure-note-nodash"),
    t("knowledge.gear-measure-note-typing"),
    t("knowledge.gear-measure-note-clear"),
    t("knowledge.gear-measure-empty"),
    t("knowledge.gear-measure-meta-empty"),
    t("knowledge.gear-axis-short-narrow"),
    t("knowledge.gear-axis-short-wide"),
    t("knowledge.gear-after-title"),
    model_count_text(),
    category_count_text(),
    picks_count_text(),
    rx_count_text(),
    compare_count_text(),
    intro_text(),
    scope_text(),
    matrix_meta_text(),
    matrix_aria_text(),
    matrix_note_text(),
    matrix_slot_title(&GEAR[0]),
    readout_models_sub(),
    readout_picks_sub(),
    readout_rx_sub(),
    readout_limit_sub(),
    picks_meta_text(),
    picks_intro_text(),
    pick_count_text(3),
    select_meta_text(),
    select_intro_text(),
    step_category_meta_text(),
    step_models_meta_text("hf", 3),
    step_presets_meta_text(&PRESETS[0]),
    preset_axes_text(6),
    model_state_text(Some(0)),
    model_state_text(None),
    weights_aria_text(&PRESETS[0]),
    compare_meta_text(3, &PRESETS[0]),
    compare_intro_text(),
    radar_aria_text(&[&GEAR[0]], &Axis::ALL),
    score_used_text(1),
    table_hint_text(3),
    measure_meta_text(3),
    measure_meta_text(0),
    measure_intro_text(),
    field_badge_text(UserField::ALL[0]),
    field_badge_text(UserField::ALL[1]),
    field_aria_text(&GEAR[0], UserField::ALL[1]),
    after_meta_text(),
  ];
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "呈现派生",
      "原文顺序",
      "原文照录",
      "静态数据",
      "不新增",
      "不写 URL",
      "localStorage",
      "gear-measurements",
      "crates/",
      "core::",
      "gear::",
      "SIG ·",
      "STATIC",
    ] {
      assert!(
        !text.contains(forbidden),
        "「{forbidden}」不该出现在读者文案里：{text}"
      );
    }
  }
}

#[test]
fn counts_and_panel_meta_are_derived() {
  let counts = gear_counts();
  assert_eq!(model_count_text(), format!("{} 台机型", counts.models));
  assert_eq!(
    category_count_text(),
    format!("{} 个类别", counts.categories)
  );
  assert_eq!(picks_count_text(), format!("{} 条按用途推荐", counts.picks));
  assert_eq!(rx_count_text(), format!("{} 台有接收机实测", counts.rx));
  assert_eq!(compare_count_text(), format!("{MAX_COMPARE} 台并排"));
  assert_eq!(
    matrix_meta_text(),
    format!("{} UNITS · {} BAYS", counts.models, counts.categories)
  );
  assert!(readout_models_sub().contains("5 / 4 / 5 / 3 / 3 / 3"));
  assert_eq!(
    readout_rx_sub(),
    format!("仅 HF / 便携 · 原表 {} 台", counts.rx)
  );
  assert_eq!(
    readout_limit_sub(),
    format!("{MAX_COMPARE} 条实线 + 我的实测虚线")
  );
  assert_eq!(after_meta_text(), format!("{} 条", counts.tips));
  assert_eq!(pick_count_text(1), "1 台机型");
  assert_eq!(
    measure_meta_text(0),
    format!("{} 项 · 只存本机", UserField::ALL.len())
  );
}

#[test]
fn compare_intro_uses_the_axis_ranges_from_core() {
  let intro = compare_intro_text();
  for axis in [
    Axis::ImdNarrow,
    Axis::NoiseFloor,
    Axis::Power,
    Axis::TopBand,
    Axis::Modes,
  ] {
    let (worst, best) = axis.range();
    let w = format!("{worst:.0}").replace('-', "−");
    let b = format!("{best:.0}").replace('-', "−");
    assert!(intro.contains(&w), "缺 {w}：{intro}");
    assert!(intro.contains(&b), "缺 {b}：{intro}");
  }
  // 噪声底两端都是负号：区间用省略号连（`−140…−100`），不能写成 `−140–−100`。
  assert!(intro.contains("−140…−100"), "{intro}");
  assert!(!intro.contains("−140–−100"), "{intro}");
}

#[test]
fn radar_series_adds_a_dashed_line_only_for_plottable_user_values() {
  use ham_web_core::gear::by_id;
  use ham_web_core::gear_user::{UserField, UserMeasurements};
  let models = vec![by_id("ft-710").unwrap(), by_id("ft-891").unwrap()];
  let axes = Axis::ALL.to_vec();
  let mut ms = UserMeasurements::default();
  assert_eq!(radar_series(&models, &axes, &ms).len(), 2);
  // 只有「仅记录」的电流：不画虚线。
  ms.set_field(
    "ft-710",
    UserField::from_key("current").unwrap(),
    Some(20.0),
  );
  assert_eq!(radar_series(&models, &axes, &ms).len(), 2);
  // 录了有基准的 RMDR：多一条同色虚线。
  ms.set_field("ft-710", UserField::from_key("rmdr").unwrap(), Some(62.0));
  let series = radar_series(&models, &axes, &ms);
  assert_eq!(series.len(), 3);
  let dashed = series.iter().find(|s| s.dashed).expect("虚线序列");
  assert_eq!(dashed.color, 0);
  assert!(dashed.label.contains("我的实测"));
  assert!(GEAR.iter().any(|g| g.id == "ft-710"));
}
