//! 02 极化匹配面板：左侧正交对表仪 + 右侧四行要点 + 脚注。

use ham_web_core::polarization::POLARIZATION_TIPS;
use leptos::prelude::*;

use super::align_instrument::PolAlignInstrument;
use super::align_meta_text;
use super::tip_row::PolTipRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PolAlignPanel() -> impl IntoView {
  let rows = (0..POLARIZATION_TIPS.len())
    .map(|index| view! { <PolTipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pol-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pol-align-title"
      aria_labelledby="md-pol-align-title"
      id="md-pol-align"
      title=TextValue::i18n("knowledge.pol-align-title")
      meta=TextValue::from(Signal::derive(align_meta_text))
    >
      <div class="md-pol-tips-body">
        <PolAlignInstrument />
        <ol class="md-pol-tips">{rows}</ol>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pol-tips-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
