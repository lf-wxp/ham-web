//! 装包带：从 B1 / B4 原句摘出的 6 件物件（电台 / 天线 / 电池 / 电源 / 防雨 / 饮水）。
//!
//! 只换呈现，不新增器材：每件只画一个线性字形，不标型号、容量、重量或数量；
//! 物件与字形由 `PORTABLE_PACK` 派生，标题行右端 `B1 + B4` 取要点元数据的首尾编号。

use ham_web_core::portable::PORTABLE_PACK;
use leptos::prelude::*;

use super::labels::{pack_name_text, pack_range_text};
use super::pack_glyph::PortablePackGlyph;
use crate::i18n::t;

#[component]
pub(super) fn PortablePackStrip() -> impl IntoView {
  let items = PORTABLE_PACK
    .iter()
    .map(|item| {
      let name = item.name;
      view! {
        <span class="md-por-pack-item" data-tone=item.tone role="listitem">
          <PortablePackGlyph kind=item.glyph />
          {move || pack_name_text(name)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-por-pack-wrap">
      <div class="md-por-pack-head">
        <span>{move || t("knowledge.por-pack-head")}</span>
        <span class="md-mono">{move || pack_range_text()}</span>
      </div>
      <div
        class="md-por-pack"
        role="list"
        aria-label=move || t("knowledge.por-pack-aria")
      >
        {items}
      </div>
      <p class="md-por-pack-note">{move || t("knowledge.por-pack-note")}</p>
    </div>
  }
}
