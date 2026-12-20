//! 采样与量化面板：5 条公式读数台 + 位数阶梯。
//!
//! 名称 / 公式 / 说明逐字照录 `DSP_FORMULAS`；方向小图与位数阶梯只是呈现示意。

use ham_web_core::dsp_basics::DSP_FORMULAS;
use leptos::prelude::*;

use super::bits_ladder::BitsLadder;
use super::formula_row::FormulaRow;
use super::formulas_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FormulasPanel() -> impl IntoView {
  let rows = (0..DSP_FORMULAS.len())
    .map(|index| view! { <FormulaRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dsp-formulas-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dsp-formulas-panel")
      meta=TextValue::from(Signal::derive(formulas_meta_text))
    >
      <div class="md-dsp-formulas">{rows}</div>
      <BitsLadder />
      <PanelFoot>{move || t("knowledge.dsp-formulas-foot")}</PanelFoot>
    </ModernPanel>
  }
}
