//! 02 计数对象索引面板：7 格对象 × 门槛横向对照。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；一奖一对象，不把不同单位的门槛
//! 画成同一把尺，也不加进度、筛选或收藏。

use ham_web_core::awards::award_count;
use leptos::prelude::*;

use super::index_cell::AwIndexCell;
use super::labels::{index_intro_text, index_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AwIndexPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-aw-index-title"
      aria_labelledby="md-aw-index-title"
      id="md-aw-index"
      class="md-aw-index-panel"
      title=TextValue::i18n("knowledge.aw-index-title")
      meta=TextValue::from(Signal::derive(index_meta_text))
    >
      <p class="md-aw-panel-intro">{move || index_intro_text()}</p>
      <div class="md-aw-index">
        {(0..award_count())
          .map(|index| view! { <AwIndexCell index=index /> })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.aw-index-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
