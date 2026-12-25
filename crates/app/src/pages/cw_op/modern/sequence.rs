//! 通联四拍面板：提示行 + 4 个阶段（阶段栏 / 要点 / 缩语）+ 边界脚注。
//! 面板头走 `ModernPanel`；提示行、阶段行与脚注都贴住面板内沿（`flush`）。

use ham_web_core::cw_op::CW_TIPS;
use leptos::prelude::*;

use super::phase::CwPhase;
use super::{PHASES, sequence_meta_text};
use crate::i18n::t;
use crate::kit_modern::{
  MIcon, ModernIcon, ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CwSequence() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(sequence_meta_text));

  view! {
    <ModernPanel
      class="md-cw-sequence"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.cw-sequence-panel")
      meta=meta
    >
      <div class="md-cw-note-row">
        <ModernIcon kind=MIcon::Info />
        <span>{move || t("knowledge.cw-note-row")}</span>
        <span class="md-cw-note-tag md-mono">{move || t("knowledge.cw-note-tag")}</span>
      </div>
      <div class="md-cw-phases">
        {PHASES
          .iter()
          .enumerate()
          .map(|(index, phase)| {
            // 单测保证 `PHASES` 与 `CW_TIPS` 等长且按顺序对应；漂移时直接暴露，不静默渲染空要点卡。
            let tip = CW_TIPS
              .get(index)
              .copied()
              .expect("PHASES and CW_TIPS must have the same length and order");
            view! { <CwPhase phase=phase tip=tip /> }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("knowledge.cw-panel-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
