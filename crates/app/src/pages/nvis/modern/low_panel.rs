//! 03 低架天线面板：左架高卡（`1/10–1/4 λ` + 架高剖面）+ 右天线形态概念卡、
//! 偶极 / 倒 V / 环形三枚线形与边界注。
//!
//! 三种形态只是原文列举；本页不提供振子长度、馈电或匹配计算。

use ham_web_core::nvis::NVIS_FORMS;
use leptos::prelude::*;

use super::concept_card::NvisConceptCard;
use super::form_item::NvisFormItem;
use super::labels::low_meta_text;
use super::low_figure::NvisLowFigure;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NvisLowPanel() -> impl IntoView {
  let forms = (0..NVIS_FORMS.len())
    .map(|index| view! { <NvisFormItem index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-nvis-low-title"
      aria_labelledby="md-nvis-low-title"
      id="md-nvis-low"
      title=TextValue::i18n("knowledge.nvis-low-title")
      meta=TextValue::from(Signal::derive(low_meta_text))
    >
      <div class="md-nvis-low-body">
        <NvisLowFigure />
        <div class="md-nvis-low-main">
          <NvisConceptCard index=4 />
          <div class="md-nvis-forms">{forms}</div>
          <p class="md-nvis-low-note">{move || t("knowledge.nvis-forms-note")}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
