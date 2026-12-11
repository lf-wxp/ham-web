//! 近 7 天读数带：导语 + 五格等权读数 + 口径脚注。
//!
//! 五项读数共用一块面板与一组 1px 竖线，不再各套一张卡；单位从现有词条
//! （`common.questions` / `common.days` / `learning.hours` / `radio.min`）拆出，
//! 数字与单位分开排版，窄屏不会被拆行。

use ham_web_core::weekly_report::WeeklyReport;
use leptos::prelude::*;

use crate::i18n::{t, tf_around, tf_parts, tp_around};
use crate::kit_modern::{ModernPanel, ModernReadoutRow, ReadoutItem};
use crate::ui::TextValue;
use crate::ui::intl::decimal;

/// 从「{} 题 / {} 天」这类词条的复数变体里取出单位（去掉前导空格）。
fn counted_unit(key: &'static str, count: u32) -> TextValue {
  TextValue::from(Signal::derive(move || {
    let (_, after) = tp_around(key, count);
    after.trim().to_owned()
  }))
}

/// 近 7 天读数带。
#[component]
pub(super) fn WeeklyKpi(
  report: WeeklyReport,
  /// 当前累计错题（`mistake-book`）。
  mistakes: usize,
  range: TextValue,
) -> impl IntoView {
  let answered = report.week_answered;
  let new = report.week_new;
  let streak = report.streak;
  let duration_ms = report.week_duration_ms;

  let duration_value = TextValue::from(Signal::derive(move || {
    if duration_ms >= 3_600_000 {
      decimal(duration_ms as f64 / 3_600_000.0, 1)
    } else {
      decimal(duration_ms as f64 / 60_000.0, 0)
    }
  }));
  let duration_unit = TextValue::from(Signal::derive(move || {
    let key = if duration_ms >= 3_600_000 {
      "learning.hours"
    } else {
      "radio.min"
    };
    tf_around(key).1.trim().to_owned()
  }));

  let streak_count = u32::try_from(streak).unwrap_or(u32::MAX);
  let items = vec![
    ReadoutItem::new(
      TextValue::i18n("learning.weekly-kpi-answered"),
      answered.to_string(),
      counted_unit("common.questions", answered),
    )
    .kpi("answered"),
    ReadoutItem::new(
      TextValue::i18n("learning.weekly-kpi-new"),
      new.to_string(),
      counted_unit("common.questions", new),
    )
    .kpi("new"),
    ReadoutItem::new(
      TextValue::i18n("learning.day-streak"),
      streak.to_string(),
      counted_unit("common.days", streak_count),
    )
    .kpi("streak"),
    ReadoutItem::new(
      TextValue::i18n("exam.current-mistakes"),
      mistakes.to_string(),
      counted_unit(
        "common.questions",
        u32::try_from(mistakes).unwrap_or(u32::MAX),
      ),
    )
    .kpi("mistakes"),
    ReadoutItem::new(
      TextValue::i18n("learning.study-time"),
      duration_value,
      duration_unit,
    )
    .kpi("duration"),
  ];

  // 导语：三个数字各自等宽加重（设计板 `<b class="s9-mono">`）；每个片段
  // 单独走一条词条与 `tp_around`，语序与标点由译文决定。
  let lead = move || {
    if answered == 0 {
      return view! {
        <div class="md-weekly-lead">{move || t("learning.weekly-no-answers")}</div>
      }
      .into_any();
    }
    let parts = tf_parts("learning.weekly-lead");
    let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
    let (answered_before, answered_after) = tp_around("learning.weekly-lead-answered", answered);
    let (new_before, new_after) = tp_around("learning.weekly-lead-new", new);
    let (streak_before, streak_after) = tp_around("learning.weekly-lead-streak", streak_count);
    view! {
      <div class="md-weekly-lead">
        {part(0)}{answered_before}<b>{answered}</b>{answered_after}
        {part(1)}{new_before}<b>{new}</b>{new_after}
        {part(2)}{streak_before}<b>{streak}</b>{streak_after}{part(3)}
      </div>
    }
    .into_any()
  };

  view! {
    <ModernPanel title=TextValue::i18n("learning.weekly-kpi-title") meta=range>
      {lead}
      <ModernReadoutRow
        items=items
        cols=5
        narrow_cols=2
        large=true
        band=true
        span_last=true
      />
      <p class="md-weekly-kpi-note">{move || t("learning.weekly-window-note")}</p>
    </ModernPanel>
  }
}
