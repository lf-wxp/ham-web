//! 04 操作要点的一行：编号 / 行内标签（时机 · 模式 · 指向 · 音色 · 抄收）/ 正文。
//!
//! 正文取自 `AURORA_TIPS[index]`（逐字）；编号与标签取自 `AU_TIP_META[index]`。
//! 标签是按正文语义提炼的扫读关键词，不新增步骤或顺序含义。

use ham_web_core::aurora::{AU_TIP_META, AURORA_TIPS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn AuTipRow(index: usize) -> impl IntoView {
  let meta = AU_TIP_META[index];
  let text = AURORA_TIPS[index];

  view! {
    <li class="md-au-op">
      <span class="md-au-op-no md-mono">{meta.no}</span>
      <span class="md-au-op-tag">{translated(meta.tag)}</span>
      <p>{translated(text)}</p>
    </li>
  }
}
