//! 02 噪声链：7 条噪声与灵敏度基础按 N1–N7 排成一条链。
//!
//! 链序照 `NOISE_BASICS` 源顺序；编号 / 色相 / 英文微标 / 读法标签 / 公式标记由
//! `RCV_NOISE_META` 给出；面板说明与口径里的数量由源表长度派生。

use ham_web_core::receiver::NOISE_BASICS;
use leptos::prelude::*;

use super::labels::{noise_intro_text, noise_meta_text};
use super::noise_row::RcvNoiseRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RcvNoisePanel() -> impl IntoView {
  let rows = (0..NOISE_BASICS.len())
    .map(|index| view! { <RcvNoiseRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rcv-noise-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-rcv-noise-title"
      aria_labelledby="md-rcv-noise-title"
      id="md-rcv-noise"
      title=TextValue::i18n("knowledge.rcv-noise-title")
      meta=TextValue::from(Signal::derive(noise_meta_text))
    >
      <p class="md-rcv-intro-p">{move || noise_intro_text()}</p>
      <ol class="md-rcv-chain" aria-label=move || t("knowledge.rcv-chain-aria")>
        {rows}
      </ol>
    </ModernPanel>
  }
}
