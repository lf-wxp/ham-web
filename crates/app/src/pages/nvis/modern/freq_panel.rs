//! 02 频率窗口面板：左读数卡（`1.8–7.5 MHz` + 昼 / 夜波段窗）+ 右适用频率与典型波段
//! 两张概念卡。
//!
//! 读数与波段窗都只重排概念原文里的数字与波段名；概念卡逐字取自 `NVIS_CONCEPTS`。

use leptos::prelude::*;

use super::concept_card::NvisConceptCard;
use super::freq_figure::NvisFreqFigure;
use super::labels::freq_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NvisFreqPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-nvis-freq-title"
      aria_labelledby="md-nvis-freq-title"
      id="md-nvis-freq"
      title=TextValue::i18n("knowledge.nvis-freq-title")
      meta=TextValue::from(Signal::derive(freq_meta_text))
    >
      <div class="md-nvis-freq-body">
        <NvisFreqFigure />
        <div class="md-nvis-freq-main">
          <NvisConceptCard index=2 />
          <NvisConceptCard index=3 />
        </div>
      </div>
    </ModernPanel>
  }
}
