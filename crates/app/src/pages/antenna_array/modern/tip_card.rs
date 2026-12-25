//! 03 设计要点的一张校准卡：T 编号 + 标题 + 英文小标 + 旗标 + 图示 + 原文。
//!
//! 四张卡的图示各不相同：间距门（`SpacingRuler`）、四路馈电与移相链（SVG 微图）、
//! 倍增梯（`StackLadder`）；移相卡另挂频段条（HF 灰显，VHF / UHF 及以上高亮）。

use ham_web_core::antenna_array::ARRAY_TIPS;
use leptos::prelude::*;

use super::art::{AaArt, FEED_ART, PHASE_ART};
use super::spacing_ruler::SpacingRuler;
use super::stack_ladder::StackLadder;
use super::{TIP_EN, TIP_FLAG, TIP_KEYS, TIP_TITLE};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TipCard(index: usize) -> impl IntoView {
  let Some(&text) = ARRAY_TIPS.get(index) else {
    return ().into_any();
  };
  let Some(&key) = TIP_KEYS.get(index) else {
    return ().into_any();
  };
  let Some(&title_key) = TIP_TITLE.get(index) else {
    return ().into_any();
  };
  let Some(&en_key) = TIP_EN.get(index) else {
    return ().into_any();
  };
  let Some(&flag_key) = TIP_FLAG.get(index) else {
    return ().into_any();
  };
  let no = format!("T{}", index + 1);

  let art = match key {
    "spacing" => view! { <SpacingRuler /> }.into_any(),
    "feed" => view! {
      <AaArt
        inner=FEED_ART
        view_box="0 0 220 90"
        label=Signal::derive(|| t("knowledge.aa-feed-aria"))
      />
    }
    .into_any(),
    "phase" => view! {
      <AaArt
        inner=PHASE_ART
        view_box="0 0 220 96"
        label=Signal::derive(|| t("knowledge.aa-phase-aria"))
      />
    }
    .into_any(),
    _ => view! { <StackLadder /> }.into_any(),
  };

  let freq_bar = (key == "phase").then(|| {
    view! {
      <div class="md-aa-freq">
        <span data-on="0">"HF"</span>
        <span data-on="1">"VHF"</span>
        <span data-on="1">"UHF"</span>
        <span data-on="1">{move || t("knowledge.aa-freq-up")}</span>
      </div>
    }
  });

  view! {
    <article class="md-aa-tip" data-tip=key>
      <div class="md-aa-tip-head">
        <span class="md-aa-tip-no md-mono">{no}</span>
        <h3>{move || t(title_key)}</h3>
        <span class="md-aa-tip-en md-mono">{move || t(en_key)}</span>
        <span class="md-aa-tip-flag md-mono">{move || t(flag_key)}</span>
      </div>
      <div class="md-aa-tip-art">{art}</div>
      <p class="md-aa-tip-text">{move || kt_tracked(text)}</p>
      {freq_bar}
    </article>
  }
  .into_any()
}
