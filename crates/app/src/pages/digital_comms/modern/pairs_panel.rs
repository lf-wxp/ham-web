//! 概念对读面板：8 条核心概念配成 4 组关系卡（2×2）。
//!
//! 术语与说明逐字照录 `DIGITAL_CONCEPTS`；配对、连接语、角色标签与左轨色是
//! 呈现派生，不替代原文，也不新增原文没有的结论。

use leptos::prelude::*;

use super::pair_card::PairCard;
use super::panel_foot::PanelFoot;
use super::{CONCEPT_PAIRS, pairs_foot_text, pairs_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PairsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(pairs_meta_text));
  let cards = (0..CONCEPT_PAIRS.len())
    .map(|index| view! { <PairCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-pairs-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dcm-pairs-panel")
      meta=meta
    >
      <div class="md-dcm-pairs">{cards}</div>
      <PanelFoot>{move || pairs_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
