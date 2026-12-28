//! 02 选用要点：说明 + 4 / 6 覆盖条 + 四张场景卡（发射 / 多机竞赛台 / 中继台 / 接收端）。
//!
//! 区块说明只保留读法提示（先看场景、再看器件、最后回到原文整句）；设计板脚注里的
//! 来源 / 派生说明不搬进产品页。整个区块包在 `Deferred` 里，首屏不同步渲染。

use ham_web_core::filters::FILTER_SELECT_META;
use leptos::prelude::*;

use super::coverage_bar::FltCoverageBar;
use super::labels::selection_meta_text;
use super::select_card::FltSelectCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FltSelectionPanel() -> impl IntoView {
  let cards = (0..FILTER_SELECT_META.len())
    .map(|index| view! { <FltSelectCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-flt-select-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-flt-select-title"
      aria_labelledby="md-flt-select-title"
      id="md-flt-select"
      title=TextValue::i18n("knowledge.flt-select-title")
      meta=TextValue::from(Signal::derive(selection_meta_text))
    >
      <p class="md-flt-panel-intro">{move || t("knowledge.flt-select-intro")}</p>
      <FltCoverageBar />
      <div class="md-flt-select-grid">{cards}</div>
    </ModernPanel>
  }
}
