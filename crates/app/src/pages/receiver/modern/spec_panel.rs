//! 01 指标牌：A 核心三项与 B 失真与假响应两组共 6 张牌。
//!
//! 分组与组内顺序由 `RCV_GROUPS` / `RCV_METRIC_META` 给出，组内保持 `RECEIVER_METRICS`
//! 源顺序；面板说明与口径里的数量由源表与分组派生。

use ham_web_core::receiver::RCV_GROUPS;
use leptos::prelude::*;

use super::group::RcvGroup;
use super::labels::{spec_intro_text, spec_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RcvSpecPanel() -> impl IntoView {
  let groups = RCV_GROUPS
    .iter()
    .map(|group| view! { <RcvGroup group=*group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rcv-spec-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-rcv-spec-title"
      aria_labelledby="md-rcv-spec-title"
      id="md-rcv-spec"
      title=TextValue::i18n("knowledge.rcv-spec-title")
      meta=TextValue::from(Signal::derive(spec_meta_text))
    >
      <p class="md-rcv-intro-p">{move || spec_intro_text()}</p>
      <div
        class="md-rcv-legend"
        role="list"
        aria-label=move || t("knowledge.rcv-legend-aria")
      >
        <span role="listitem" data-kind="fig">
          <i aria-hidden="true"></i>
          {move || t("knowledge.rcv-legend-fig")}
        </span>
        <span role="listitem" data-kind="text">
          <i aria-hidden="true"></i>
          {move || t("knowledge.rcv-legend-text")}
        </span>
        <span role="listitem" data-kind="group">
          <i aria-hidden="true"></i>
          {move || t("knowledge.rcv-legend-group")}
        </span>
      </div>
      <div class="md-rcv-groups">{groups}</div>
    </ModernPanel>
  }
}
