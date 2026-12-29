//! 01 接收指标：6 张行卡（编号 / 英文微标 / 指标名 / 含义 / 影响，动态范围与 IP3 各带关系图）。
//!
//! 六行按 `RECEIVER_METRICS` 源顺序排列，编号 / 英文微标 / 关系图键由 `TRX_METRIC_META`
//! 给出；面板说明与口径里的数量由源表长度派生。

use ham_web_core::transceiver::RECEIVER_METRICS;
use leptos::prelude::*;

use super::labels::{spec_intro_text, spec_meta_text};
use super::metric_row::TrxMetricRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TrxSpecPanel() -> impl IntoView {
  let rows = (0..RECEIVER_METRICS.len())
    .map(|index| view! { <TrxMetricRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-trx-spec-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-trx-spec-title"
      aria_labelledby="md-trx-spec-title"
      id="md-trx-spec"
      title=TextValue::i18n("knowledge.trx-spec-title")
      meta=TextValue::from(Signal::derive(spec_meta_text))
    >
      <p class="md-trx-intro-p">{move || spec_intro_text()}</p>
      <div class="md-trx-spec-list">{rows}</div>
    </ModernPanel>
  }
}
