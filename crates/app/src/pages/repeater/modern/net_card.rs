//! 02 的一张数字中继卡：序号 + 名称 + 协议徽标 + 接入 chips + 说明原文。

use ham_web_core::repeater::{DIGITAL_ACCESS, DIGITAL_GATEWAYS, digital_kind_tone};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RptNetCard(index: usize) -> impl IntoView {
  let (name, kind, desc) = DIGITAL_GATEWAYS
    .get(index)
    .copied()
    .unwrap_or(DIGITAL_GATEWAYS[0]);
  // DMR（TDMA）蓝标、Hotspot 金标、其余中性：随协议字段派生，不按下标写死。
  let tone = digital_kind_tone(kind);
  let chips = DIGITAL_ACCESS.get(index).copied().unwrap_or(&[]);
  let chip_views = chips
    .iter()
    .map(|chip| {
      let text = *chip;
      view! { <span class="md-rpt-chip">{move || kt_tracked(text)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-rpt-net">
      <div class="md-rpt-net-top">
        <span class="md-rpt-no md-mono" aria-hidden="true">
          {format!("{:02}", index + 1)}
        </span>
        <h3 class="md-rpt-net-name">{name}</h3>
        <span class="md-rpt-kind" data-tone=tone>{move || kt_tracked(kind)}</span>
      </div>
      <div class="md-rpt-net-access">
        <span class="md-rpt-field-label">{move || t("knowledge.rpt-net-access")}</span>
        {chip_views}
      </div>
      <p class="md-rpt-net-desc">{move || kt_tracked(desc)}</p>
    </article>
  }
}
