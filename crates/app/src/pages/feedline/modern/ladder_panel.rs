//! 03 失配阶梯面板：三个读数的图例 + 读图注 + 五档阶梯 + 脚注。

use ham_web_core::feedline::MISMATCH_BENCH;
use leptos::prelude::*;

use super::ladder_meta_text;
use super::step_row::FlStepRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FlLadderPanel() -> impl IntoView {
  let steps = (0..MISMATCH_BENCH.len())
    .map(|index| view! { <FlStepRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-fl-ladder-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-fl-ladder-title"
      aria_labelledby="md-fl-ladder-title"
      id="md-fl-ladder"
      title=TextValue::i18n("knowledge.fl-ladder-title")
      meta=TextValue::from(Signal::derive(ladder_meta_text))
    >
      <div
        class="md-fl-ladder-legend"
        role="list"
        aria-label=move || t("knowledge.fl-ladder-legend-aria")
      >
        <span role="listitem">
          <b>{move || t("knowledge.fl-gauge-power")}</b>
          <i>{move || t("knowledge.fl-legend-power-sub")}</i>
        </span>
        <span role="listitem">
          <b>{move || t("knowledge.fl-step-return-loss")}</b>
          <i>{move || t("knowledge.fl-legend-db-sub")}</i>
        </span>
        <span role="listitem">
          <b>{move || t("knowledge.fl-step-mismatch-loss")}</b>
          <i>{move || t("knowledge.fl-legend-db-sub")}</i>
        </span>
      </div>
      <p class="md-fl-ladder-note">{move || t("knowledge.fl-ladder-note")}</p>
      <ol class="md-fl-ladder">{steps}</ol>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.fl-ladder-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
