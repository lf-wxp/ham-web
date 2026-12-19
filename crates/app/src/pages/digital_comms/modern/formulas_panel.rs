//! 公式尺面板：香农容量通栏 + 其余四条 2×2，每条一个只表达方向的小图。
//!
//! 名称 / 公式 / 含义逐字照录 `DIGITAL_FORMULAS`；曲线、柱、脉冲与节点只是
//! 呈现示意，不标横纵轴数值。

use ham_web_core::digital_comms::DIGITAL_FORMULAS;
use leptos::prelude::*;

use super::formula_card::FormulaCard;
use super::formulas_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FormulasPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(formulas_meta_text));
  let cards = (0..DIGITAL_FORMULAS.len())
    .map(|index| view! { <FormulaCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-formulas-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-formulas-panel")
      meta=meta
    >
      <div class="md-dcm-formulas">{cards}</div>
      <PanelFoot>{move || t("knowledge.dcm-formulas-foot")}</PanelFoot>
    </ModernPanel>
  }
}
