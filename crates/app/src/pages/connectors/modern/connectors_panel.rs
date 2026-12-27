//! 01 接头册面板：三组 9 行接头 + 0.3–18 GHz 对数上限条 + 脚注。

use ham_web_core::connectors::ConnectorGroup;
use leptos::prelude::*;

use super::conn_group::CnConnGroup;
use super::connectors_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CnConnectorsPanel() -> impl IntoView {
  let groups = ConnectorGroup::ALL
    .iter()
    .map(|&group| view! { <CnConnGroup group=group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cn-connectors"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-cn-connectors-title"
      aria_labelledby="md-cn-connectors-title"
      id="md-cn-connectors"
      title=TextValue::i18n("knowledge.cn-connectors-title")
      meta=TextValue::from(Signal::derive(connectors_meta_text))
    >
      <div class="md-cn-groups">{groups}</div>
      <ModernPanelFoot>{move || t("knowledge.cn-connectors-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
