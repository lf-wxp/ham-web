//! 03 四条应用的一行：编号 / 名称 / 读法 chip + 说明原文。
//!
//! 名称与说明经 `kt_tracked` 走知识库词典；读法 chip（`扫描 → 最低点` / `SWR ≤ 2:1 的范围` /
//! `偏感 / 偏容 → 补偿` / `已知负载 → 损耗 / 电气长度`）从 core 元数据映射到界面词条。

use ham_web_core::antenna_analyzer::{ANALYZER_USE_META, ANALYZER_USES};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::use_read_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzUseRow(index: usize) -> impl IntoView {
  let Some(&(name, text)) = ANALYZER_USES.get(index) else {
    return ().into_any();
  };
  let Some(meta) = ANALYZER_USE_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let read_key = use_read_key(meta.read);

  view! {
    <li class="md-anz-use" data-tone=tone>
      <span class="md-anz-use-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-anz-use-main">
        <div class="md-anz-use-top">
          <h3>{move || kt_tracked(name)}</h3>
          <span class="md-anz-use-read md-mono">{move || t(read_key)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
    </li>
  }
  .into_any()
}
