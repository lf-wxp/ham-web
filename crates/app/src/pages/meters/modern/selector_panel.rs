//! 02 选表盘：说明 + 三列「量 → 表」反查（A 5 / B 7 / C 5）。
//!
//! 区块说明只保留读法提示（量什么 → 用哪台，驻波比与驻波分列）；设计板脚注里的
//! 来源与派生说明不搬进产品页。整个区块包在 `Deferred` 里，首屏不同步渲染。

use ham_web_core::meters::METER_FAMILIES;
use leptos::prelude::*;

use super::labels::select_meta_text;
use super::selector_column::MtrSelectorColumn;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MtrSelectorPanel() -> impl IntoView {
  let columns = (0..METER_FAMILIES.len())
    .map(|index| view! { <MtrSelectorColumn family_index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mtr-select-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mtr-select-title"
      aria_labelledby="md-mtr-select-title"
      id="md-mtr-select"
      title=TextValue::i18n("knowledge.mtr-select-title")
      meta=TextValue::from(Signal::derive(select_meta_text))
    >
      <p class="md-mtr-panel-intro">{move || t("knowledge.mtr-select-intro")}</p>
      <div class="md-mtr-selector">{columns}</div>
    </ModernPanel>
  }
}
