//! 06 操作要点的一行：编号 / 行内标签（模式 · 波段 · 对准）/ 正文。
//!
//! 正文取自 `EME_TIPS[index]`（逐字）；编号与标签取自 `EME_TIP_META[index]`，
//! 标签只摘每条正文里的词，不新增步骤或顺序含义。

use ham_web_core::eme::{EME_TIP_META, EME_TIPS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn EmeTipRow(index: usize) -> impl IntoView {
  let meta = EME_TIP_META[index];
  let text = EME_TIPS[index];

  view! {
    <li class="md-eme-op">
      <span class="md-eme-op-no md-mono">{meta.no}</span>
      <span class="md-eme-op-tag">{translated(meta.tag)}</span>
      <p>{translated(text)}</p>
    </li>
  }
}
