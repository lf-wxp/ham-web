//! 头信息两列：01–10 与 11–16，各是一个 `<ol>`（读屏能按顺序读到 01–16）。
//!
//! 分界取 `HEADER_SPLIT`（10），行号由渲染顺序派生，不在数据里写死。

use ham_web_core::cabrillo::CABRILLO_HEADER_LINES;
use leptos::prelude::*;

use super::header_line::CbHeaderLine;
use super::labels::{HEADER_SPLIT, header_col1_aria_text, header_col2_aria_text};

#[component]
pub(super) fn CbHeaderLines() -> impl IntoView {
  let first = CABRILLO_HEADER_LINES
    .iter()
    .take(HEADER_SPLIT)
    .enumerate()
    .map(|(index, line)| {
      view! {
        <CbHeaderLine index=index line=*line />
      }
    })
    .collect_view();
  let second = CABRILLO_HEADER_LINES
    .iter()
    .skip(HEADER_SPLIT)
    .enumerate()
    .map(|(offset, line)| {
      view! {
        <CbHeaderLine index=HEADER_SPLIT + offset line=*line />
      }
    })
    .collect_view();

  view! {
    <div class="md-cb-lines">
      <ol class="md-cb-hcol" aria-label=header_col1_aria_text>
        {first}
      </ol>
      <ol class="md-cb-hcol" aria-label=header_col2_aria_text>
        {second}
      </ol>
    </div>
  }
}
