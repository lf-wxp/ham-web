//! 天顶覆盖盘卡片：头行（`天顶盘 / ZENITH` + `PLAN / 平面`）+ 平面覆盖盘 SVG +
//! 0 / 250 / 500 km 刻度 + 覆盖 / 入射两格读数 + 读图注。
//!
//! 盘体 SVG 区是 `role="img"` 带完整读屏说明；刻度行在 `aria-hidden` 的装饰层里，
//! 语义由 `aria-label` 与两格读数承担。盘只做平面示意，不是方向图或场强图。

use ham_web_core::nvis::NVIS_DISC_TICKS;
use leptos::prelude::*;

use super::disc_svg::NvisDiscSvg;
use super::labels::{disc_aria_text, disc_cover_value, disc_note_text};
use crate::i18n::t;

#[component]
pub(super) fn NvisDisc() -> impl IntoView {
  let last = NVIS_DISC_TICKS.len().saturating_sub(1);
  let ticks = NVIS_DISC_TICKS
    .iter()
    .enumerate()
    .map(|(index, tick)| {
      let marker = match index {
        0 => "md-nvis-disc-dot",
        1 => "md-nvis-disc-key",
        _ => "md-nvis-disc-key md-nvis-disc-key--outer",
      };
      let label = if index == last {
        format!("{tick} km")
      } else {
        (*tick).to_owned()
      };
      view! {
        <span class="md-mono">
          <i class=marker></i>
          {label}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-nvis-disc">
      <div class="md-nvis-disc-head">
        <span>{move || t("knowledge.nvis-disc-title")}</span>
        <span class="md-mono">{move || t("knowledge.nvis-disc-flag")}</span>
      </div>
      <div class="md-nvis-disc-body" role="img" aria-label=disc_aria_text>
        <NvisDiscSvg />
        <div class="md-nvis-disc-axis" aria-hidden="true">
          {ticks}
        </div>
      </div>
      <div class="md-nvis-disc-read">
        <div class="md-nvis-disc-cell">
          <span>{move || t("knowledge.gnu-cover")}</span>
          <b class="md-mono">{move || disc_cover_value()}</b>
          <i>"km"</i>
        </div>
        <div class="md-nvis-disc-cell">
          <span>{move || t("knowledge.nvis-disc-incidence")}</span>
          <b>{move || t("knowledge.nvis-disc-incidence-value")}</b>
        </div>
      </div>
      <p class="md-nvis-disc-note">{move || disc_note_text()}</p>
    </div>
  }
}
