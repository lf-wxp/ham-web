//! 页头右栏「地月地链路 / PATH」：A → 月球 → B 的往返链路仪 + 三个静态量 + 窄屏三段尺。
//!
//! 链路仪只表信号打到月球再回来，以及平均月距 / 往返损耗 / Q65 三个静态量；
//! 不是链路预算，也不表示当前仰角或月相。`<720` 收起完整链路仪，换成三段尺。

use ham_web_core::eme::EME_LINK_READS;
use leptos::prelude::*;

use super::link_svg::EmeLinkSvg;
use crate::i18n::t;

#[component]
pub(super) fn LinkSection() -> impl IntoView {
  view! {
    <div class="md-eme-inst">
      <div class="md-eme-link">
        <div class="md-eme-link-head">
          <span>{move || t("knowledge.eme-inst-title")}</span>
          <span class="md-mono">"A → MOON → B"</span>
        </div>
        <div class="md-eme-link-figure">
          <EmeLinkSvg />
        </div>
        <div class="md-eme-link-legend">
          <span>
            <b class="md-mono">{EME_LINK_READS[0]}</b>
            <i>{move || t("knowledge.eme-legend-dist")}</i>
          </span>
          <span>
            <b class="md-mono">{EME_LINK_READS[1]}</b>
            <i>{move || t("knowledge.eme-link-loss")}</i>
          </span>
          <span>
            <b class="md-mono">{EME_LINK_READS[2]}</b>
            <i>{move || t("knowledge.eme-link-mode")}</i>
          </span>
        </div>
        <p class="md-eme-link-note">{move || t("knowledge.eme-link-note")}</p>
      </div>
      <div
        class="md-eme-inst-lite"
        role="group"
        aria-label=move || t("knowledge.eme-lite-aria")
      >
        <span>
          <b class="md-mono">{EME_LINK_READS[0]}</b>
          <i>{move || t("knowledge.eme-lite-dist")}</i>
        </span>
        <span>
          <b class="md-mono">{EME_LINK_READS[1]}</b>
          <i>{move || t("knowledge.eme-link-loss")}</i>
        </span>
        <span>
          <b class="md-mono">{EME_LINK_READS[2]}</b>
          <i>{move || t("knowledge.eme-link-mode")}</i>
        </span>
      </div>
    </div>
  }
}
