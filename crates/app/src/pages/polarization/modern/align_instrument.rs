//! 02 左栏对表仪：面板头 + 正交矢量示意 + 三层读数 + 读图注。
//!
//! 只画两条线极化电场方向的直角关系；不画角度、损耗曲线或轴比，没有可拖控件。

use leptos::prelude::*;

use super::align_svg::PolAlignSvg;
use crate::i18n::t;

#[component]
pub(super) fn PolAlignInstrument() -> impl IntoView {
  view! {
    <div class="md-pol-align">
      <div class="md-pol-align-head">
        <span class="md-pol-align-title">{move || t("knowledge.pol-align-head")}</span>
        <span class="md-pol-align-flag md-mono">
          {move || t("knowledge.pol-align-flag")}
        </span>
      </div>
      <div class="md-pol-align-figure">
        <PolAlignSvg />
      </div>
      <div class="md-pol-align-read">
        <span class="md-pol-align-k">{move || t("knowledge.pol-align-k")}</span>
        <span class="md-pol-align-fail">{move || t("knowledge.pol-align-fail")}</span>
        <span class="md-pol-align-keep">
          <i>{move || t("knowledge.pol-align-keep-k")}</i>
          <b class="md-mono">{move || t("knowledge.pol-align-keep")}</b>
        </span>
      </div>
      <p class="md-pol-align-note">{move || t("knowledge.pol-align-note")}</p>
    </div>
  }
}
