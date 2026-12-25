//! 共用底座面板：Codec2 声码器与 ARQ 两张概念卡 + 派生关系脚注。
//!
//! 底座列表与供给关系由 `ham_web_core::modern_digital_modes::foundations()` 从
//! 概念原文派生；卡片配色、标签与类型只是呈现映射（`FOUNDATION_META`）。

use ham_web_core::modern_digital_modes::foundations;
use leptos::prelude::*;

use super::foundation_card::FoundationCard;
use super::{FOUNDATION_META, found_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FoundationsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(found_meta_text));

  view! {
    <ModernPanel
      class="md-mdm-found-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-found-panel")
      meta=meta
    >
      <div class="md-mdm-found-grid">
        {foundations()
          .into_iter()
          .zip(FOUNDATION_META.iter())
          .map(|(foundation, card_meta)| {
            view! { <FoundationCard foundation=foundation meta=card_meta /> }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.mdm-found-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
