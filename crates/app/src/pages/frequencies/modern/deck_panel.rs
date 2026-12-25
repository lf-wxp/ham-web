//! 02–06 频道台面板：五层连续频道（01 应急频带之外的 5 组 24 条）+ 面板脚注。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），口径由 `deck_meta_text` 从常量派生；
//! 每层是一个 `Tier`，信标层挂保护带、数字模式层挂读法。

use ham_web_core::frequencies::FREQ_GROUPS;
use leptos::prelude::*;

use super::tier::Tier;
use super::{DECK_START_INDEX, deck_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DeckPanel() -> impl IntoView {
  let tiers = (DECK_START_INDEX..FREQ_GROUPS.len())
    .map(|index| view! { <Tier index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-fr-deck"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.frq-deck-title")
      meta=TextValue::from(Signal::derive(deck_meta_text))
    >
      {tiers}
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.frq-deck-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
