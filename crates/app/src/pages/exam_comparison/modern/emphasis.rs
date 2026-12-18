//! 单占位符强调句：把 `text_key` 的一条含 `{}` 译文拆成「前文 + 加粗强调词 + 后文」，
//! 强调词由 `emphasis_key` 提供，语序由译文自己决定。
//!
//! 矩阵提示行与 CN / UK 数字口径三处共用，避免各自重复 `tf_around` + `t` + `<b>` 的拼装。

use leptos::prelude::*;

use crate::i18n::{t, tf_around};

#[component]
pub(super) fn EmphasisSentence(
  text_key: &'static str,
  emphasis_key: &'static str,
) -> impl IntoView {
  view! {
    {move || {
      let (before, after) = tf_around(text_key);
      let emphasis = t(emphasis_key);
      view! {
        {before}
        <b>{emphasis}</b>
        {after}
      }
    }}
  }
}
