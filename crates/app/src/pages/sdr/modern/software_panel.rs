//! 软件台面板：接收软件 4 条 + 数字模式 1 条分两组，中间一条竖分隔。

use ham_web_core::sdr::SdrSoftwareGroup;
use leptos::prelude::*;

use super::software_group::SoftwareGroup;
use super::software_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SoftwarePanel() -> impl IntoView {
  let groups = SdrSoftwareGroup::ALL
    .into_iter()
    .map(|group| view! { <SoftwareGroup group=group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sdr-software-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sdr-software-panel")
      meta=TextValue::from(Signal::derive(software_meta_text))
    >
      <div class="md-sdr-software">{groups}</div>
    </ModernPanel>
  }
}
