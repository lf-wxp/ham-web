//! 码表 · 数字 / 标点：5×2 与 3×6（窄屏 4×5）等权字符格，点整格以 20 WPM 播放并逐符号高亮。

use ham_web_core::morse::{DIGITS, PUNCTUATION};
use leptos::prelude::*;

use super::{DIGITS_ID, MorseTape, PUNCT_ID, use_studio};
use crate::i18n::tf;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

/// 字符格所属的分组。
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum CellKind {
  Digits,
  Punct,
}

#[component]
pub(super) fn MorseSheetCells(kind: CellKind) -> impl IntoView {
  let studio = use_studio();

  let (entries, panel_id, panel_class, grid_class, title_key, meta_key, foot_key, is_punct) =
    match kind {
      CellKind::Digits => (
        DIGITS,
        DIGITS_ID,
        "md-morse-digits",
        "md-morse-cell-grid--digits",
        "morse.digits-panel",
        "morse.digits-meta",
        "morse.digits-foot",
        false,
      ),
      CellKind::Punct => (
        PUNCTUATION,
        PUNCT_ID,
        "md-morse-punct",
        "md-morse-cell-grid--punct",
        "morse.punct-panel",
        "morse.punct-meta",
        "morse.punct-foot",
        true,
      ),
    };

  let meta = TextValue::from(Signal::derive(move || {
    tf(meta_key, &[&entries.len().to_string()])
  }));

  view! {
    <ModernPanel
      id=panel_id
      tabindex="-1"
      class=format!("md-morse-sheet {panel_class}")
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n(title_key)
      meta=meta
    >
      <div class=format!("md-morse-cell-grid {grid_class}")>
        {entries
          .iter()
          .map(|entry| {
            let ch = entry.ch;
            let code = entry.code;
            let playing = move || studio.entry.get() == Some(ch);
            let cell_class = if is_punct {
              "md-morse-cell md-morse-cell--punct"
            } else {
              "md-morse-cell"
            };
            view! {
              <button
                type="button"
                class=cell_class
                data-playing=move || playing().then_some("1")
                aria-label=move || tf("morse.cell-aria", &[ch, code])
                on:click=move |_| studio.play_entry(ch, code)
              >
                <span class="md-morse-cell-ch" aria-hidden="true">{ch}</span>
                <MorseTape
                  code=Signal::stored(entry.code.to_owned())
                  active_symbol=studio.active_symbol(ch)
                  inline=true
                />
              </button>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || crate::i18n::t(foot_key)}</ModernPanelFoot>
    </ModernPanel>
  }
}
