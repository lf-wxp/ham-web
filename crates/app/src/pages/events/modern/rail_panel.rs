//! 01 年度轨道：从本月起未来 12 个月的滚动窗，空月保留；格内只放短名索引，
//! 全名、简介与地点在 02 活动账本。
//!
//! 每格带完整读屏名（年、月、全部活动名 / 无活动 + 现在）；chips 与计数对读屏隐藏。
//! 色相只编码类别（`accent` 展会 · 火腿节 / `blue` 通联活动），金色只标现在与下一场。

use ham_web_core::events::{EVENT_KINDS, HAM_EVENTS, kind_counts, kind_tone};
use leptos::prelude::*;

use super::labels::{
  month_aria_text, next_event, pad2, rail_meta_text, rail_months_for, rail_now_text,
  short_name_text, unit_count_text,
};
use crate::data::core_text_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EvRailPanel(today: (i32, u32, u32)) -> impl IntoView {
  let next = next_event(today);
  let next_index = next.index;
  let months = rail_months_for(today);
  let counts = kind_counts();

  let kind_items = counts
    .iter()
    .map(|&(kind, count)| {
      let tone = kind_tone(kind);
      view! {
        <span data-tone=tone>
          <i aria-hidden="true"></i>
          {move || core_text_tracked(kind)}
          " "
          <b class="md-mono">{count}</b>
        </span>
      }
    })
    .collect_view();

  let cells = months
    .iter()
    .enumerate()
    .map(|(offset, month)| {
      let is_now = offset == 0;
      let is_next_month = month.items.contains(&next_index);
      let has_events = !month.items.is_empty();
      let month_owned = month.clone();
      let chips = if has_events {
        month
          .items
          .iter()
          .map(|&index| {
            let is_next = index == next_index;
            let tone = kind_tone(HAM_EVENTS[index].kind);
            view! {
              <span
                class="md-ev-chip"
                data-tone=tone
                data-next=if is_next { "1" } else { "0" }
              >
                {move || short_name_text(index)}
                {is_next
                  .then(|| {
                    view! { <i class="md-mono" aria-hidden="true">"NEXT"</i> }
                  })}
              </span>
            }
          })
          .collect_view()
          .into_any()
      } else {
        view! {
          <span class="md-ev-month-empty" aria-hidden="true">
            "—"
          </span>
        }
        .into_any()
      };
      let count = month.items.len();
      let count_node = has_events.then(|| {
        view! {
          <span class="md-ev-month-count md-mono" aria-hidden="true">
            {move || unit_count_text(count)}
          </span>
        }
      });

      view! {
        <li
          class="md-ev-month"
          data-has=if has_events { "1" } else { "0" }
          data-now=if is_now { "1" } else { "0" }
          data-next=if is_next_month { "1" } else { "0" }
          aria-label=move || month_aria_text(&month_owned, is_now)
        >
          <div class="md-ev-month-head">
            <span class="md-ev-month-no md-mono">{pad2(month.month)}</span>
            <span class="md-ev-month-year md-mono">{month.year}</span>
            {is_now
              .then(|| {
                view! { <span class="md-ev-month-flag">{move || t("radio.now")}</span> }
              })}
          </div>
          <div class="md-ev-month-chips" aria-hidden="true">
            {chips}
          </div>
          {count_node}
        </li>
      }
    })
    .collect_view();

  let now_label =
    Signal::derive(move || format!("{} / {}", t("radio.now"), t("knowledge.ct-next-flag"),));

  view! {
    <ModernPanel
      class="md-ev-rail-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ev-rail-title"
      aria_labelledby="md-ev-rail-title"
      id="md-ev-rail"
      title=TextValue::i18n("knowledge.ev-rail-title")
      meta=TextValue::from(Signal::derive(move || rail_meta_text(today)))
    >
      <div class="md-ev-rail-top">
        <div class="md-ev-kindbar">{kind_items}</div>
        <p class="md-ev-rail-now md-mono">{move || rail_now_text(today, next.next)}</p>
      </div>
      <ol class="md-ev-rail" aria-label=Signal::derive(move || t("knowledge.ev-rail-aria"))>
        {cells}
      </ol>
      <div class="md-ev-rail-legend">
        <span>
          <i class="md-ev-legend-swatch" data-tone="accent"></i>
          {move || core_text_tracked(EVENT_KINDS[0])}
        </span>
        <span>
          <i class="md-ev-legend-swatch" data-tone="blue"></i>
          {move || core_text_tracked(EVENT_KINDS[1])}
        </span>
        <span>
          <i class="md-ev-legend-swatch" data-tone="gold"></i>
          {move || now_label.get()}
        </span>
        <span class="md-ev-rail-legend-note">
          {move || t("knowledge.ev-rail-legend-note")}
        </span>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.ev-rail-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
