//! 06 用法 / HOW TO USE：5 条 `CALLSIGN_TIPS` 编号行（离线 / 在线 / 分享 / 追台 / 查表）。
//!
//! 页尾「相关主题」由路由外壳追加；本页未登记自测，不画页尾三格。

use ham_web_core::callsign::CALLSIGN_TIPS;
use leptos::prelude::*;

use super::labels::tip_count_text;
use super::tip_row::TipRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let rows = (0..CALLSIGN_TIPS.len())
    .map(|index| view! { <TipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cls-tips"
      title_tag=PanelTitleTag::H2
      title_id="cls-tips-title"
      aria_labelledby="cls-tips-title"
      id="cls-tips"
      title=TextValue::i18n("knowledge.cls-tips-title")
      meta=TextValue::from(Signal::derive(tip_count_text))
    >
      <ol class="md-cls-tip-list">{rows}</ol>
    </ModernPanel>
  }
}
