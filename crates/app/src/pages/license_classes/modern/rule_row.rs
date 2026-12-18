//! 面板提示行：内凹说明带 + 信息图标 + 右侧等宽口径标签。
//!
//! 操作证阶梯与波段权限两块面板共用这一行（提示语由调用方传入，标签走界面词典）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn RuleRow(tag_key: &'static str, children: Children) -> impl IntoView {
  view! {
    <div class="md-lc-rule-row">
      <ModernIcon kind=MIcon::Info />
      <span>{children()}</span>
      <span class="md-lc-rule-tag md-mono">{move || t(tag_key)}</span>
    </div>
  }
}
