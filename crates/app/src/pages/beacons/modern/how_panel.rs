//! 05 怎么看 / HOW TO LISTEN：3 步（01 调谐 → 02 判读 → 03 时机），
//! 标签只摘正文里的词，正文沿用既有 3 条词条。

use ham_web_core::beacons::HOW_TO_LISTEN_TAGS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{HOW_TO_TEXT_KEYS, how_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BcHow() -> impl IntoView {
  let steps = (0..HOW_TO_LISTEN_TAGS.len())
    .map(|index| {
      let no = format_ordinal(index);
      let tag = HOW_TO_LISTEN_TAGS[index];
      let text_key = HOW_TO_TEXT_KEYS[index];
      view! {
        <li class="md-bc-step">
          <span class="md-bc-step-no md-mono">{no}</span>
          <span class="md-bc-step-tag">{translated(tag)}</span>
          <p>{move || t(text_key)}</p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bc-how"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bc-how-title"
      aria_labelledby="md-bc-how-title"
      title=TextValue::i18n("knowledge.bc-how-title")
      meta=TextValue::from(Signal::derive(how_meta_text))
    >
      <ol class="md-bc-how-list">{steps}</ol>
    </ModernPanel>
  }
}
