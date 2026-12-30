//! 一条接地与防雷检查线：编号 + 短名 + 英文短标 + 原文整句。
//!
//! 短名与色相来自 `OP_GROUND_META`，短名经映射表走三语词条；整句经 `kt_tracked`
//! 逐字走知识库词典。雷电条把正文提到正文色并用红色左轨，颜色之外还有「雷电」与
//! `STORM` 文字通道。这是阅读清单，不画勾选框或开关。

use ham_web_core::operating::{GROUNDING_TIPS, OP_GROUND_META};
use leptos::prelude::*;

use super::labels::ground_name_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn OpGroundCard(index: usize) -> impl IntoView {
  let text = GROUNDING_TIPS[index];
  let meta = OP_GROUND_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let tag = meta.tag;
  let name_key = ground_name_key(meta.name);

  view! {
    <li class="md-op-gnd-item" data-tone=tone>
      <div class="md-op-gnd-top">
        <span class="md-op-gnd-no md-mono" aria-hidden="true">
          {no}
        </span>
        <b class="md-op-gnd-name">{move || t(name_key)}</b>
        <span class="md-op-gnd-tag md-mono">{tag}</span>
      </div>
      <p class="md-op-gnd-text">{move || kt_tracked(text)}</p>
    </li>
  }
}
