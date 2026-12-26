//! 02 实践要点面板：说明 + 四张操作卡（2 × 2，窄屏单列）。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；四张卡各配不写读数的
//! 小图与「对应要素」编号，不是可展开卡片。

use ham_web_core::antenna_farm::FARM_TIP_META;
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::tip_card::AfTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AfTipsPanel() -> impl IntoView {
  let cards = (0..FARM_TIP_META.len())
    .map(|index| view! { <AfTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-af-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-af-tips-title"
      aria_labelledby="md-af-tips-title"
      id="md-af-tips"
      title=TextValue::i18n("knowledge.af-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-af-panel-intro">{move || t("knowledge.af-tips-intro")}</p>
      <div class="md-af-tips">{cards}</div>
    </ModernPanel>
  }
}
