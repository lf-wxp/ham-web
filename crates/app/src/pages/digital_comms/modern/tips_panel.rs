//! 要点面板：5 行序号 + 派生标签 + 原文 + 派生说明脚注。
//!
//! 5 条正文逐字照录 `DIGITAL_TIPS`（经知识库词典），顺序不变；标签（极限 /
//! 比较口径 / 冗余 / 同步 / 单位）只是呈现分组，不是筛选项或按钮。

use ham_web_core::digital_comms::DIGITAL_TIPS;
use leptos::prelude::*;

use super::{TIP_TAG_KEYS, tips_foot_text};
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-dcm-tips-panel",
    list: "md-dcm-tips",
    row: "md-dcm-tip",
    number: "md-dcm-tip-no md-mono",
    tag: "md-dcm-tip-tag",
    text: "md-dcm-tip-text",
    foot: "md-dcm-panel-foot",
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=DIGITAL_TIPS
      tag_keys=&TIP_TAG_KEYS
      foot=tips_foot_text
    />
  }
}
