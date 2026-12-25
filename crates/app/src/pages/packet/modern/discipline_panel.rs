//! 操作纪律面板：4 条操作要点（硬件 / 接入 / 传播 / 频率）+ 脚注。
//!
//! 容器是 `ol`（`role="list"` 保留 WebKit 列表语义），每行序号 `aria-hidden`；
//! 第 4 条（频率）以金色强调，但含义同时由「频率」「勿占话音频率」文字承担。

use ham_web_core::packet::PACKET_TIPS;
use leptos::prelude::*;

use super::tip_row::TipRow;
use super::tips_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DisciplinePanel() -> impl IntoView {
  let rows = (0..PACKET_TIPS.len())
    .map(|index| view! { <TipRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pkt-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.pkt-tips-panel")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <ol class="md-pkt-tips" role="list">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.pkt-tips-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
