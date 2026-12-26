//! N4 倒 V 阻抗条：三条 9px 高的横条按 42 / 50 / 73 Ω 的线性比例绘制。
//!
//! 水平偶极用 muted 灰避免被误读为推荐值；整组 `role="img"` 带完整读屏说明。

use ham_web_core::practical_antennas::{
  PRACTICAL_INVV_OHMS, practical_invv_text, practical_invv_width,
};
use leptos::prelude::*;

use super::labels::BAR_LABEL_KEYS;
use crate::i18n::t;

#[component]
pub(super) fn PtBars() -> impl IntoView {
  let bars = PRACTICAL_INVV_OHMS
    .iter()
    .enumerate()
    .map(|(index, &ohm)| {
      let label_key = BAR_LABEL_KEYS[index];
      let width = practical_invv_width(ohm);
      let value = practical_invv_text(ohm, index < 2);
      let muted = (index == 2).then_some("1");
      view! {
        <div class="md-pt-bar" data-muted=muted>
          <span>{move || t(label_key)}</span>
          <i aria-hidden="true">
            <b style=format!("width:{width}")></b>
          </i>
          <em class="md-mono">{value}</em>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-pt-bars" role="img" aria-label=move || t("knowledge.pt-bars-aria")>
      {bars}
    </div>
  }
}
