//! 信标保护带（GUARD）：金边横条 + `±500 Hz` 读数 + 保护带标签 + 原文整句。
//!
//! 脚注原文由带 `note` 的分组传入（经知识库词典），键名是 `FREQ_GUARD_KEY`；
//! 它是「不要在 IARU 信标频率 ±500Hz 内发射」这条规则的唯一可见来源。

use ham_web_core::frequencies::FREQ_GUARD_KEY;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn Guard(note: &'static str) -> impl IntoView {
  view! {
    <div class="md-fr-guard">
      <div class="md-fr-guard-key">
        <span class="md-mono">{FREQ_GUARD_KEY}</span>
        <span class="md-fr-guard-label">{move || t("knowledge.frq-guard-label")}</span>
      </div>
      <p>{translated(note)}</p>
    </div>
  }
}
