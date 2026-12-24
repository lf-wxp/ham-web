//! 页头右栏「链路 / LINK」：接收站解码信标信号，并将接收报告上传到 WSPRnet。
//!
//! 三段读数固定为 0 dBm / 1 mW / 全球；链路仪只表示形态，不是覆盖预测或链路预算。
//! 宽窄屏共用一组读数，避免为隐藏的副本重复订阅词典。

use ham_web_core::wspr::WP_LINK_READS;
use leptos::prelude::*;

use super::globe_svg::WpGlobeSvg;
use super::translated;
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn WpLinkSection() -> impl IntoView {
  let reads = WP_LINK_READS
    .iter()
    .map(|&(value, label)| {
      view! {
        <span>
          <b class="md-mono">{translated(value)}</b>
          <i>{translated(label)}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-wp-tags">
      <Badge tone=BadgeTone::Accent class="md-wp-mw">"1 mW"</Badge>
    </div>
    <div class="md-wp-link">
      <div class="md-wp-link-head">
        <span>{move || t("knowledge.wspr-link-title")}</span>
        <span class="md-mono">{move || t("knowledge.wspr-link-world")}</span>
      </div>
      <div class="md-wp-link-figure">
        <WpGlobeSvg />
      </div>
      <div class="md-wp-link-read" role="group" aria-label=move || t("knowledge.wspr-lite-aria")>
        {reads}
      </div>
      <p class="md-wp-link-note">{move || t("knowledge.wspr-link-note")}</p>
    </div>
  }
}
