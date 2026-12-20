//! 要点面板：5 行序号 + 派生标签 + 正文。
//!
//! 5 条正文来自 `DSP_TIPS`（经知识库词典）；标签（混叠 / 量化位数 / 加窗 /
//! 数字滤波 / 抽取）只是分组，不是筛选项或按钮。

use ham_web_core::dsp_basics::DSP_TIPS;
use leptos::prelude::*;

use super::TIP_TAG_KEYS;
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};

#[component]
pub(super) fn TipsPanel() -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: "md-dsp-tips-panel",
    list: "md-dsp-tips",
    row: "md-dsp-tip",
    number: "md-dsp-tip-no md-mono",
    tag: "md-dsp-tip-tag",
    text: "md-dsp-tip-text",
  };
  view! {
    <ModernTipsPanel classes=classes tips=DSP_TIPS tag_keys=&TIP_TAG_KEYS />
  }
}
