//! 一组 2 个字位（前三级）：`LON / LAT` 槽 + 托架 + 层级名 / 英文 / 短精度（4 位带交换标准旗标）。

use leptos::prelude::*;

use super::labels::{
  AXIS_LAT, AXIS_LON, level_en_text, level_is_standard, level_name_text, level_short_text,
  level_tone, pair_aria_text, pair_char_text, standard_text,
};

#[component]
pub(super) fn GrCharPair(index: usize) -> impl IntoView {
  let tone = level_tone(index);
  let standard = level_is_standard(index);
  let first = pair_char_text(index, 0);
  let second = pair_char_text(index, 1);
  let en = level_en_text(index);

  view! {
    <div
      class="md-gr-pair"
      data-tone=tone
      data-standard=standard.then_some("1")
      role="group"
      aria-label=Signal::derive(move || pair_aria_text(index))
    >
      <div class="md-gr-pair-slots">
        <span class="md-gr-slot">
          <i class="md-mono" aria-hidden="true">{AXIS_LON}</i>
          <b class="md-mono">{first}</b>
        </span>
        <span class="md-gr-slot">
          <i class="md-mono" aria-hidden="true">{AXIS_LAT}</i>
          <b class="md-mono">{second}</b>
        </span>
      </div>
      <span class="md-gr-pair-bracket" aria-hidden="true"></span>
      <div class="md-gr-pair-meta">
        <span class="md-gr-pair-name">
          <b>{move || level_name_text(index)}</b>
          <i class="md-mono">{en}</i>
        </span>
        <span class="md-gr-pair-prec md-mono">{move || level_short_text(index)}</span>
        {standard
          .then(|| view! { <span class="md-gr-pair-flag">{move || standard_text()}</span> })}
      </div>
    </div>
  }
}
