//! 一张数字语音网络卡：序号 + 名称 + 厂商徽标；入口 chip + 说明原文。
//!
//! 名称 / 厂商 / 说明来自 `DV_NETWORKS[index]`（经知识库词典）；「入口」是呈现派生标签，
//! 厂商徽标色调只区分专有、多厂商与开源，不新增数据。

use ham_web_core::dv_network::DV_NETWORKS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::NET_META;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn NetCard(index: usize) -> impl IntoView {
  let (name, vendor, desc) = DV_NETWORKS[index];
  let meta = &NET_META[index];
  let no = format_ordinal(index);

  view! {
    <article class="md-dvn-net" data-net=meta.key>
      <div class="md-dvn-net-top">
        <span class="md-dvn-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-dvn-net-name">{move || kt_tracked(name)}</h3>
        <span class="md-dvn-vendor" data-tone=meta.vendor_tone>
          {move || kt_tracked(vendor)}
        </span>
      </div>
      <div class="md-dvn-net-access">
        <span class="md-dvn-field-label">
          {move || t("learning.exam-schedule-entry-label")}
        </span>
        <span class="md-dvn-chip">{move || t(meta.access_key)}</span>
      </div>
      <p class="md-dvn-net-desc">{move || kt_tracked(desc)}</p>
    </article>
  }
}
