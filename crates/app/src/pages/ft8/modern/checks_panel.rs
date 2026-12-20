//! 开台四检面板：4 条操作要点按操作域（模式 / 电平 / 序列 / 日志）与关键词扫读。

use ham_web_core::ft8::FT8_TIPS;
use leptos::prelude::*;

use super::check_row::CheckRow;
use super::checks_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChecksPanel() -> impl IntoView {
  let rows = (0..FT8_TIPS.len())
    .map(|index| view! { <CheckRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ft8-checks"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.ft8-checks-panel")
      meta=TextValue::from(Signal::derive(checks_meta_text))
    >
      <div class="md-ft8-check-list">{rows}</div>
      <PanelFoot>{move || t("knowledge.ft8-checks-foot")}</PanelFoot>
    </ModernPanel>
  }
}
