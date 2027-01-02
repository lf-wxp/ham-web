//! 一张便携要点卡：编号 / 短名 / 英文小标 / 场合 / 关键行 / 摘词 / 原句。
//!
//! 原句经 `kt_tracked` 走知识库词典；编号、短名、场合、关键行与摘词来自
//! `PORTABLE_TIP_META`。卡片本身不是链接，没有交互。

use ham_web_core::portable::{PORTABLE_TIP_META, PORTABLE_TIPS};
use leptos::prelude::*;

use super::labels::{tip_at_text, tip_chip_text, tip_key_text, tip_short_text, tip_when_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn PortableTipCard(index: usize) -> impl IntoView {
  let meta = PORTABLE_TIP_META[index];
  let text = PORTABLE_TIPS[index];
  let chips = meta
    .chips
    .iter()
    .map(|chip| {
      let chip = *chip;
      view! { <span>{move || tip_chip_text(chip)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-por-tip" data-key=meta.key data-tone=meta.tone>
      <div class="md-por-tip-head">
        <span class="md-por-tip-no md-mono" aria-hidden="true">{meta.no}</span>
        <span class="md-por-tip-short">{move || tip_short_text(meta.short)}</span>
        <span class="md-por-tip-en md-mono">{meta.en}</span>
      </div>
      <p class="md-por-tip-scene">
        <span class="md-mono">{move || tip_when_text(meta.scene_when)}</span>
        {move || tip_at_text(meta.scene_at)}
      </p>
      <p class="md-por-tip-key">{move || tip_key_text(meta.key_line)}</p>
      <div class="md-por-tip-chips">{chips}</div>
      <p class="md-por-tip-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
