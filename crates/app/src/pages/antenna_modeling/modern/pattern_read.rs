//! 方向图台右一栏：当前型式读数卡。
//!
//! 名称（`kt_tracked(PatternKind::label())`）+ 英文小标 + 平面徽标 → 三条读法格
//! （形状 / 最大方向 / 用于）→ 一句话说明 → 切换说明 → 读图说明；
//! 选到「偶极子（架高可调）」时在卡底追加架高卡（真实滑杆 + 三态小图）。

use ham_web_core::antenna_pattern::PatternKind;
use leptos::prelude::*;

use super::height_control::AmtHeightControl;
use super::labels::{
  pattern_en_text, pattern_fact_text, pattern_key, pattern_plane_text, pattern_switch_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AmtPatternRead(
  selected: RwSignal<PatternKind>,
  height_wl: RwSignal<f64>,
) -> impl IntoView {
  view! {
    <div class="md-amt-read">
      <div
        class="md-amt-cur"
        data-pattern=move || pattern_key(selected.get())
        data-group=move || if selected.get().is_elevation() { "el" } else { "az" }
      >
        <div class="md-amt-cur-head">
          <h3 class="md-amt-cur-name">{move || kt_tracked(selected.get().label())}</h3>
          <span class="md-amt-cur-en md-mono" aria-hidden="true">
            {move || pattern_en_text(selected.get())}
          </span>
          <span class="md-amt-plane md-mono">{move || pattern_plane_text(selected.get())}</span>
        </div>
        <dl class="md-amt-facts">
          <div>
            <dt>{move || t("knowledge.amt-fact-shape")}</dt>
            <dd>{move || pattern_fact_text(selected.get(), "shape")}</dd>
          </div>
          <div>
            <dt>{move || t("knowledge.amt-fact-peak")}</dt>
            <dd>{move || pattern_fact_text(selected.get(), "peak")}</dd>
          </div>
          <div>
            <dt>{move || t("knowledge.amt-fact-use")}</dt>
            <dd>{move || pattern_fact_text(selected.get(), "use")}</dd>
          </div>
        </dl>
        <p class="md-amt-cur-note">{move || pattern_fact_text(selected.get(), "note")}</p>
        <div class="md-amt-switch">
          <span class="md-amt-switch-head md-mono">{move || t("knowledge.amt-switch-head")}</span>
          <span>{move || pattern_switch_text()}</span>
        </div>
        <div class="md-amt-howto">
          <span class="md-amt-howto-head md-mono">{move || t("knowledge.amt-howto-head")}</span>
          <span>
            <b>{move || t("knowledge.amt-howto-radial-label")}</b>
            {move || t("knowledge.amt-howto-radial-text")}
          </span>
          <span>
            <b>{move || t("knowledge.amt-howto-ring-label")}</b>
            "0.25 / 0.50 / 0.75 / 1.00"
          </span>
          <span>
            <b>{move || t("knowledge.amt-howto-angle-label")}</b>
            {move || t("knowledge.amt-legend-angle")}
          </span>
        </div>
        {move || {
          (selected.get() == PatternKind::DipoleEl)
            .then(|| view! { <AmtHeightControl height_wl=height_wl /> })
        }}
      </div>
    </div>
  }
}
