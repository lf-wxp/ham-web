//! 摘词 chips：从原句里摘出的扫读词（含汉字的走三语词条，纯数字 / 缩写按原样显示）。
//!
//! chips 是文本，不是按钮，不进入 tab 序。

use leptos::prelude::*;

use super::labels::chip_text;

#[component]
pub(super) fn SoChips(keys: &'static [&'static str]) -> impl IntoView {
  view! {
    <div class="md-so-keys">
      {keys
        .iter()
        .map(|&key| view! { <span class="md-so-ch">{move || chip_text(key)}</span> })
        .collect_view()}
    </div>
  }
}
