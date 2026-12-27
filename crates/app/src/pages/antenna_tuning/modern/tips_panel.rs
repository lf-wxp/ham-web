//! 02 调试要点面板：说明 + 四张测量条件卡（2 × 2，窄屏单列）。
//!
//! 标题与口径走 `ModernPanel` 默认正文内距（四向 14px）；四条都是阅读条件，
//! 不是待办清单：卡内没有勾选框、进度或操作按钮。

use ham_web_core::antenna_tuning::TUNING_TIP_META;
use leptos::prelude::*;

use super::labels::{tips_aria_text, tips_intro_text, tips_meta_text};
use super::tip_card::AtTipCard;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtTipsPanel() -> impl IntoView {
  let cards = (0..TUNING_TIP_META.len())
    .map(|index| view! { <AtTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-at-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-at-tips-title"
      aria_labelledby="md-at-tips-title"
      id="md-at-tips"
      title=TextValue::i18n("knowledge.at-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-at-panel-intro">{move || tips_intro_text()}</p>
      <ul class="md-at-tips" aria-label=tips_aria_text>
        {cards}
      </ul>
    </ModernPanel>
  }
}
