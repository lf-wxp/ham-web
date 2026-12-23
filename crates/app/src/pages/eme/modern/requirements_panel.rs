//! 05 设备要求面板：三行台账（项目 / 英文 / 要求 / 说明 / 摘录），`<720` 改上下排。
//!
//! 不再使用 `min-w-[560px]` 的三列表格，移动端 0 横滑；模式一项保留「JT65 已淘汰，
//! 两者是互不兼容的两种协议」这句边界。

use ham_web_core::eme::EME_REQUIREMENTS;
use leptos::prelude::*;

use super::requirement_row::EmeRequirementRow;
use super::requirements_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RequirementsPanel() -> impl IntoView {
  let rows = (0..EME_REQUIREMENTS.len())
    .map(|index| view! { <EmeRequirementRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-eme-reqs"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-reqs-title"
      aria_labelledby="md-eme-reqs-title"
      title=TextValue::i18n("knowledge.eme-reqs-title")
      meta=TextValue::from(Signal::derive(|| requirements_meta_text(EME_REQUIREMENTS.len())))
    >
      <div class="md-eme-req-head md-mono" aria-hidden="true">
        <span>"#"</span>
        <span>{move || t("knowledge.eme-req-col")}</span>
        <span>{move || t("knowledge.eme-req-tag-col")}</span>
      </div>
      <ol class="md-eme-req-list">{rows}</ol>
    </ModernPanel>
  }
}
