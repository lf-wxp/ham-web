//! 6 维对读的一行：维度（序号 + 名称 + 设备限制行的「不得越界」徽标）+ 两列原文。
//!
//! 原文经 `kt_tracked` 走知识库词典；每格的内嵌小标题（公众对讲机 / 业余手台）在
//! 桌面 / 平板 `sr-only`，`<720` 卡片式排版时显示成色相小标题。设备限制行的下标由
//! `ham_web_core::china_ham::guard_row_index()` 从源表定位。

use ham_web_core::china_ham::{PMR_VS_HAM, guard_row_index};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ChmCompareRow(index: usize) -> impl IntoView {
  let (dimension, pmr, ham) = PMR_VS_HAM[index];
  let is_guard = guard_row_index() == Some(index);
  let guard_attr = if is_guard { "1" } else { "" };
  let no = format_ordinal(index);

  view! {
    <div class="md-chm-cmp-row" data-guard=guard_attr>
      <dt class="md-chm-cmp-dim">
        <span class="md-chm-cmp-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-chm-cmp-name">{move || kt_tracked(dimension)}</span>
        {is_guard
          .then(|| {
            view! {
              <span class="md-chm-cmp-guard">{move || t("knowledge.chm-guard")}</span>
            }
          })}
      </dt>
      <dd class="md-chm-cmp-cell" data-tone="green">
        <span class="md-chm-cmp-key">{move || t("knowledge.china-ham-pmr")}</span>
        <span class="md-chm-cmp-text">{move || kt_tracked(pmr)}</span>
      </dd>
      <dd class="md-chm-cmp-cell" data-tone="gold">
        <span class="md-chm-cmp-key">{move || t("knowledge.china-ham-ham")}</span>
        <span class="md-chm-cmp-text">{move || kt_tracked(ham)}</span>
      </dd>
    </div>
  }
}
