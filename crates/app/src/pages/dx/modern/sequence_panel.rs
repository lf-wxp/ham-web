//! 02 追台四拍面板：左侧呼叫堆 + 右侧四条「原文 + 要做 + 禁止 / 条件」。
//!
//! 面板走 `ModernPanel` 默认正文内距（不写 `flush`）；`≥1024` 左右分栏（呼叫堆 288px），
//! 平板与窄屏上下排。四条顺序照 `DX_TIPS`，原文经 `kt_tracked`。

use ham_web_core::dx::DX_TIPS;
use leptos::prelude::*;

use super::caller_stack::DxCallerStack;
use super::labels::sequence_meta_text;
use super::step_row::DxStepRow;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn DxSequencePanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-dx-sequence-title"
      aria_labelledby="md-dx-sequence-title"
      id="md-dx-sequence"
      title=TextValue::i18n("knowledge.dx-sequence-title")
      meta=TextValue::from(Signal::derive(sequence_meta_text))
    >
      <div class="md-dx-seq-body">
        <DxCallerStack />
        <ol class="md-dx-steps">
          {(0..DX_TIPS.len())
            .map(|index| view! { <DxStepRow index=index /> })
            .collect_view()}
        </ol>
      </div>
    </ModernPanel>
  }
}
