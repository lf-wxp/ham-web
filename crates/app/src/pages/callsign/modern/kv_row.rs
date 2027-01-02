//! 一格「标签 + 值」读数（设计板 `.s9-cls-kv`）：解剖条解析、12 项解析与在线资料共用。
//!
//! 默认是上标签下值的竖排卡片；放在解码台的列 / 关系带里时用 `class` 改为横行。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

#[component]
pub(super) fn KvRow(
  #[prop(into)] label: TextValue,
  #[prop(into)] value: TextValue,
  /// 值走等宽字体（呼号、编号、分区、距离这类数据）。
  #[prop(optional)]
  mono: bool,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let value_class = if mono {
    "md-cls-kv-value md-mono"
  } else {
    "md-cls-kv-value"
  };
  view! {
    <div class=cn(&["md-cls-kv", &class])>
      <span class="md-cls-kv-label">{move || label.get()}</span>
      <span class=value_class>{move || value.get()}</span>
    </div>
  }
}
