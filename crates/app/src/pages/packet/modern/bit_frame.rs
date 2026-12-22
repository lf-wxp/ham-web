//! Bell 202 位帧：起始位 + D0–D7 数据位 + 停止位，共 10 位。
//!
//! 数据位个数来自 `PKT_BELL_DATA_BITS`；整条是 `role="img"` 并带读屏名，
//! 起始 / 停止文字走界面词典。

use ham_web_core::packet::PKT_BELL_DATA_BITS;
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn BitFrame() -> impl IntoView {
  let data_bits = (0..PKT_BELL_DATA_BITS)
    .map(|index| {
      let label = format!("D{index}");
      view! {
        <span class="md-pkt-bit md-mono">{label}</span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-pkt-bitframe"
      role="img"
      aria-label=move || t("knowledge.pkt-bell-bits-aria")
    >
      <span class="md-pkt-bit" data-kind="start">{move || t("knowledge.pkt-bit-start")}</span>
      {data_bits}
      <span class="md-pkt-bit" data-kind="stop">{move || t("knowledge.pkt-bit-stop")}</span>
    </div>
  }
}
