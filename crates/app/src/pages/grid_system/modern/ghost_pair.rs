//! 8 位扩展槽：core 没有示例，不补字母或数字；虚线槽标 `EXT / +2`，明说未给示例。

use leptos::prelude::*;

use super::labels::{
  GHOST_EXT, GHOST_INDEX, ghost_aria_text, ghost_extra_text, level_en_text, level_name_text,
  level_short_text, level_tone, no_example_text,
};

#[component]
pub(super) fn GrGhostPair() -> impl IntoView {
  let index = GHOST_INDEX;
  let tone = level_tone(index);
  let en = level_en_text(index);
  let extra = ghost_extra_text();

  view! {
    <div
      class="md-gr-pair md-gr-pair-ghost"
      data-tone=tone
      role="group"
      aria-label=Signal::derive(ghost_aria_text)
    >
      <div class="md-gr-pair-slots">
        <span class="md-gr-slot md-gr-slot-ghost">
          <i class="md-mono" aria-hidden="true">{GHOST_EXT}</i>
          <b class="md-mono" aria-hidden="true">{extra}</b>
        </span>
      </div>
      <span class="md-gr-pair-bracket" aria-hidden="true"></span>
      <div class="md-gr-pair-meta">
        <span class="md-gr-pair-name">
          <b>{move || level_name_text(index)}</b>
          <i class="md-mono">{en}</i>
        </span>
        <span class="md-gr-pair-prec md-mono">{move || level_short_text(index)}</span>
        <span class="md-gr-pair-note">{move || no_example_text()}</span>
      </div>
    </div>
  }
}
