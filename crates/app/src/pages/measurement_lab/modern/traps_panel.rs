//! 03 陷阱手册：说明 + 列头（`No. / 读数症状 / 为什么会这样`）+ 5 行台账。
//!
//! 面板 meta 只留可读计数（`5 条`），不带「原文照录」；行内分类词只摘原文领域词，颜色
//! 只分区不表示严重程度；`**匹配**` 由行组件渲染成粗体。

use ham_web_core::meters::SWR_PITFALLS;
use leptos::prelude::*;

use super::labels::{trap_meta_text, traps_aria_text};
use super::trap_row::MlabTrapRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MlabTrapsPanel() -> impl IntoView {
  let rows = (0..SWR_PITFALLS.len())
    .map(|index| view! { <MlabTrapRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mlab-guide-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mlab-guide-title"
      aria_labelledby="md-mlab-guide-title"
      id="md-mlab-guide"
      title=TextValue::i18n("knowledge.mlab-guide-title")
      meta=TextValue::from(Signal::derive(trap_meta_text))
    >
      <p class="md-mlab-panel-intro">{move || t("knowledge.mlab-guide-intro")}</p>
      <div class="md-mlab-guide-head" aria-hidden="true">
        <span class="md-mono">{move || t("knowledge.mlab-guide-no")}</span>
        <span>{move || t("knowledge.mlab-guide-symptom")}</span>
        <span>{move || t("knowledge.mlab-guide-why")}</span>
      </div>
      <ol class="md-mlab-traps" aria-label=traps_aria_text>
        {rows}
      </ol>
    </ModernPanel>
  }
}
