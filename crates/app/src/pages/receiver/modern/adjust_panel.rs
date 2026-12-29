//! 03 接收调整：4 张场景卡按「常态 → 弱信号 → CW / 数据 → 本地强干扰」排成一次调整流程。
//!
//! 卡片顺序照 `RECEIVER_TIPS` 源顺序；场景、动作与代价 / 目的由 `RCV_TIP_META` 给出并映射到
//! 三语词条；每张卡保留要点整句，摘词只服务扫读。

use ham_web_core::receiver::{RCV_TIP_META, RECEIVER_TIPS};
use leptos::prelude::*;

use super::labels::{adjust_intro_text, adjust_meta_text, scene_key};
use super::tip_card::RcvTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RcvAdjustPanel() -> impl IntoView {
  let flow = RCV_TIP_META
    .iter()
    .map(|meta| {
      let scene_key = scene_key(meta.scene);
      view! {
        <span role="listitem" data-tone=meta.tone>
          <b class="md-mono">{meta.no}</b>
          {move || t(scene_key)}
        </span>
      }
    })
    .collect_view();
  let cards = (0..RECEIVER_TIPS.len())
    .map(|index| view! { <RcvTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rcv-adjust-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-rcv-adjust-title"
      aria_labelledby="md-rcv-adjust-title"
      id="md-rcv-adjust"
      title=TextValue::i18n("knowledge.rcv-adjust-title")
      meta=TextValue::from(Signal::derive(adjust_meta_text))
    >
      <p class="md-rcv-intro-p">{move || adjust_intro_text()}</p>
      <div
        class="md-rcv-flow"
        role="list"
        aria-label=move || t("knowledge.rcv-flow-aria")
      >
        {flow}
      </div>
      <div class="md-rcv-tips">{cards}</div>
    </ModernPanel>
  }
}
