//! 码表 · CW 专用符号：AR / SK / KN / BT / AS / HH，整组拍发、附中文含义。

use leptos::prelude::*;

use super::super::PROSIGNS;
use super::{MorseTape, PROSIGNS_ID, use_studio};
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MorseSheetProsigns() -> impl IntoView {
  let studio = use_studio();

  let meta = TextValue::from(Signal::derive(move || {
    tf("morse.prosigns-meta", &[&PROSIGNS.len().to_string()])
  }));

  view! {
    <ModernPanel
      id=PROSIGNS_ID
      tabindex="-1"
      class="md-morse-sheet md-morse-prosigns"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.prosigns-panel")
      meta=meta
    >
      <div class="md-morse-prosign-grid">
        {PROSIGNS
          .iter()
          .map(|&(label, code, meaning)| {
            let playing = move || studio.entry.get() == Some(label);
            view! {
              <button
                type="button"
                class="md-morse-prosign"
                data-playing=move || playing().then_some("1")
                aria-label=move || {
                  tf(
                    "morse.prosign-aria",
                    &[label, code, &core_text_tracked(meaning)],
                  )
                }
                on:click=move |_| studio.play_entry(label, code)
              >
                <span class="md-morse-prosign-top">
                  <b class="md-mono">{label}</b>
                  <MorseTape
                    code=Signal::stored(code.to_owned())
                    active_symbol=studio.active_symbol(label)
                    inline=true
                  />
                </span>
                <span class="md-morse-prosign-meaning">
                  {move || core_text_tracked(meaning)}
                </span>
              </button>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("morse.prosigns-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
