//! 04 三条流程面板：A / B / C 三条泳道（并排三列 / 纵排）+ 交接条 + 脚注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），口径由三条步骤表长度派生；每条泳道是
//! `Lane`，底部金边 `Handoff` 把 B 的最后一步与 C 的第一步连起来。

use ham_web_core::coordination::COORDINATION_LANES;
use leptos::prelude::*;

use super::flows_meta_text;
use super::handoff::Handoff;
use super::lane::Lane;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

/// 三条流程面板标题 id（`aria-labelledby` 指向它）。
pub(super) const FLOWS_TITLE_ID: &str = "md-co-flows-title";

/// 面板滚动锚点与测试定位 id。
pub(super) const FLOWS_ID: &str = "md-co-flows";

#[component]
pub(super) fn FlowsPanel() -> impl IntoView {
  let lanes = (0..COORDINATION_LANES.len())
    .map(|index| view! { <Lane index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-co-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=FLOWS_TITLE_ID
      id=FLOWS_ID
      aria_labelledby=FLOWS_TITLE_ID
      title=Signal::derive(|| format!("04 {}", t("knowledge.co-flows-panel")))
      meta=TextValue::from(Signal::derive(flows_meta_text))
    >
      <div class="md-co-lanes">{lanes}</div>
      <Handoff />
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.co-flows-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
