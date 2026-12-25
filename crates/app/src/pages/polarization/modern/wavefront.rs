//! 页头波前平面仪：面板头 + 四种电场轨迹示意 + 四形态图例 + 读图注。
//!
//! 图形只表达原文里的电场轨迹形态；图形按自身显示宽度重绘，图注说明不是场强或轴比读数。

use leptos::prelude::*;

use super::wavefront_svg::PolWavefrontSvg;
use super::{LEGEND_KEYS, TYPE_TONES, scope_flag_text};
use crate::i18n::t;

#[component]
pub(super) fn PolWavefront() -> impl IntoView {
  let legend = LEGEND_KEYS
    .iter()
    .zip(TYPE_TONES)
    .map(|(&key, tone)| {
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-pol-wave">
      <div class="md-pol-wave-head">
        <span class="md-pol-wave-title">{move || t("knowledge.pol-scope-title")}</span>
        <span class="md-pol-wave-flag md-mono">{move || scope_flag_text()}</span>
      </div>
      <div class="md-pol-wave-figure">
        <PolWavefrontSvg />
      </div>
      <div
        class="md-pol-wave-legend"
        role="list"
        aria-label=move || t("knowledge.pol-legend-aria")
      >
        {legend}
      </div>
      <p class="md-pol-wave-note">{move || t("knowledge.pol-scope-note")}</p>
    </div>
  }
}
