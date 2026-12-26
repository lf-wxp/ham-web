//! 码表 · 字母：A–M / N–Z 两列各 13 行连续行（编号 / 字符 / 冲孔带 / ITU 语音词 / 播放），
//! 点击整行以 20 WPM 播放并按时间线逐符号高亮。

use ham_web_core::morse::LETTERS;
use ham_web_core::phonetic::word_of;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{MorseTape, SHEET_ID, use_studio};
use crate::i18n::{t, tf};
use crate::kit_modern::knowledge_parts;
use crate::kit_modern::{
  MIcon, ModernIcon, ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag,
};
use crate::ui::TextValue;

const COLUMNS: [(&str, usize, usize); 2] = [("A – M", 0, 13), ("N – Z", 13, 26)];

#[component]
pub(super) fn MorseSheetLetters() -> impl IntoView {
  let studio = use_studio();

  let meta = TextValue::from(Signal::derive(move || {
    tf("morse.letters-meta", &[&LETTERS.len().to_string()])
  }));

  view! {
    <ModernPanel
      id=SHEET_ID
      tabindex="-1"
      class="md-morse-sheet"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.letters-panel")
      meta=meta
    >
      <div class="md-morse-letter-cols">
        {COLUMNS
          .into_iter()
          .map(|(range, from, to)| {
            view! {
              <div class="md-morse-letter-col">
                <div class="md-morse-letter-head">
                  <span class="md-mono">{range}</span>
                  <span class="md-mono">
                    {knowledge_parts::item_count_text(to - from)}
                  </span>
                </div>
                <ol
                  class="md-morse-letter-list"
                  aria-label=move || tf("morse.letters-col-aria", &[range])
                >
                  {LETTERS[from..to]
                    .iter()
                    .enumerate()
                    .map(|(offset, entry)| {
                      let index = from + offset;
                      let ch = entry.ch;
                      let code = entry.code;
                      let word = word_of(ch).unwrap_or("—");
                      let playing = move || studio.entry.get() == Some(ch);
                      view! {
                        <li class="md-morse-letter-item">
                          <button
                            type="button"
                            class="md-morse-letter-row"
                            data-playing=move || playing().then_some("1")
                            aria-label=move || tf("morse.letter-row-aria", &[ch, code, word])
                            on:click=move |_| studio.play_entry(ch, code)
                          >
                            <span class="md-morse-letter-no md-mono" aria-hidden="true">
                              {format_ordinal(index)}
                            </span>
                            <span class="md-morse-letter-ch" aria-hidden="true">{ch}</span>
                            <MorseTape
                              code=Signal::stored(entry.code.to_owned())
                              active_symbol=studio.active_symbol(ch)
                            />
                            <span class="md-morse-letter-word" aria-hidden="true">{word}</span>
                            <span class="md-morse-letter-play" aria-hidden="true">
                              <ModernIcon kind=MIcon::Play />
                            </span>
                          </button>
                        </li>
                      }
                    })
                    .collect_view()}
                </ol>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("morse.letters-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
