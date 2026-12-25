//! 按用途选模式面板：7 张带派生模式 chips 的索引卡 + 派生说明脚注。
//!
//! 7 组用途与说明逐字照录 `ham_web_core::modes::DIGITAL_USAGE`，整句不拆不改；
//! chips 由说明「——」之前的模式缩写派生，只做索引、不可点击。

use ham_web_core::modes::DIGITAL_USAGE;
use leptos::prelude::*;

use super::usage_card::UsageCard;
use super::{uses_foot_text, uses_meta_text};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn UsagePanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(uses_meta_text));

  view! {
    <ModernPanel
      class="md-dm-uses-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dm-uses-panel")
      meta=meta
    >
      <div class="md-dm-uses">
        {DIGITAL_USAGE
          .iter()
          .enumerate()
          .map(|(index, &(name, text))| {
            view! { <UsageCard index=index name=name text=text /> }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || uses_foot_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
