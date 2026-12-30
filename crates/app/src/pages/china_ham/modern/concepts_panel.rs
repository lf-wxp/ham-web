//! 01 核心概念：A 太空段（XW-2 / 线性转发器）+ B 地面段（公众对讲机 / 业余手台）两段。
//!
//! 四条顺序照 `CHINA_HAM_CONCEPTS` / `CHM_CONCEPT_META`；分段只是呈现分组
//! （前两条属卫星、后两条属地面），不改变原文顺序。两张源表按顺序 `zip` 配对，
//! 不在组件里用同一下标分别索引两个平行数组。

use ham_web_core::china_ham::{CHINA_HAM_CONCEPTS, CHM_CONCEPT_META, ChmConceptMeta};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::concept_card::ChmConceptCard;
use super::concept_segment::ChmConceptSegment;
use super::labels::concepts_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChmConceptsPanel() -> impl IntoView {
  let cards: Vec<(usize, &'static str, &'static str, ChmConceptMeta)> = CHINA_HAM_CONCEPTS
    .iter()
    .zip(CHM_CONCEPT_META.iter())
    .enumerate()
    .map(|(index, (&(term, text), &meta))| (index, term, text, meta))
    .collect();
  let space_count = cards
    .iter()
    .filter(|card| card.3.segment == "space")
    .count();
  let ground_count = cards
    .iter()
    .filter(|card| card.3.segment == "ground")
    .count();
  let space_cards = cards
    .iter()
    .filter(|card| card.3.segment == "space")
    .map(|&(index, term, text, meta)| {
      view! {
        <ChmConceptCard
          no=format_ordinal(index)
          term=term
          text=text
          tone=meta.tone
          glyph=meta.glyph
        />
      }
    })
    .collect_view();
  let ground_cards = cards
    .iter()
    .filter(|card| card.3.segment == "ground")
    .map(|&(index, term, text, meta)| {
      view! {
        <ChmConceptCard
          no=format_ordinal(index)
          term=term
          text=text
          tone=meta.tone
          glyph=meta.glyph
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-chm-concepts-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-chm-concepts-title"
      aria_labelledby="md-chm-concepts-title"
      id="md-chm-concepts"
      title=TextValue::i18n("knowledge.chm-concepts-title")
      meta=TextValue::from(Signal::derive(concepts_meta_text))
    >
      <div class="md-chm-segments">
        <ChmConceptSegment
          tone="blue"
          no="A"
          name_key="knowledge.chm-seg-space"
          en_key="knowledge.chm-seg-space-en"
          count=space_count
        >
          {space_cards}
        </ChmConceptSegment>
        <ChmConceptSegment
          tone="green"
          no="B"
          name_key="knowledge.chm-seg-ground"
          en_key="knowledge.chm-seg-ground-en"
          count=ground_count
        >
          {ground_cards}
        </ChmConceptSegment>
      </div>
    </ModernPanel>
  }
}
