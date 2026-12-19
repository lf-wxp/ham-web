//! 要点面板：4 行序号 + 派生标签 + 原文 + 派生说明脚注。
//!
//! 4 条正文逐字照录 `MOD_TIPS`（经知识库词典），顺序不变；标签（取舍 / 功率 /
//! 指数 / 判读）只是呈现分组，不是筛选项或按钮。

use ham_web_core::modulation_theory::MOD_TIPS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::{TIP_TAG_KEYS, tips_foot_text, tips_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(tips_meta_text));
  let rows = MOD_TIPS
    .iter()
    .enumerate()
    .map(|(index, tip)| {
      let tag_key = TIP_TAG_KEYS[index];
      view! {
        <article class="md-mdt-tip" data-tip=(index + 1).to_string()>
          <span class="md-mdt-tip-no md-mono" aria-hidden="true">
            {format_ordinal(index)}
          </span>
          <span class="md-mdt-tip-tag">{move || t(tag_key)}</span>
          <p class="md-mdt-tip-text">{move || kt_tracked(tip)}</p>
        </article>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mdt-tips-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdm-rules-panel")
      meta=meta
    >
      <div class="md-mdt-tips">{rows}</div>
      <PanelFoot>{move || tips_foot_text()}</PanelFoot>
    </ModernPanel>
  }
}
