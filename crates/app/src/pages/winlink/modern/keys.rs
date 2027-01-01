//! 摘词容器：一组只用于扫读的原文摘词标签，`role="list"` + 可选读屏名。
//!
//! `kind` 决定走哪张映射表（概念 / 调制 / 要点），`key_text` 按当前语言重算。

use leptos::prelude::*;

use super::labels::key_text;

#[component]
pub(super) fn WinlinkKeyChips(
  keys: &'static [&'static str],
  /// 词条映射类别：`concept` / `mode` / `note`。
  kind: &'static str,
  /// 读屏名（由调用方按术语生成；不传时不挂 `aria-label`）。
  #[prop(optional)]
  aria_label: Option<Signal<String>>,
  /// 额外类名（调制行用 `md-wlk-mode-keys` 参与网格排布）。
  #[prop(optional, into)]
  class: String,
) -> impl IntoView {
  let chips = keys
    .iter()
    .map(|&key| {
      view! {
        <span class="md-wlk-key" role="listitem">
          {move || key_text(kind, key)}
        </span>
      }
    })
    .collect_view();
  let class = crate::cn::cn(&["md-wlk-keyrow", &class]);

  view! {
    <div
      class=class
      role="list"
      aria-label=move || aria_label.as_ref().map(|label| label.get())
    >
      {chips}
    </div>
  }
}
