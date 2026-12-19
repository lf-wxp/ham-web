//! 概念对读面板：8 条核心概念配成 4 组关系卡（2×2）。

use leptos::prelude::*;

use super::pair_card::PairCard;
use super::{CONCEPT_PAIRS, pairs_meta_text};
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
    </ModernPanel>
  }
}
