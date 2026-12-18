//! 页头：眉标 + 30px 标题 + 派生计数 + 副标题 + 范围说明 + 静态标签。
//!
//! 复用 `ModernPageHead`：计数进 `badge`、静态标签进 `actions`、范围说明进 `children`；
//! 视觉取值由 `36-rst.css` 的 `.md-rst-page .md-page-head*` 收紧到设计板。
//! 判读练习入口只留在吸顶索引右侧（与呼号前缀页一致，页头不再重复放入口）。

use leptos::prelude::*;

use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn RstHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-rst-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-rst-head-side">
        <div class="md-rst-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>
            {move || t("knowledge.qcode-tag-index")}
          </Badge>
        </div>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.rst-kicker")
      title=Signal::derive(move || t("shell.rst-report"))
      subtitle=Signal::derive(move || t("knowledge.readability-r-strength-s"))
      badge=badge
      actions=actions
    >
      <p class="md-rst-scope">{move || t("knowledge.rst-scope")}</p>
    </ModernPageHead>
  }
}
