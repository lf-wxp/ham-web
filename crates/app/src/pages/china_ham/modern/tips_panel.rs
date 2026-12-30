//! 04 要点：4 行「序号 / 标签 / 原文」，复用共享 `ModernTipsPanel`。
//!
//! 四条顺序照 `CHINA_HAM_TIPS`；标签（时效 / 越界 / 不可互替 / 干扰）是扫读分组，
//! 中文原词在 `CHM_TIP_META`、三语词条键在 `TIP_TAG_KEYS`，单测钉住两者逐字一致；
//! 正文经共享行组件走 `kt_tracked` 知识库词典。面板口径只留可读计数（`4 条`）。

use ham_web_core::china_ham::CHINA_HAM_TIPS;
use leptos::prelude::*;

use super::labels::TIP_TAG_KEYS;
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};
use crate::ui::TextValue;

const TIP_CLASSES: TipsPanelClasses = TipsPanelClasses {
  panel: "md-chm-tips-panel",
  list: "md-chm-tips",
  row: "md-chm-tip",
  number: "md-chm-tip-no md-mono",
  tag: "md-chm-tip-tag",
  text: "md-chm-tip-text",
};

#[component]
pub(super) fn ChmTipsPanel() -> impl IntoView {
  view! {
    <ModernTipsPanel
      classes=TIP_CLASSES
      tips=CHINA_HAM_TIPS
      tag_keys=&TIP_TAG_KEYS
      title=TextValue::i18n("knowledge.chm-tips-title")
    />
  }
}
