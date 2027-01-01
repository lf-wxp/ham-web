//! FEC 示意图：数据 / 冗余 / 出错 / 纠错四块 + 直行回环 + 两个词标签 + 脚注。
//!
//! `role="img"` + 完整读屏名；金 / 红 / 绿块都带文字标签，颜色不单独承载语义；
//! 图只表示纠错方向，不是协议帧，也不是实测。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn WinlinkFecDiagram() -> impl IntoView {
  view! {
    <div
      class="md-wlk-diagram"
      data-kind="fec"
      role="img"
      aria-label=Signal::derive(move || t("knowledge.wlk-fec-aria"))
    >
      <div class="md-wlk-blocks">
        <span class="md-wlk-blk">"DATA"</span>
        <span class="md-wlk-blk" data-dup="1">{move || t("knowledge.dcm-tip-tag-redundancy")}</span>
        <span class="md-wlk-blk" data-err="1">"ERR"</span>
        <span class="md-wlk-blk" data-fix="1">{move || t("knowledge.dcm-family-correct")}</span>
      </div>
      <div class="md-wlk-loop" data-fix="1">
        <i aria-hidden="true"></i>
        <span>{move || t("knowledge.wlk-fec-loop")}</span>
      </div>
      <div class="md-wlk-tagsrow">
        <span class="md-wlk-mini">{move || t("knowledge.wlk-fec-tag-broadcast")}</span>
        <span class="md-wlk-mini">{move || t("knowledge.wlk-key-with-arq")}</span>
      </div>
      <p class="md-wlk-diagram-note">{move || t("knowledge.wlk-fec-note")}</p>
    </div>
  }
}
