//! QSL 卡面的一格：A–D 区块标记 + 区块名 + 说明。
//!
//! 区块名与说明经 `kt_tracked` 走知识库词典；A–D 标记来自 `OP_QSL_META`。
//! 卡面不填示例呼号、日期、频率、模式、信号报告或签名。

use ham_web_core::operating::{OP_QSL_META, QSL_FIELDS};
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn OpQslCell(index: usize) -> impl IntoView {
  let (name, text) = QSL_FIELDS[index];
  let mark = OP_QSL_META[index].mark;

  view! {
    <div class="md-op-qslcell">
      <span class="md-op-qslcell-mark md-mono" aria-hidden="true">
        {mark}
      </span>
      <b class="md-op-qslcell-name">{move || kt_tracked(name)}</b>
      <p class="md-op-qslcell-text">{move || kt_tracked(text)}</p>
    </div>
  }
}
