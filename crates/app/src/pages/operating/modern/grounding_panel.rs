//! 05 接地与防雷：四条竖排检查线（接地 / 避雷器 / 雷电 / 电力线），左侧 2px 语气条。
//!
//! 四条顺序照 `GROUNDING_TIPS` / `OP_GROUND_META`；雷电条用红色竖条与红色短标强调
//! 它是停机条件，不改写原文，也不新增施工规范。

use ham_web_core::operating::GROUNDING_TIPS;
use leptos::prelude::*;

use super::ground_card::OpGroundCard;
use super::labels::gnd_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpGroundingPanel() -> impl IntoView {
  let cards = (0..GROUNDING_TIPS.len())
    .map(|index| view! { <OpGroundCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-op-gnd-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-op-gnd-title"
      aria_labelledby="md-op-gnd-title"
      id="md-op-gnd"
      title=TextValue::i18n("knowledge.op-gnd-title")
      meta=TextValue::from(Signal::derive(gnd_meta_text))
    >
      <p class="md-op-lead">{move || t("knowledge.op-gnd-intro")}</p>
      <ol class="md-op-gnd-list">{cards}</ol>
    </ModernPanel>
  }
}
