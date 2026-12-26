//! 值机记录（学习统计）：近 13 周的日历热力图 + 五档图例 + 合计读数。

use ham_web_core::study_plan::{HEATMAP_WEEKS, INTENSITY_MAX};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernDayHeatmap, ModernPanelBody};

/// 值机记录面板。`days` 是 [`HEATMAP_WEEKS`] 周 × 7 天（周日 → 周六）的连续日期与作答量，
/// `today` 用来把本周还没到的日子画成留白。
#[component]
pub(super) fn ActivityPanel(
  days: Vec<(String, u32)>,
  today: String,
  total_minutes: usize,
) -> impl IntoView {
  let total: usize = days.iter().map(|(_, n)| *n as usize).sum();
  let weeks = HEATMAP_WEEKS.to_string();
  let (weeks_aria, weeks_total, weeks_title) = (weeks.clone(), weeks.clone(), weeks);
  view! {
    <SectionCard
      title=Signal::derive(move || tf("progress.activity-panel", &[&weeks_title]))
      meta=ViewFn::from(move || t("progress.activity-kicker"))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        {(total == 0)
          .then(|| view! { <p class="md-wf-empty">{move || t("home.waterfall-empty")}</p> })}
        <ModernDayHeatmap
          days=days
          today=today
          aria_label=Signal::derive(move || {
            tf("progress.activity-aria", &[&weeks_aria, &total.to_string()])
          })
        />
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="md-wf-legend" aria-hidden="true">
            <span class="md-label">{move || t("home.waterfall-low")}</span>
            {(0..=INTENSITY_MAX)
              .map(|level| view! { <i data-level=level.to_string()></i> })
              .collect_view()}
            <span class="md-label">{move || t("home.waterfall-high")}</span>
          </div>
          <span class="md-muted md-sm">
            {move || tf("progress.activity-total", &[&weeks_total, &total.to_string()])}
            " · "
            {move || tf("progress.activity-minutes", &[&total_minutes.to_string()])}
          </span>
        </div>
        <p class="md-muted md-sm">{move || t("progress.activity-note")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
