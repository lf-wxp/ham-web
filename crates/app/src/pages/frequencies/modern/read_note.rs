//! 数字模式读法（READ）：一条记忆辅助，摘录数字模式层频点的真实尾号与波段。
//!
//! 只帮助记忆，不新增频点、不改变组内顺序；它摘录的事实由 `crates/core` 单测
//! `digital_read_claims_hold` 锁住。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn ReadNote() -> impl IntoView {
  view! {
    <div class="md-fr-read">
      <span class="md-fr-read-label md-mono">{move || t("knowledge.frq-read-label")}</span>
      <p>{move || t("knowledge.frq-read")}</p>
    </div>
  }
}
