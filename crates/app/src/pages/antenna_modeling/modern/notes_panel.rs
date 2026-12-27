//! 04 要点与工具面板：左列 2 × 2 四张 T 卡（T1–T4，窄屏单列）+ 右列 5 个关联计算器链接台账
//! （显示真实 `/tools#…` 路径）+ 链接说明。
//!
//! 要点原文逐字取自 `MODELING_TIPS`；链接目标与 `/tools` 的锚点一一对应，本页不复制计算器内容。
//! 链接的无障碍名取自可见内容（编号 + 标签 + 路径），箭头 `aria-hidden`。

use ham_web_core::antenna_modeling::{MODELING_TIP_META, MODELING_TOOLS};
use leptos::prelude::*;

use super::labels::{notes_meta_text, tools_note_text};
use super::tip_card::AmtTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AmtNotesPanel() -> impl IntoView {
  let tips = (0..MODELING_TIP_META.len())
    .map(|index| view! { <AmtTipCard index=index /> })
    .collect_view();
  let tools = MODELING_TOOLS
    .iter()
    .enumerate()
    .map(|(index, tool)| {
      let no = format!("{:02}", index + 1);
      let label_key = tool.label_key;
      let path = tool.path;
      view! {
        <li>
          <a class="md-amt-tool" href=path>
            <span class="md-amt-tool-no md-mono">{no}</span>
            <span class="md-amt-tool-label">{move || t(label_key)}</span>
            <span class="md-amt-tool-path md-mono">{path}</span>
            <span class="md-amt-tool-arrow" aria-hidden="true">"→"</span>
          </a>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-amt-notes-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-amt-notes-title"
      aria_labelledby="md-amt-notes-title"
      id="md-amt-notes"
      title=TextValue::i18n("knowledge.amt-notes-title")
      meta=TextValue::from(Signal::derive(notes_meta_text))
    >
      <div class="md-amt-notes-grid">
        <div class="md-amt-tips-col">
          <ul class="md-amt-tips" aria-label=move || t("knowledge.amt-tips-aria")>
            {tips}
          </ul>
        </div>
        <div class="md-amt-tools-col">
          <ul class="md-amt-tools" aria-label=move || t("knowledge.amt-tools-aria")>
            {tools}
          </ul>
          <p class="md-amt-tools-note">{move || tools_note_text()}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
