//! 长度关系图的一行：短行名 + 轨（相对条 / 分数条加短臂刻度 / 三单元刻度）+ 原文数值。
//!
//! 轨型由 `DiyTrack` 决定：条宽与刻度位置是百分比，取自 `DIY_RELATIONS`。

use ham_web_core::antenna_diy::{DiyRelation, DiyTrack};
use leptos::prelude::*;

use super::labels::figure_label_key;
use crate::i18n::t;

#[component]
pub(super) fn AdFigureRow(relation: DiyRelation) -> impl IntoView {
  let label_key = figure_label_key(relation.no);
  let (mode, track) = match relation.track {
    DiyTrack::Bar { width } => (
      "ratio",
      view! { <i class="md-ad-lbar" style=format!("width:{width}%")></i> }.into_any(),
    ),
    DiyTrack::Mark { width, mark } => (
      "lambda",
      view! {
        <i class="md-ad-lbar" style=format!("width:{width}%")></i>
        <i class="md-ad-lmark" style=format!("left:{mark}%")></i>
      }
      .into_any(),
    ),
    DiyTrack::Dots(dots) => (
      "lambda",
      view! {
        {dots
          .iter()
          .map(|&dot| view! { <i class="md-ad-ldot" style=format!("left:{dot}%")></i> })
          .collect_view()}
      }
      .into_any(),
    ),
  };

  view! {
    <div class="md-ad-lrow" data-tone=relation.tone>
      <span class="md-ad-lname">{move || t(label_key)}</span>
      <span class="md-ad-ltrack" data-mode=mode aria-hidden="true">
        {track}
      </span>
      <b class="md-ad-lval md-mono">{relation.value}</b>
    </div>
  }
}
