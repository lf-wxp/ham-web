//! 用法台面板：4 张用法卡（位置追踪 / 气象站 / 短消息 / 应急定位）+ 脚注。

use ham_web_core::aprs::APRS_USES;
use leptos::prelude::*;

use super::use_card::UseCard;
use super::uses_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn UsesPanel() -> impl IntoView {
  let cards = (0..APRS_USES.len())
    .map(|index| view! { <UseCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-apr-uses-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.apr-uses-panel")
      meta=TextValue::from(Signal::derive(uses_meta_text))
    >
      <div class="md-apr-uses">{cards}</div>
      <ModernPanelFoot class="md-apr-panel-foot">
        {move || t("knowledge.apr-uses-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
