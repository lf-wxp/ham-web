//! A / AB / C 类别尺（Q3 / C5）：线性与效率两条反向条形 + 图例。
//!
//! 三档来自 `PA_CLASS_LEVERS`（只复述 C5 原句的取舍方向：A 线性最好效率最低、AB 折中、
//! C 类高效但仅限 FM / CW）；条形长度只是序数，不是 `PA_CLASSES` 的效率百分比。
//! 三档是 `role="list"` 语义分组，条形本身 `aria-hidden`，档名与标签都是可见文字。

use ham_web_core::amplifier::PA_CLASS_LEVERS;
use leptos::prelude::*;

use super::labels::class_tag_key;
use crate::i18n::t;

#[component]
pub(super) fn AmpClassLadder(#[prop(optional)] compact: bool) -> impl IntoView {
  let stops = PA_CLASS_LEVERS
    .iter()
    .map(|lever| {
      let name = lever.name;
      let tag_key = class_tag_key(lever.tag);
      let lin = format!("width:{}%", lever.lin);
      let eff = format!("width:{}%", lever.eff);
      view! {
        <div class="md-amp-class-stop" role="listitem">
          <b class="md-amp-class-name md-mono">{name}</b>
          <div class="md-amp-class-bars" aria-hidden="true">
            <span class="md-amp-class-bar" data-kind="lin"><i style=lin></i></span>
            <span class="md-amp-class-bar" data-kind="eff"><i style=eff></i></span>
          </div>
          <span class="md-amp-class-tag">{move || t(tag_key)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <>
      <div
        class="md-amp-class"
        data-compact=compact.then_some("1")
        role="list"
        aria-label=move || t("knowledge.amp-class-aria")
      >
        {stops}
      </div>
      <div class="md-amp-class-legend">
        <span data-kind="lin">{move || t("knowledge.amp-class-lin")}</span>
        <span data-kind="eff">{move || t("knowledge.dsp-spec-efficiency")}</span>
        <span class="md-amp-class-direction md-mono">
          {move || t("knowledge.amp-class-dir")}
        </span>
      </div>
    </>
  }
}
