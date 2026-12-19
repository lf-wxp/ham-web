//! 要点面板：5 行序号 + 派生标签 + 原文 + 派生说明脚注。
//!
//! 5 条正文逐字照录 `LORA_TIPS`（经知识库词典），顺序不变；标签（用途 / 边界 /
//! 网络角色 / 并存 / 时效）只是呈现分组，不是筛选项或按钮。

use ham_web_core::lora_knowledge::LORA_TIPS;
use leptos::prelude::*;

use super::panel_foot::PANEL_FOOT_CLASS;
use super::{TIP_TAG_KEYS, tips_foot_text};
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-lor-tips-panel",
    list: "md-lor-tips",
    row: "md-lor-tip",
    number: "md-lor-tip-no md-mono",
    tag: "md-lor-tip-tag",
    text: "md-lor-tip-text",
    foot: PANEL_FOOT_CLASS,
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=LORA_TIPS
      tag_keys=&TIP_TAG_KEYS
      foot=tips_foot_text
    />
  }
}
