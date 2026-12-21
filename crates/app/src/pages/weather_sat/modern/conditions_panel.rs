//! 接收条件面板：4 行（设备 / 软件 / 时机 / 场地）+ 操作域口径 + 读图提示。

use ham_web_core::weather_sat::WEATHER_TIPS;
use leptos::prelude::*;

use super::condition_row::ConditionRow;
use super::conditions_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ConditionsPanel() -> impl IntoView {
  let rows = (0..WEATHER_TIPS.len())
    .map(|index| view! { <ConditionRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ws-conds"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ws-conditions-panel")
      meta=TextValue::from(Signal::derive(conditions_meta_text))
    >
      <div class="md-ws-cond-list">{rows}</div>
      <PanelFoot>{move || t("knowledge.ws-conditions-foot")}</PanelFoot>
    </ModernPanel>
  }
}
