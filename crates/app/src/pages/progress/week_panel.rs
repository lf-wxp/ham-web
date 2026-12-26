//! 最近 7 天每日作答量：迷你柱 + 均值虚线。

use ham_web_core::study_plan::{day_number, weekday_index};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf, weekday_short};
use crate::kit_modern::{DistBar, ModernDistBars, ModernPanelBody};
use crate::ui::TextValue;
use crate::ui::intl::decimal;

/// 某天的星期短标签；日期不合法时为空。
fn weekday_of(day: &str) -> String {
  day_number(day).map_or_else(String::new, |n| weekday_short(weekday_index(n)))
}

/// 7 日作答柱。`days` 按日期升序，最后一天是今天。
#[component]
pub(super) fn WeekPanel(days: Vec<(String, u32)>) -> impl IntoView {
  let total: u32 = days.iter().map(|(_, n)| *n).sum();
  let max = days.iter().map(|(_, n)| *n).max().unwrap_or(0);
  let mean = f64::from(total) / days.len().max(1) as f64;
  let mean_pct = if max == 0 {
    0.0
  } else {
    mean / f64::from(max) * 100.0
  };
  let peak_day = days
    .iter()
    .max_by_key(|(_, n)| *n)
    .map_or_else(String::new, |(day, _)| day.clone());
  // 柱集合是静态数据：一次构建后整体 `stored`，视图每次渲染不再重建 7 个 `DistBar`。
  let bars: Vec<DistBar> = days
    .iter()
    .map(|(day, count)| {
      let label_day = day.clone();
      let count = *count;
      DistBar {
        value: Signal::derive(move || {
          if max == 0 {
            0.0
          } else {
            f64::from(count) / f64::from(max) * 100.0
          }
        }),
        label: Some(TextValue::from(Signal::derive(move || {
          weekday_of(&label_day)
        }))),
        value_text: Some(TextValue::from(Signal::derive(move || count.to_string()))),
      }
    })
    .collect();
  let bars = Signal::stored(bars);
  let note = move || {
    tf(
      "progress.week-note",
      &[&decimal(mean, 0), &max.to_string(), &weekday_of(&peak_day)],
    )
  };
  view! {
    <SectionCard
      title=Signal::derive(move || t("progress.week-panel"))
      meta=ViewFn::from(move || t("progress.week-kicker"))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        {if total == 0 {
          view! { <p class="md-muted md-sm">{move || t("progress.week-empty")}</p> }.into_any()
        } else {
          view! { <ModernDistBars bars=bars mean=Signal::derive(move || mean_pct) /> }.into_any()
        }}
        {(total > 0).then(|| view! { <p class="md-muted md-sm">{note}</p> })}
      </ModernPanelBody>
    </SectionCard>
  }
}
