//! 03 软件与流程面板：说明 + 左软件台账 / 右四步链路（`7fr + 5fr`，窄屏单列）+
//! 链路底部的迭代提示。
//!
//! 左边回答「用哪个」，右边回答「怎么走」；软件表不排序、不筛选，四步不是一次性清单。

use leptos::prelude::*;

use super::flow_list::AmtFlowList;
use super::labels::software_meta_text;
use super::software_ledger::AmtSoftwareLedger;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AmtSoftwarePanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-amt-sw-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amt-sw-title"
      aria_labelledby="md-amt-sw-title"
      id="md-amt-sw"
      title=TextValue::i18n("knowledge.amt-sw-title")
      meta=TextValue::from(Signal::derive(software_meta_text))
    >
      <p class="md-amt-panel-intro">{move || t("knowledge.amt-sw-intro")}</p>
      <div class="md-amt-sw-grid">
        <div class="md-amt-sw-col">
          <AmtSoftwareLedger />
        </div>
        <div class="md-amt-flow-col">
          <AmtFlowList />
          <p class="md-amt-flow-note">
            <span class="md-mono" aria-hidden="true">"↺"</span>
            {move || t("knowledge.amt-flow-loop")}
          </p>
        </div>
      </div>
    </ModernPanel>
  }
}
