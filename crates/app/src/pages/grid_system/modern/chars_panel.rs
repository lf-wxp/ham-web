//! 01 字位拆解面板：屏幕字位板（`OM89EW` 六槽 + 扩展 `+2` 槽 + 三组托架）+ 三条读法带。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::char_pair::GrCharPair;
use super::ghost_pair::GrGhostPair;
use super::labels::{
  axis_legend_text, axis_positions_text, chars_foot_text, chars_meta_text, code_aria_text,
  lat_tag_text, lat_word_text, level_bits_count_text, lon_tag_text, lon_word_text,
  standard_example, standard_tag_text,
};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GrCharsPanel() -> impl IntoView {
  let pairs = (0..3)
    .map(|index| view! { <GrCharPair index=index /> })
    .collect_view();
  let (lon_positions, lat_positions) = axis_positions_text();
  let legend = axis_legend_text();
  let example = standard_example();

  view! {
    <ModernPanel
      class="md-gr-chars"
      title_tag=PanelTitleTag::H2
      title_id="md-gr-chars-title"
      aria_labelledby="md-gr-chars-title"
      id="md-gr-chars"
      title=TextValue::i18n("knowledge.gr-chars-title")
      meta=TextValue::from(Signal::derive(chars_meta_text))
    >
      <div class="md-gr-plate">
        <div class="md-gr-plate-head">
          <span>{move || t("knowledge.gr-plate-title")}</span>
          <span class="md-mono">{legend}</span>
        </div>
        <div class="md-gr-code" role="group" aria-label=Signal::derive(code_aria_text)>
          {pairs}
          <GrGhostPair />
        </div>
        <div class="md-gr-readbar">
          <div class="md-gr-readbar-cell" data-tone="accent">
            <span class="md-gr-readbar-no md-mono" aria-hidden="true">{format_ordinal(0)}</span>
            <span class="md-gr-readbar-main">
              <b class="md-mono">{lon_positions}</b>
              " "
              <span>{move || lon_word_text()}</span>
            </span>
            <span class="md-gr-readbar-en md-mono">{move || lon_tag_text()}</span>
          </div>
          <div class="md-gr-readbar-cell" data-tone="blue">
            <span class="md-gr-readbar-no md-mono" aria-hidden="true">{format_ordinal(1)}</span>
            <span class="md-gr-readbar-main">
              <b class="md-mono">{lat_positions}</b>
              " "
              <span>{move || lat_word_text()}</span>
            </span>
            <span class="md-gr-readbar-en md-mono">{move || lat_tag_text()}</span>
          </div>
          <div class="md-gr-readbar-cell" data-tone="gold">
            <span class="md-gr-readbar-no md-mono" aria-hidden="true">{format_ordinal(2)}</span>
            <span class="md-gr-readbar-main">
              <b>{move || level_bits_count_text(1)}</b>
              " = "
              <b class="md-mono">{example}</b>
            </span>
            <span class="md-gr-readbar-en md-mono">{move || standard_tag_text()}</span>
          </div>
        </div>
      </div>
      <ModernPanelFoot>{move || chars_foot_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
