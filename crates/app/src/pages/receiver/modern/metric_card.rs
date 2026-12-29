//! 01 指标牌的一张：编号 / 名称 / 英文微标 / 关系小图 / 含义 / 决定因素。
//!
//! 名称、含义与决定因素经 `kt_tracked` 走知识库词典；编号、英文微标、色相与关系小图键
//! 来自 `RCV_METRIC_META`（与 `RECEIVER_METRICS` 源顺序一一对应）。

use ham_web_core::receiver::{RCV_METRIC_META, RECEIVER_METRICS};
use leptos::prelude::*;

use super::figure::RcvFigure;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RcvMetricCard(index: usize) -> impl IntoView {
  let (name, meaning, factor) = RECEIVER_METRICS[index];
  let meta = RCV_METRIC_META[index];
  let no = meta.no;
  let en = meta.en;
  let figure = meta.figure;

  view! {
    <article class="md-rcv-spec" data-tone=meta.tone>
      <div class="md-rcv-spec-top">
        <span class="md-rcv-spec-no md-mono" aria-hidden="true">{no}</span>
        <h4 class="md-rcv-spec-name">{move || kt_tracked(name)}</h4>
        <span class="md-rcv-spec-en md-mono">{en}</span>
      </div>
      <div class="md-rcv-spec-fig">
        <RcvFigure kind=figure />
      </div>
      <div class="md-rcv-spec-cell">
        <span class="md-rcv-spec-label">{move || t("knowledge.meaning")}</span>
        <p>{move || kt_tracked(meaning)}</p>
      </div>
      <div class="md-rcv-spec-cell">
        <span class="md-rcv-spec-label">{move || t("knowledge.deciding-factors")}</span>
        <p>{move || kt_tracked(factor)}</p>
      </div>
    </article>
  }
}
