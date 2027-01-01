//! 02 必备信息面板：4 行图例（编号与 01 卡面四区一一对应），行高平分并与左栏卡面底边对齐。
//!
//! 面板走 `ModernPanel` 的 `flush` 正文；脚注只留读者需要的交互提示（悬停行时卡面对应区描边），
//! 窄屏（`<720`）隐藏。

use ham_web_core::qsl_card::QSL_REQUIRED;
use leptos::prelude::*;

use super::REQUIRED_ID;
use super::labels::required_item_count_text;
use super::req_row::QslcReqRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QslcRequiredPanel() -> impl IntoView {
  let rows = (0..QSL_REQUIRED.len())
    .map(|index| view! { <QslcReqRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qslc-required"
      id=REQUIRED_ID
      tabindex="-1"
      title_tag=PanelTitleTag::H2
      title_id="md-qslc-required-title"
      aria_labelledby="md-qslc-required-title"
      flush=true
      title=TextValue::i18n("knowledge.qslc-required-title")
      meta=TextValue::from(Signal::derive(required_item_count_text))
    >
      <div class="md-qslc-req-list">{rows}</div>
      <ModernPanelFoot>{move || t("knowledge.qslc-required-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
