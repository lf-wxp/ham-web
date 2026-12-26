//! 开台清单面板：4 行「序号 + 派生标签 + 原文」+ 脚注。
//!
//! 4 条要点逐字照录 `ham_web_core::atv::ATV_TIPS`（经知识库词典），顺序不变；
//! 合规 / 设备 / 信号 / 接收只是呈现分组，不是可点筛选；清单不是待办，
//! 没有勾选框，也不保存状态。

use ham_web_core::atv::ATV_TIPS;
use leptos::prelude::*;

use super::{TIP_TAG_KEYS, check_meta_text};
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanelFoot, ModernTipsPanel, TipsPanelClasses};
use crate::ui::TextValue;

#[component]
pub(super) fn ChecklistPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-atv-checklist-panel",
    list: "md-atv-checklist",
    row: "md-atv-check",
    number: "md-atv-check-no md-mono",
    tag: "md-atv-check-tag",
    text: "md-atv-check-text",
  };

  view! {
    <ModernTipsPanel
      classes=classes
      tips=ATV_TIPS
      tag_keys=&TIP_TAG_KEYS
      title=TextValue::i18n("knowledge.atv-check-panel")
      meta=Signal::derive(check_meta_text)
    >
      <ModernPanelFoot>
        {move || {
          let tags = TIP_TAG_KEYS.map(t);
          tf("knowledge.atv-check-foot", &tags.each_ref().map(String::as_str))
        }}
      </ModernPanelFoot>
    </ModernTipsPanel>
  }
}
