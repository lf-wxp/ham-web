//! 冲孔带：把点划序列画成圆点和圆角划；看码时只能在两个字符之间换行。
//!
//! 支持两种高亮粒度：`active_symbol` 按点划符号序号高亮（码表单条试听），
//! `active_char` 按字符序号高亮（看码模式逐字符高亮，字符内所有点划一起亮）。
//! 整条 `aria-hidden`，可访问名由父按钮 / 容器承担（与设计板一致）。

use leptos::prelude::*;

use crate::cn::cn;

/// 冲孔带。
#[component]
pub(super) fn MorseTape(
  #[prop(into)] code: Signal<String>,
  #[prop(optional, into)] active_symbol: Option<Signal<Option<usize>>>,
  #[prop(optional, into)] active_char: Option<Signal<Option<usize>>>,
  #[prop(optional)] lg: bool,
  #[prop(optional)] inline: bool,
) -> impl IntoView {
  let class = cn(&[
    "md-morse-tape",
    if lg { "md-morse-tape--lg" } else { "" },
    if inline { "md-morse-tape--inline" } else { "" },
  ]);
  view! {
    <span class=class aria-hidden="true">
      {move || {
        let mut symbol_no = 0usize;
        let mut word_start = false;
        code.with(|code| {
          code.split_whitespace()
            .filter_map(|token| {
              if token == "/" {
                word_start = true;
                None
              } else {
                Some((token, std::mem::take(&mut word_start)))
              }
            })
            .enumerate()
            .map(|(char_no, (token, word))| {
              // 高亮只改属性；逐字符重建整条长句会让已经读到的位置跳动。
              let marks = token.chars().map(|c| {
                let sym = if c == '.' { "dot" } else { "dash" };
                let index = symbol_no;
                symbol_no += 1;
                view! {
                  <i data-sym=sym data-active=move || {
                    (active_symbol.is_some_and(|s| s.get() == Some(index))
                      || active_char.is_some_and(|s| s.get() == Some(char_no))).then_some("1")
                  }></i>
                }
              }).collect_view();
              view! {
                <span data-char=char_no data-word=word.then_some("1")>{marks}</span>
              }
            }).collect_view()
        })
      }}
    </span>
  }
}
