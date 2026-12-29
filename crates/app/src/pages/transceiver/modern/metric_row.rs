//! 01 接收指标的一张行卡：编号 / 英文微标 + 指标名 + 含义 + 影响（+ 可选关系图）。
//!
//! 名称、含义与影响经 `kt_tracked` 走知识库词典；编号、英文微标与关系图键来自
//! `TRX_METRIC_META`（与 `RECEIVER_METRICS` 源顺序一一对应）。六张卡统一用接收侧蓝色。

use ham_web_core::transceiver::{RECEIVER_METRICS, TRX_METRIC_META};
use leptos::prelude::*;

use super::figure::TrxFigure;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TrxMetricRow(index: usize) -> impl IntoView {
  let (name, meaning, effect) = RECEIVER_METRICS[index];
  let meta = TRX_METRIC_META[index];
  let no = meta.no;
  let en = meta.en;
  let figure = meta.figure;

  view! {
    <article class="md-trx-spec-row" data-tone="blue">
      <div class="md-trx-spec-id">
        <span class="md-trx-spec-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-trx-spec-en md-mono">{en}</span>
      </div>
      <h3 class="md-trx-spec-name">{move || kt_tracked(name)}</h3>
      <div class="md-trx-spec-cell">
        <span class="md-trx-label">{move || t("knowledge.meaning")}</span>
        <p>{move || kt_tracked(meaning)}</p>
      </div>
      <div class="md-trx-spec-cell">
        <span class="md-trx-label">{move || t("common.impact")}</span>
        <p>{move || kt_tracked(effect)}</p>
      </div>
      {figure.map(|kind| {
        view! { <div class="md-trx-spec-figure"><TrxFigure kind=kind /></div> }
      })}
    </article>
  }
}
