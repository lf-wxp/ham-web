//! 放大多少（Q1 / C2）：输入 / 输出两条比例条。
//!
//! 只表达「输出 ÷ 输入（dB）」的相对长度（输入 34% / 输出 92%），不标刻度与增益值；
//! 整块 `aria-hidden`，读屏读旁边的说明文字。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn AmpGainFig() -> impl IntoView {
  view! {
    <div class="md-amp-gain" aria-hidden="true">
      <div class="md-amp-gain-row">
        <span>{move || t("knowledge.mdt-role-input")}</span>
        <i data-level="in"><b></b></i>
      </div>
      <div class="md-amp-gain-row">
        <span>{move || t("knowledge.mdt-role-output")}</span>
        <i data-level="out"><b></b></i>
      </div>
    </div>
  }
}
