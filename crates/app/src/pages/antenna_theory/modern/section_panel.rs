//! 一个小节面板：面板头（`01 近场 / 远场边界 / NEAR–FAR` + `3 条 · 含实例`）+
//! 左仪器卡 + 右公式行列表。
//!
//! 面板正文贴边（`flush=true`），`.md-ath-body` 以 14 / 16px 内距与 `300px + 1fr` 分栏；
//! 窄屏单列：仪器在上、公式行在下。标题与口径随界面语言重算。

use ham_web_core::antenna_theory::{THEORY_SECTION_META, THEORY_SECTIONS};
use leptos::prelude::*;

use super::formula_row::AthFormulaRow;
use super::instrument::AthInstrument;
use super::labels::{section_meta_text, section_title_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AthSectionPanel(index: usize) -> impl IntoView {
  let Some(meta) = THEORY_SECTION_META.get(index) else {
    return ().into_any();
  };
  let Some((_, rows)) = THEORY_SECTIONS.get(index) else {
    return ().into_any();
  };
  let id = format!("md-ath-sec-{}", meta.key);
  let title_id = format!("{id}-title");
  let row_nodes = (0..rows.len())
    .map(|row| view! { <AthFormulaRow section=index row=row /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ath-sec"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=title_id.clone()
      aria_labelledby=title_id
      id=id
      title=TextValue::from(Signal::derive(move || section_title_text(index)))
      meta=TextValue::from(Signal::derive(move || section_meta_text(index)))
    >
      <div class="md-ath-body" data-tone=meta.tone>
        <AthInstrument index=index />
        <ol class="md-ath-rows">{row_nodes}</ol>
      </div>
    </ModernPanel>
  }
  .into_any()
}
