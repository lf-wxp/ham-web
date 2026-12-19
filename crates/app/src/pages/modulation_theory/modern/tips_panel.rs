//! 要点面板：4 行序号 + 派生标签 + 原文 + 派生说明脚注。
//!
//! 4 条正文逐字照录 `MOD_TIPS`（经知识库词典），顺序不变；标签（取舍 / 功率 /
//! 指数 / 判读）只是呈现分组，不是筛选项或按钮。

use ham_web_core::modulation_theory::MOD_TIPS;
use leptos::prelude::*;

use super::{TIP_TAG_KEYS, tips_foot_text};
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-mdt-tips-panel",
    list: "md-mdt-tips",
    row: "md-mdt-tip",
    number: "md-mdt-tip-no md-mono",
    tag: "md-mdt-tip-tag",
    text: "md-mdt-tip-text",
    foot: "md-mdt-panel-foot",
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=MOD_TIPS
      tag_keys=&TIP_TAG_KEYS
      foot=tips_foot_text
    />
  }
}
