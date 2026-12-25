//! 01 题库频率窗口：7 条窗口行 + 面板脚注（15m 信标保护带读法）。

use ham_web_core::bandplan::MODE_WINDOWS;
use leptos::prelude::*;

use super::super::windows_intro_text;
use super::window_row::WindowRow;
use super::windows_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WindowsPanel() -> impl IntoView {
  let rows = (0..MODE_WINDOWS.len())
    .map(|index| view! { <WindowRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bp-windows"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bp-windows-title"
      aria_labelledby="md-bp-windows-title"
      id="md-bp-windows"
      title=TextValue::i18n("knowledge.bp-windows-title")
      meta=TextValue::from(Signal::derive(windows_meta_text))
    >
      <p class="md-bp-intro">{windows_intro_text}</p>
      <div class="md-bp-window-list">{rows}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.bp-windows-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
