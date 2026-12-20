//! 一行窗函数：序号 + 窗名与窗形 → 主瓣宽与 4 格 → 最高旁瓣刻度尺 → 旁瓣 / 适用原文。

use ham_web_core::dsp_basics::{WINDOW_KINDS, WINDOW_TABLE, WindowKind, side_meter_left_pct};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::window_shape::WindowShape;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn WindowRow(index: usize) -> impl IntoView {
  let kind = WINDOW_KINDS[index];
  let (name, lobe, desc) = WINDOW_TABLE[index];
  let cells = (0..4)
    .map(|k| {
      let on = k < kind.lobe_cells();
      let open = kind == WindowKind::Flattop && k == 3;
      view! {
        <i data-on=on.then_some("1") data-open=open.then_some("1")></i>
      }
    })
    .collect_view();
  let side = kind.side_db();

  view! {
    <article class="md-dsp-window" data-window=kind.as_str()>
      <span class="md-dsp-window-no md-mono" aria-hidden="true">
        {format_ordinal(index)}
      </span>
      <div class="md-dsp-window-id">
        <h3 class="md-dsp-window-name">{move || kt_tracked(name)}</h3>
        <WindowShape kind=kind />
      </div>
      <div class="md-dsp-lobe">
        <div class="md-dsp-lobe-head">
          <span class="md-dsp-field-label">
            {move || t("knowledge.main-lobe-width")}
          </span>
          <span class="md-dsp-lobe-value">{move || kt_tracked(lobe)}</span>
        </div>
        <div class="md-dsp-lobe-cells" aria-hidden="true">
          {cells}
        </div>
      </div>
      <div class="md-dsp-side">
        <div class="md-dsp-side-head">
          <span class="md-dsp-field-label">
            {move || t("knowledge.dsp-window-side")}
          </span>
        </div>
        <div class="md-dsp-side-row">
          {match side {
            Some(side_db) => {
              let style = format!("left:{:.1}%", side_meter_left_pct(side_db));
              view! {
                <div class="md-dsp-side-meter" aria-hidden="true">
                  <i style=style></i>
                </div>
                <span class="md-dsp-side-value md-mono">{format!("{side_db} dB")}</span>
              }
              .into_any()
            }
            None => {
              view! {
                <div class="md-dsp-side-meter" data-empty="1" aria-hidden="true"></div>
                <span class="md-dsp-side-value md-mono" data-empty="1">
                  "—"
                </span>
              }
              .into_any()
            }
          }}
        </div>
        <div class="md-dsp-side-scale md-mono" aria-hidden="true">
          <span>"−60"</span>
          <span>"−40"</span>
          <span>"−20"</span>
          <span>"0"</span>
        </div>
      </div>
      <div class="md-dsp-window-text">
        <span class="md-dsp-field-label">
          {move || t("knowledge.sidelobes-and-use")}
        </span>
        <p class="md-dsp-field-value">{move || kt_tracked(desc)}</p>
      </div>
    </article>
  }
}
