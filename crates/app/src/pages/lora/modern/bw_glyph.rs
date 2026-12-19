//! 带宽梯度条：窄 → 宽只表达速率与灵敏度的反向关系；两端读数从
//! `LORA_PARAMS` 的取值列派生，不标实测中间值。

use ham_web_core::lora_knowledge::bandwidth_ends;
use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn BwGlyph() -> impl IntoView {
  // 静态常量只解析一次，两个刻度各拿一份，避免每次重算都重新拆分 / 分配。
  let (low, high) = bandwidth_ends();
  view! {
    <div class="md-lor-bw" role="img" aria-label=move || t("knowledge.lor-bw-aria")>
      <div class="md-lor-bw-bar">
        <span class="md-lor-bw-fill"></span>
      </div>
      <div class="md-lor-bw-scale md-mono">
        <span>{move || tf("knowledge.lor-bw-scale-low", &[&low])}</span>
        <span>{move || tf("knowledge.lor-bw-scale-high", &[&high])}</span>
      </div>
      <div class="md-lor-bw-dir">
        <span>{move || t("knowledge.lor-bw-rate-up")}</span>
        <span>{move || t("knowledge.lor-bw-sens-down")}</span>
      </div>
      <div class="md-lor-bw-ends">
        <span>
          <b>{move || t("knowledge.lor-bw-narrow-label")}</b>
          {move || t("knowledge.lor-bw-narrow-text")}
        </span>
        <span>
          <b>{move || t("knowledge.lor-bw-wide-label")}</b>
          {move || t("knowledge.lor-bw-wide-text")}
        </span>
      </div>
    </div>
  }
}
