//! 02 赛季轨道：12 个月份格摊开全年开赛月，短名只作月份标签，本月与下一场各自有标记。
//!
//! 每格只表达「哪个月有赛」；月份格带完整读屏名（月份 + 本月 / 下一场 + 开赛站全名），
//! 短名与圆点只服务扫读。轨道与图例不接点击。

use ham_web_core::contest_almanac::{CONTEST_RAIL, CONTESTS, schedule};
use leptos::prelude::*;

use super::labels::{
  month_aria_text, month_name_key, pad2, rail_aria_text, rail_legend_note_text, rail_meta_text,
};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CtRailPanel(current_month: u32) -> impl IntoView {
  let scheduled = schedule(current_month);
  let next = scheduled[0];
  let next_name = CONTESTS[next.index].name;

  let months = (1..=12u32)
    .map(|month| {
      let items: Vec<usize> = CONTESTS
        .iter()
        .enumerate()
        .filter(|(_, c)| c.start.contains(&month))
        .map(|(index, _)| index)
        .collect();
      let is_current = month == current_month;
      let is_next = month == next.month;

      let chips = if items.is_empty() {
        view! { <span class="md-ct-month-empty">"—"</span> }.into_any()
      } else {
        items
          .iter()
          .map(|&index| {
            let on = is_next && CONTESTS[index].name == next_name;
            view! {
              <span class="md-ct-rail-chip" data-next=if on { "1" } else { "0" }>
                {CONTEST_RAIL[index]}
              </span>
            }
          })
          .collect_view()
          .into_any()
      };

      view! {
        <li
          class="md-ct-month"
          data-current=if is_current { "1" } else { "0" }
          data-next=if is_next { "1" } else { "0" }
          aria-label=move || month_aria_text(month, current_month, next.month)
        >
          <div class="md-ct-month-head">
            <span class="md-ct-month-no md-mono">{pad2(month)}</span>
            <span class="md-ct-month-name">{move || t(month_name_key(month))}</span>
            {is_current
              .then(|| {
                view! {
                  <span class="md-ct-month-flag">{move || t("contest.this-month")}</span>
                }
              })}
            {is_next
              .then(|| {
                view! {
                  <span class="md-ct-month-flag md-ct-month-flag-next">
                    {move || t("knowledge.ct-next-flag")}
                  </span>
                }
              })}
          </div>
          <div class="md-ct-month-events">{chips}</div>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ct-rail-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ct-rail-title"
      aria_labelledby="md-ct-rail-title"
      id="md-ct-rail"
      title=TextValue::i18n("knowledge.ct-rail-title")
      meta=TextValue::from(Signal::derive(rail_meta_text))
    >
      <ol class="md-ct-rail" aria-label=rail_aria_text>
        {months}
      </ol>
      <div class="md-ct-rail-legend">
        <span>
          <i class="md-ct-legend-dot" data-kind="event" aria-hidden="true"></i>
          {move || t("knowledge.ct-legend-event")}
        </span>
        <span>
          <i class="md-ct-legend-dot" data-kind="current" aria-hidden="true"></i>
          {move || t("contest.this-month")}
        </span>
        <span>
          <i class="md-ct-legend-dot" data-kind="next" aria-hidden="true"></i>
          {move || t("knowledge.ct-next-flag")}
        </span>
        <span class="md-ct-rail-legend-note">{move || rail_legend_note_text()}</span>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.ct-rail-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
