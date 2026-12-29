//! 一篇评测档案：76px 文件脊 + 题头 + 01 测试条件（前置）+ 02 指标实测 + 03 主观评价 +
//! 04 适用人群 / 05 结论判定条。
//!
//! 条件、主观、人群、结论来自 `RIG_REVIEWS`（经 `kt_tracked` 挂词典）；指标数值由
//! `gear_rx` 现场取数，来源、核对日期与 URL 随表；未收录的机器如实留空并给 `/gear` 入口。

use ham_web_core::gear;
use ham_web_core::gear_rx;
use ham_web_core::rig_reviews::{REVIEW_GLOSSARY, REVIEW_METRICS, RIG_REVIEWS};
use leptos::prelude::*;

use super::condition_cell::RvwConditionCell;
use super::labels::{source_line_text, state_text};
use super::metric_cell::RvwMetricCell;
use super::section_head::RvwSecHead;
use super::{dossier_id, review_no};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RvwArticle(
  index: usize,
  gear: &'static gear::Gear,
  on_jump: Callback<String, bool>,
) -> impl IntoView {
  let review = &RIG_REVIEWS[index];
  let rx = gear_rx::for_gear(review.rig_id);
  let measured = rx.is_some();
  let tone = if measured { "blue" } else { "gold" };
  let article_id = dossier_id(review.rig_id);
  let title_id = format!("{article_id}-h");
  let brand = gear.brand;
  let model = gear.model;
  let metrics = REVIEW_METRICS
    .iter()
    .filter_map(|row| {
      // 术语表与指标行一一对应；越界时跳过这一格，不让整页白屏。
      if row.glossary >= REVIEW_GLOSSARY.len() {
        return None;
      }
      Some(view! { <RvwMetricCell row=row rx=rx on_jump=on_jump /> })
    })
    .collect_view();

  view! {
    <article
      class="md-rvw-file"
      id=article_id
      tabindex="-1"
      data-tone=tone
      aria-labelledby=title_id
    >
      <div class="md-rvw-rail" aria-hidden="true">
        <span class="md-rvw-rail-no md-mono">{review_no(index)}</span>
        <span class="md-rvw-rail-word md-mono">"DOSSIER"</span>
        <span class="md-rvw-rail-line"></span>
        <i class="md-rvw-led" data-on=if measured { "1" } else { "0" }></i>
      </div>
      <div class="md-rvw-file-body">
        <header class="md-rvw-file-head">
          <div class="md-rvw-file-id">
            <span class="md-rvw-file-brand md-mono">{brand}</span>
            <h3 class="md-rvw-file-name" id=format!("{article_id}-h")>
              {model}
            </h3>
            <p class="md-rvw-file-meta">
              {move || format!("{} · {}", kt_tracked(gear.tier), kt_tracked(gear.bands))}
            </p>
          </div>
          <div class="md-rvw-file-flags">
            <span class="md-rvw-state" data-tone=tone>
              <i aria-hidden="true"></i>
              {move || state_text(measured)}
            </span>
            <span class="md-rvw-file-date md-mono">
              <span>{move || t("knowledge.review-when")}</span>
              {review.conditions.when}
            </span>
          </div>
        </header>

        <section
          class="md-rvw-cond"
          data-tone="gold"
          aria-label=move || t("knowledge.review-conditions")
        >
          <RvwSecHead
            no="01"
            title_key="knowledge.review-conditions"
            tag_key="knowledge.rvw-tag-conditions"
            tone="gold"
          />
          <p class="md-rvw-hint">{move || t("knowledge.review-conditions-hint")}</p>
          <div class="md-rvw-cond-grid" role="list">
            <RvwConditionCell label_key="log.antenna" value=review.conditions.antenna />
            <RvwConditionCell
              label_key="knowledge.review-environment"
              value=review.conditions.environment
            />
            <RvwConditionCell label_key="common.meters" value=review.conditions.instruments />
            <RvwConditionCell label_key="knowledge.review-when" value=review.conditions.when />
          </div>
        </section>

        <section
          class="md-rvw-meas"
          data-tone="blue"
          aria-label=move || t("knowledge.review-measured")
        >
          <RvwSecHead
            no="02"
            title_key="knowledge.review-measured"
            tag_key=if measured {
              "knowledge.rvw-tag-same-source"
            } else {
              "knowledge.rvw-tag-no-data"
            }
            tone="blue"
          />
          <div class="md-rvw-metric-grid">{metrics}</div>
          {if measured {
            view! {
              <p class="md-rvw-source">
                <span class="md-mono">{move || t("knowledge.source")}</span>
                <span class="md-rvw-source-body">
                  <span>{move || source_line_text()}</span>
                  <a
                    href=gear_rx::SOURCE_URL
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {gear_rx::SOURCE_URL}
                  </a>
                </span>
              </p>
            }
              .into_any()
          } else {
            view! {
              <p class="md-rvw-nodata">
                <span class="md-mono">{move || t("knowledge.rvw-tag-no-data")}</span>
                <span>
                  {move || t("knowledge.review-measure-yourself")}
                  " "
                  <a href="/gear">{move || t("knowledge.review-go-to-gear")}</a>
                </span>
              </p>
            }
              .into_any()
          }}
        </section>

        <section
          class="md-rvw-subj"
          data-tone="accent"
          aria-label=move || t("knowledge.review-subjective")
        >
          <RvwSecHead
            no="03"
            title_key="knowledge.review-subjective"
            tag_key="knowledge.rvw-tag-not-measured"
            tone="accent"
          />
          <span class="md-rvw-stamp md-mono">{move || t("knowledge.rvw-stamp")}</span>
          <ol class="md-rvw-subj-list">
            {review
              .subjective
              .iter()
              .enumerate()
              .map(|(i, line)| {
                let line = *line;
                view! {
                  <li>
                    <span class="md-rvw-subj-no md-mono" aria-hidden="true">
                      {review_no(i)}
                    </span>
                    <p>{move || kt_tracked(line)}</p>
                  </li>
                }
              })
              .collect_view()}
          </ol>
        </section>

        <div class="md-rvw-verdict">
          <div class="md-rvw-verdict-cell">
            <div class="md-rvw-verdict-head">
              <span class="md-rvw-sec-no md-mono" aria-hidden="true">
                "04"
              </span>
              <span class="md-rvw-label">{move || t("knowledge.review-for-whom")}</span>
            </div>
            <p>{move || kt_tracked(review.for_whom)}</p>
          </div>
          <div class="md-rvw-verdict-cell is-conclusion">
            <div class="md-rvw-verdict-head">
              <span class="md-rvw-sec-no md-mono" aria-hidden="true">
                "05"
              </span>
              <span class="md-rvw-label">{move || t("knowledge.review-conclusion")}</span>
            </div>
            <p>{move || kt_tracked(review.conclusion)}</p>
          </div>
        </div>
      </div>
    </article>
  }
}
