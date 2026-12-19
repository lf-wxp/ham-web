//! 要点面板：5 行序号 + 派生标签 + 原文 + 派生说明脚注。
//!
//! 5 条正文逐字照录 `DIGITAL_TIPS`（经知识库词典），顺序不变；标签（极限 /
//! 比较口径 / 冗余 / 同步 / 单位）只是呈现分组，不是筛选项或按钮。

use ham_web_core::digital_comms::DIGITAL_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::{TIP_TAG_KEYS, tips_foot_text, tips_notes_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(tips_notes_meta_text));
  let rows = DIGITAL_TIPS
    .iter()
    .enumerate()
    .map(|(index, tip)| {
      let tag_key = TIP_TAG_KEYS[index];
      view! {
        <article class="md-dcm-tip" data-tip=(index + 1).to_string()>
          <span class="md-dcm-tip-no md-mono" aria-hidden="true">
            {format_ordinal(index)}
          </span>
          <span class="md-dcm-tip-tag">{move || t(tag_key)}</span>
          <p class="md-dcm-tip-text">{move || kt_tracked(tip)}</p>
        </article>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dcm-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-rules-panel")
      meta=meta
    >
      <div class="md-dcm-tips">{rows}</div>
      <PanelFoot>{move || tips_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
