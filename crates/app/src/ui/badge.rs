//! 徽标：只读的小号状态标签（`REG` / `S9 PASS` / `CLEAR`）。
//!
//! 与 `Chip` 的分工：徽标不可点、不参与筛选，只描述当前对象。语气与类名的对应
//! 只在 [`super::badge_classes`] 里写一次。

use leptos::prelude::*;

use super::badge_classes;

/// 徽标语气。`Neutral` 是默认的中性描边；其余三档只换描边与文字色。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum BadgeTone {
  #[default]
  Neutral,
  Accent,
  Blue,
  Green,
}

/// 徽标。
#[component]
pub fn Badge(
  #[prop(optional)] tone: BadgeTone,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let class = badge_classes(tone, &class);
  view! {
    <span data-slot="badge" class=class>{children()}</span>
  }
}
