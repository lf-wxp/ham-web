//! 01 规划要素面板：说明 + 三个分组（场地与清单 / 落位与隔离 / 布线与切换）。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；每组是一个独立圆角块，
//! 组内两条用 1px 竖线分隔，分组只影响排列、不改写原文。

use ham_web_core::antenna_farm::FARM_GROUPS;
use leptos::prelude::*;

use super::group_block::AfGroupBlock;
use super::labels::{ledger_intro_text, ledger_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AfLedgerPanel() -> impl IntoView {
  let groups = (0..FARM_GROUPS.len())
    .map(|index| view! { <AfGroupBlock index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-af-ledger"
      title_tag=PanelTitleTag::H2
      title_id="md-af-ledger-title"
      aria_labelledby="md-af-ledger-title"
      id="md-af-ledger"
      title=TextValue::i18n("knowledge.af-ledger-title")
      meta=TextValue::from(Signal::derive(ledger_meta_text))
    >
      <p class="md-af-panel-intro">{move || ledger_intro_text()}</p>
      <div class="md-af-groups">{groups}</div>
    </ModernPanel>
  }
}
