//! 开台清单面板：4 行「序号 + 派生标签 + 原文」+ 脚注。
//!
//! 4 条要点逐字照录 `ham_web_core::atv::ATV_TIPS`（经知识库词典），顺序不变；
//! 合规 / 设备 / 信号 / 接收只是呈现分组，不是可点筛选；清单不是待办，
//! 没有勾选框，也不保存状态。

use ham_web_core::atv::ATV_TIPS;
use leptos::prelude::*;

use super::{TIP_TAG_KEYS, check_meta_text, ordinal};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChecklistPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(check_meta_text));

  view! {
    <ModernPanel
      class="md-atv-checklist-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.atv-check-panel")
      meta=meta
    >
      <div class="md-atv-checklist">
        {ATV_TIPS
          .iter()
          .enumerate()
          .map(|(index, tip)| {
            let tag_key = TIP_TAG_KEYS[index];
            view! {
              <div class="md-atv-check">
                <span class="md-atv-check-no md-mono" aria-hidden="true">
                  {ordinal(index)}
                </span>
                <span class="md-atv-check-tag">{move || t(tag_key)}</span>
                <p class="md-atv-check-text">{move || kt_tracked(tip)}</p>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot>
        {move || {
          let tags = TIP_TAG_KEYS.map(t);
          tf("knowledge.atv-check-foot", &tags.each_ref().map(String::as_str))
        }}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
