//! N3 接收天线：Beverage 与 K9AY loop 两枚拓扑小图 + 专名 + 用途说明。
//!
//! 胶囊由 `PtNoteKey` 统一挂在读图之后（与本页其它注记同一条出口）。

use ham_web_core::practical_antennas::PRACTICAL_RX_NAMES;
use leptos::prelude::*;

use super::glyph::PtGlyph;
use crate::i18n::t;

#[component]
pub(super) fn PtReceiveFigure() -> impl IntoView {
  let names = PRACTICAL_RX_NAMES
    .iter()
    .map(|&name| view! { <span class="md-pt-rx-name md-mono">{name}</span> })
    .collect_view();

  view! {
    <div class="md-pt-rx">
      <div class="md-pt-rx-glyphs" aria-hidden="true">
        <span><PtGlyph kind="beverage" /></span>
        <span><PtGlyph kind="k9ay" /></span>
      </div>
      <div class="md-pt-rx-names">{names}</div>
      <div class="md-pt-rx-tag">{move || t("knowledge.pt-rx-names-tag")}</div>
    </div>
  }
}
