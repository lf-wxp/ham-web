//! 03 操作要点的一行：编号 / 行内标签（时机 · 频点 · 交换 · 几何）/ 正文。
//!
//! 正文取自 `MS_TIPS[index]`（逐字）；编号与标签取自 `MS_TIP_META[index]`。
//! 标签是按正文语义提炼的扫读关键词，不新增步骤或顺序含义。

use ham_web_core::meteor_scatter::{MS_TIP_META, MS_TIPS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn MsTipRow(index: usize) -> impl IntoView {
  let meta = MS_TIP_META[index];
  let text = MS_TIPS[index];

  view! {
    <li class="md-ms-op">
      <span class="md-ms-op-no md-mono">{meta.no}</span>
      <span class="md-ms-op-tag">{translated(meta.tag)}</span>
      <p>{translated(text)}</p>
    </li>
  }
}
