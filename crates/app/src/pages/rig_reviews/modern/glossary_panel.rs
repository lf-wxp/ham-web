//! 02 指标名词表：三条名词卡，保留 `glossary-0..2` 锚点。
//!
//! 面板走 `ModernPanel` 默认正文内距 14px；只解释指标含义与家里怎么量，不新增量程、
//! 门槛或推荐阈值。

use ham_web_core::rig_reviews::REVIEW_GLOSSARY;
use leptos::prelude::*;

use super::gloss_card::RvwGlossCard;
use super::labels::{gloss_intro_text, gloss_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RvwGlossaryPanel() -> impl IntoView {
  let cards = (0..REVIEW_GLOSSARY.len())
    .map(|index| view! { <RvwGlossCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rvw-gloss"
      title_tag=PanelTitleTag::H2
      title_id="md-rvw-gloss-title"
      aria_labelledby="md-rvw-gloss-title"
      id="md-rvw-gloss"
      title=TextValue::i18n("knowledge.rvw-gloss-title")
      meta=TextValue::from(Signal::derive(gloss_meta_text))
    >
      <p class="md-rvw-intro-p">{move || gloss_intro_text()}</p>
      <div class="md-rvw-gloss-grid">{cards}</div>
    </ModernPanel>
  }
}
