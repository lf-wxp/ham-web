//! 页头右栏工序单：5 道工序的规模索引（流程 4 拍 / 日志 7 字段 / QSL 4 区块 /
//! 中继 4 条 / 接地 4 条）与表尾的 `3 题自测 · 3 条相关主题`。
//!
//! 规模数字全部由 `ham_web_core::operating` 的源表长度派生；编号、英文小标取
//! `OP_RUN_META`。工序单是静态索引：不做锚点跳转、不加 hover 行为。

use ham_web_core::operating::OP_RUN_META;
use leptos::prelude::*;

use super::labels::{
  run_aria_text, run_count_text, run_name_key, run_quiz_text, run_related_text, run_title_text,
  segment_count_text,
};
use crate::i18n::t;

#[component]
pub(super) fn OpRunSheet() -> impl IntoView {
  let rows = (0..OP_RUN_META.len())
    .map(|index| {
      let meta = OP_RUN_META[index];
      let name_key = run_name_key(index);
      view! {
        <li class="md-op-run-row">
          <span class="md-op-run-no md-mono" aria-hidden="true">
            {meta.no}
          </span>
          <span class="md-op-run-name">{move || t(name_key)}</span>
          <span class="md-op-run-en md-mono">{meta.en}</span>
          <span class="md-op-run-count md-mono">{move || run_count_text(index)}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-op-run" role="group" aria-label=Signal::derive(run_aria_text)>
      <div class="md-op-run-head">
        <span>{move || run_title_text()}</span>
        <span class="md-op-run-total">{move || segment_count_text()}</span>
      </div>
      <ol class="md-op-run-list">{rows}</ol>
      <div class="md-op-run-foot">
        <span>{move || run_quiz_text()}</span>
        <span>{move || run_related_text()}</span>
      </div>
    </div>
  }
}
