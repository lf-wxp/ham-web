//! 04 追踪入口的一张编号卡：`01`–`06` + 名称 + 说明 + 箭头，整卡是站内链接。
//!
//! 名称与说明取 `TRACKING_LINKS`（经知识库词典）；读屏名 `打开{名称}`，编号与箭头
//! 对读屏隐藏。

use leptos::prelude::*;

use super::labels::{follow_aria_text, follow_desc, follow_name};
use crate::pages::events::TRACKING_LINKS;

#[component]
pub(super) fn EvFollowCard(index: usize) -> impl IntoView {
  let (href, _, _) = TRACKING_LINKS[index];
  let no = format!("{:02}", index + 1);

  view! {
    <a
      class="md-ev-follow"
      href=href
      aria-label=Signal::derive(move || follow_aria_text(&follow_name(index)))
    >
      <span class="md-ev-follow-no md-mono" aria-hidden="true">
        {no}
      </span>
      <span class="md-ev-follow-main">
        <b class="md-ev-follow-name">{move || follow_name(index)}</b>
        <span class="md-ev-follow-desc">{move || follow_desc(index)}</span>
      </span>
      <span class="md-ev-follow-arrow" aria-hidden="true">
        "→"
      </span>
    </a>
  }
}
