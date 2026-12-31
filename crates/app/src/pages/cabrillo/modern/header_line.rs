//! 头信息的一行：两位行号（`aria-hidden`）+ `KEY: value`；空值只留键名并挂「空值」签。
//!
//! 行号由渲染顺序派生；着色按 `data-kind`（file 键 accent / meta 键 blue /
//! score 值 gold / station 值正文色）。

use ham_web_core::cabrillo::CabrilloHeaderLine;
use leptos::prelude::*;

use super::labels::{line_kind_attr, pad2};
use crate::i18n::t;

#[component]
pub(super) fn CbHeaderLine(index: usize, line: CabrilloHeaderLine) -> impl IntoView {
  let kind = line_kind_attr(line.kind);
  let value = line.sample_value();
  let empty = value.is_empty();
  let key = line.key;
  view! {
    <li class="md-cb-hline" data-kind=kind>
      <span class="md-cb-hno md-mono" aria-hidden="true">{pad2(index + 1)}</span>
      <code class="md-cb-hcode">
        <span class="md-cb-key">{key}</span>
        ":"
        {(!empty).then(|| view! { " " <span class="md-cb-val">{value}</span> })}
      </code>
      {empty.then(|| view! { <span class="md-cb-null">{move || t("knowledge.cb-null")}</span> })}
    </li>
  }
}
