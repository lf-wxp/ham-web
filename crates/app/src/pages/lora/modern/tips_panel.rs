//! 要点面板：5 行序号 + 分组标签 + 正文。
//!
//! 5 条正文来自 `LORA_TIPS`（经知识库词典）；标签（用途 / 边界 /
//! 网络角色 / 并存 / 时效）只是分组，不是筛选项或按钮。

use ham_web_core::lora_knowledge::LORA_TIPS;
use leptos::prelude::*;

use super::TIP_TAG_KEYS;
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
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=LORA_TIPS
      tag_keys=&TIP_TAG_KEYS
    />
  }
}
