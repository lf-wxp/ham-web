//! 页头母线示意：三路电源（线性 / 开关 / 电池直供）→ 13.8V 母线 → 电台。
//!
//! 用真实名称做导航式总览，级联细节留在 01 电源三型；线路只用 CSS 画，不读任何测量值。
//! 图形部分（读头 / 三路输入 / 母线 / 负载）包在 `role="img"` 的元素里，语义名由
//! [`super::labels::net_aria_text`] 给出；读图注记留在外层卡片内作为普通文本读出。

use ham_web_core::power_supply::{SUPPLY_TYPE_META, SUPPLY_TYPES};
use leptos::prelude::*;

use super::glyph::PwsGlyph;
use super::labels::net_aria_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwsNet() -> impl IntoView {
  let srcs = (0..SUPPLY_TYPES.len())
    .map(|index| {
      let name = SUPPLY_TYPES[index].0;
      let meta = SUPPLY_TYPE_META[index];
      let glyph = meta.glyph;
      let tone = meta.tone;
      view! {
        <div class="md-pws-net-src" data-tone=tone>
          <PwsGlyph kind=glyph />
          <b>{move || kt_tracked(name)}</b>
          <span class="md-pws-net-wire"></span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-pws-net">
      <div class="md-pws-net-head">
        <span>{move || t("knowledge.pws-net-title")}</span>
        <span class="md-pws-net-flag md-mono">{move || t("knowledge.pws-net-flag")}</span>
      </div>
      <div class="md-pws-net-body" role="img" aria-label=net_aria_text>
        <div class="md-pws-net-srcs">{srcs}</div>
        <div class="md-pws-net-bus">
          <b class="md-pws-net-bus-v md-mono">{move || t("knowledge.pw-bus-reading")}</b>
          <span class="md-pws-net-bus-cap">{move || t("knowledge.pws-net-bus-cap")}</span>
        </div>
        <div class="md-pws-net-load">
          <b>{move || t("knowledge.dvn-hop-radio")}</b>
          <i class="md-pws-net-load-en md-mono">{move || t("knowledge.pws-net-load-en")}</i>
        </div>
      </div>
      <p class="md-pws-net-note">{move || t("knowledge.pws-net-note")}</p>
    </div>
  }
}
