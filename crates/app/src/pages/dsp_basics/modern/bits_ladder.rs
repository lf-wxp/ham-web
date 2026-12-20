//! 位数阶梯：8 / 12 / 16 位与约 50 / 74 / 98 dB。
//!
//! 读数照录要点 02（`BITS_LADDER` 与 `DSP_TIPS[1]` 由 core 单测锁定），柱长按约值
//! 等比示意；不是按量化信噪比公式另算的一套数。

use ham_web_core::dsp_basics::{BITS_LADDER, bit_bar_pct};
use leptos::prelude::*;

use super::{bits_note_text, bits_sequence_text};
use crate::i18n::{t, tf};

#[component]
pub(super) fn BitsLadder() -> impl IntoView {
  let rows = BITS_LADDER
    .iter()
    .map(|step| {
      let bits = step.bits.to_string();
      let db = step.db;
      let width = format!("width:{:.1}%", bit_bar_pct(db));
      view! {
        <div class="md-dsp-bit">
          <span class="md-dsp-bit-name md-mono">
            {move || tf("knowledge.dsp-bits-label", &[&bits])}
          </span>
          <span class="md-dsp-bit-track" aria-hidden="true">
            <i style=width></i>
          </span>
          <span class="md-dsp-bit-db md-mono">{format!("≈ {db} dB")}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-dsp-bits">
      <div class="md-dsp-bits-head">
        <span class="md-dsp-bits-title">{move || t("knowledge.dsp-bits-title")}</span>
        <span class="md-mono">{move || bits_sequence_text()}</span>
      </div>
      <div class="md-dsp-bits-rows">{rows}</div>
      <p class="md-dsp-bits-note">{move || bits_note_text()}</p>
    </div>
  }
}
