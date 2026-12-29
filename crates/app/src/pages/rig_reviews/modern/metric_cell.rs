//! 指标实测的一格：指标名（跳到名词表）+ 读数屏 + 怎么量。
//!
//! 有实测的读数走 `metric_reading()` 拆成数值 / 单位 / 间隔；未收录的格子是虚线空读数格，
//! 数值处写「未收录」，不补 0 或替代读数。

use ham_web_core::gear_rx::GearRx;
use ham_web_core::rig_reviews::{REVIEW_GLOSSARY, ReviewMetricRow, metric_reading};
use leptos::prelude::*;

use super::jump_button::RvwJumpButton;
use super::labels::jump_gloss_aria;
use super::{gloss_id, metric_code};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RvwMetricCell(
  row: &'static ReviewMetricRow,
  rx: Option<&'static GearRx>,
  on_jump: Callback<String, bool>,
) -> impl IntoView {
  let glossary = row.glossary;
  let (name, meaning, how) = REVIEW_GLOSSARY[glossary];
  let reading = metric_reading(row, rx);
  let measured = reading.is_some();
  let tone = if measured { "blue" } else { "gold" };

  view! {
    <div
      class="md-rvw-metric"
      data-on=if measured { "1" } else { "0" }
      data-tone=tone
    >
      <div class="md-rvw-metric-top">
        <RvwJumpButton
          target=gloss_id(glossary)
          class="md-rvw-metric-name"
          aria_label=Signal::derive(move || jump_gloss_aria(&kt_tracked(name)))
          title=Signal::derive(move || kt_tracked(meaning))
          on_jump=on_jump
        >
          {move || kt_tracked(name)}
        </RvwJumpButton>
        <span class="md-rvw-metric-code md-mono" aria-hidden="true">
          {metric_code(glossary)}
        </span>
      </div>
      {match reading {
        Some(reading) => {
          view! {
            <div class="md-rvw-readout">
              <b class="md-mono">{reading.display}</b>
              <span class="md-mono">{reading.unit}</span>
              {reading
                .spacing
                .map(|spacing| view! { <i class="md-mono">{spacing}</i> })}
            </div>
          }
            .into_any()
        }
        None => {
          view! {
            <div class="md-rvw-readout is-empty">
              <b class="md-mono">{move || t("knowledge.not-listed")}</b>
            </div>
          }
            .into_any()
        }
      }}
      <div class="md-rvw-how">
        <span class="md-mono">{move || t("knowledge.review-how-to-measure")}</span>
        <p>{move || kt_tracked(how)}</p>
      </div>
    </div>
  }
}
