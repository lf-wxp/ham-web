//! 连续拼读册：一块面板装下 A–M / N–Z 两列、每列 13 行字母-单词-读音。
//! 26 行按 `PHONETIC` 固定顺序展示，不加独立卡框、搜索或筛选。

use ham_web_core::phonetic::{PHONETIC, PhoneticEntry};
use leptos::prelude::*;

use super::column::PhoneticColumn;
use super::{COLUMN_SPLIT, manual_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PhoneticManual() -> impl IntoView {
  let left: &'static [PhoneticEntry] = &PHONETIC[..COLUMN_SPLIT];
  let right: &'static [PhoneticEntry] = &PHONETIC[COLUMN_SPLIT..];
  let meta = TextValue::from(Signal::derive(manual_meta_text));

  view! {
    <ModernPanel
      class="md-phon-manual"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.phonetic-manual-panel")
      meta=meta
    >
      <div class="md-phon-manual-body">
        <PhoneticColumn entries=left start=0 />
        <PhoneticColumn entries=right start=COLUMN_SPLIT />
      </div>
    </ModernPanel>
  }
}
