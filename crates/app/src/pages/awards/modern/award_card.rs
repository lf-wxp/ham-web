//! 一张奖状证书：编号 / 机构 / 简称 / 钢印 / 全称 / 基本规则 + 右侧门槛读数。
//!
//! 四字段逐字取自 `AWARDS`（经 `kt_tracked` 挂知识库词典）；右侧门槛读数与对象只从
//! `AWARD_META` 摘词，颜色与钢印只标记颁发机构，不表示难度或先后。

use ham_web_core::awards::{AWARDS, award_count, award_meta, is_numeric};
use leptos::prelude::*;

use super::labels::{note_text, object_text, pad2, threshold_aria_text, unit_text, value_text};
use super::seal::AwardSeal;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn AwAwardCard(
  /// `AWARDS` 源表下标（0–6）。
  index: usize,
) -> impl IntoView {
  let meta = award_meta(index);
  let (abbr, full, org, rule) = AWARDS.get(index).copied().unwrap_or(AWARDS[0]);
  let no = meta.no;
  let total = pad2(award_count());
  let abbr_id = format!("md-aw-abbr-{no}");
  let name_id = format!("md-aw-name-{no}");
  let labelledby = format!("{abbr_id} {name_id}");
  let quota = !is_numeric(meta);
  view! {
    <article class="md-aw-card" data-tone=meta.tone aria-labelledby=labelledby>
      <div class="md-aw-card-top">
        <span class="md-aw-no md-mono">
          {move || tf("knowledge.aw-card-no", &[no, &total])}
        </span>
        <span class="md-aw-issuer md-mono">
          {move || tf("knowledge.aw-issuer-line", &[&kt_tracked(org)])}
        </span>
      </div>
      <div class="md-aw-card-main">
        <div class="md-aw-card-copy">
          <div class="md-aw-card-heading">
            <h3 class="md-aw-abbr" id=abbr_id>
              {abbr}
            </h3>
            <span class="md-aw-sealwrap">
              <AwardSeal no=no abbr=abbr issuer=org />
            </span>
          </div>
          <p class="md-aw-name" id=name_id>
            {move || kt_tracked(full)}
          </p>
          <p class="md-aw-rule">{move || kt_tracked(rule)}</p>
        </div>
        <div
          class="md-aw-threshold"
          role="group"
          aria-label=move || threshold_aria_text(meta)
        >
          <span class="md-aw-threshold-label md-mono">
            {move || t("knowledge.aw-count-label")}
          </span>
          <div class="md-aw-threshold-value" data-quota=quota.then_some("true")>
            <b class="md-mono">{move || value_text(meta)}</b>
          </div>
          {move || {
            let unit = unit_text(meta);
            (!unit.is_empty())
              .then(|| view! { <span class="md-aw-threshold-unit">{unit}</span> })
          }}
          <span class="md-aw-threshold-obj">{move || object_text(meta)}</span>
          <span class="md-aw-threshold-sub">{move || note_text(meta)}</span>
        </div>
      </div>
    </article>
  }
}
