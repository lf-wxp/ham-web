//! 弱信号分隔行：把 JT65 / JS8Call 与键盘波特模式在结构上分开（不新增数据）。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn WeakDivider() -> impl IntoView {
  view! {
    <div class="md-rt-divider" role="presentation">
      <span class="md-rt-divider-label md-mono">
        {move || t("knowledge.rt-weak-label")}
      </span>
      <span class="md-rt-divider-text">
        {move || t("knowledge.rt-weak-divider")}
      </span>
    </div>
  }
}
