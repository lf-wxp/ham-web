//! 要点面板：4 行序号 + 分组标签 + 正文。
//!
//! 4 条正文来自 `MOD_TIPS`（经知识库词典）；标签（取舍 / 功率 /
//! 指数 / 判读）只是分组，不是筛选项或按钮。

use ham_web_core::modulation_theory::MOD_TIPS;
use leptos::prelude::*;

use super::TIP_TAG_KEYS;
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
  };
  view! {
    <ModernTipsPanel
      classes=classes
      tips=MOD_TIPS
      tag_keys=&TIP_TAG_KEYS
    />
  }
}
