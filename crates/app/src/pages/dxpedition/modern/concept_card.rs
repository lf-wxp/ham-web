//! 一张档案卡（D1 宽卡 / D2–D5 2×2）：编号 / 代号 / 角标 + 术语 + 英文副名 + 说明 +
//! 摘词 + 关系图。
//!
//! 术语与说明逐字取自 `DXPED_CONCEPTS`（经 `kt_tracked`）；编号、代号、摘词与关系图只
//! 服务扫读，颜色只标档案分区，不表示稀有度或先后。

use ham_web_core::dxpedition::{DXPED_CONCEPT_META, DXPED_CONCEPTS};
use leptos::prelude::*;

use super::crew_figure::DxpCrewFigure;
use super::fund_figure::DxpFundFigure;
use super::labels::concept_key_text;
use super::log_figure::DxpLogFigure;
use super::rarity_figure::DxpRarityFigure;
use super::route_figure::DxpRouteFigure;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn DxpConceptCard(index: usize) -> impl IntoView {
  let meta = DXPED_CONCEPT_META
    .get(index)
    .copied()
    .unwrap_or(DXPED_CONCEPT_META[0]);
  let (term, desc) = DXPED_CONCEPTS
    .get(index)
    .copied()
    .unwrap_or(DXPED_CONCEPTS[0]);
  let wide_attr = if meta.wide { "1" } else { "0" };
  let stamp = if meta.wide { "BRIEF" } else { "FILE" };
  let heading_aria = format!("md-dxp-term-{}", meta.fig);
  let heading_id = heading_aria.clone();
  let key = meta.key;
  let figure = match meta.fig {
    "route" => view! { <DxpRouteFigure /> }.into_any(),
    "rarity" => view! { <DxpRarityFigure /> }.into_any(),
    "crew" => view! { <DxpCrewFigure /> }.into_any(),
    "fund" => view! { <DxpFundFigure /> }.into_any(),
    _ => view! { <DxpLogFigure /> }.into_any(),
  };

  view! {
    <article
      class="md-dxp-card"
      data-tone=meta.tone
      data-wide=wide_attr
      aria-labelledby=heading_aria
    >
      <div class="md-dxp-c-top">
        <span class="md-dxp-c-no md-mono" aria-hidden="true">
          {meta.no}
        </span>
        <span class="md-dxp-c-code md-mono">{meta.code}</span>
        <span class="md-dxp-c-stamp md-mono">{stamp}</span>
      </div>
      <div class="md-dxp-c-body">
        <div class="md-dxp-c-copy">
          <h3 class="md-dxp-c-heading" id=heading_id>
            {move || kt_tracked(term)}
            <span class="md-dxp-c-en md-mono">{meta.en}</span>
          </h3>
          <p class="md-dxp-c-desc">{move || kt_tracked(desc)}</p>
          <p class="md-dxp-c-key">
            <span class="md-dxp-key-label">{move || t("knowledge.dxp-key-label")}</span>
            <span>{move || concept_key_text(key)}</span>
          </p>
        </div>
        <figure class="md-dxp-c-fig">{figure}</figure>
      </div>
    </article>
  }
}
