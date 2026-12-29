//! 一张用途卡：P 编号 + 台数 / 用途 / 推荐机型 chip / 理由（core 原句，不截断）。
//!
//! 用途、机型串与理由来自 `GEAR_PICKS`，中文原文经 `kt_tracked` 挂知识库词典；
//! 机型串按 ` / ` 拆成 chip 只服务扫读，原文整句仍在理由里。

use ham_web_core::gear::{GEAR_PICKS, pick_models};
use leptos::prelude::*;

use super::labels::pick_count_text;
use super::pick_no;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn GearPickCard(index: usize) -> impl IntoView {
  let (use_case, models, why) = GEAR_PICKS[index];
  let names = pick_models(models);
  let count = names.len();
  let chips = names
    .into_iter()
    .map(|name| view! { <span>{name}</span> })
    .collect_view();

  view! {
    <article class="md-gear-pick">
      <div class="md-gear-pick-top">
        <span class="md-gear-pick-no md-mono" aria-hidden="true">
          {pick_no(index)}
        </span>
        <span class="md-gear-pick-count md-mono">{move || pick_count_text(count)}</span>
      </div>
      <h3 class="md-gear-pick-use">{move || kt_tracked(use_case)}</h3>
      <div class="md-gear-pick-models">{chips}</div>
      <p class="md-gear-pick-why">
        <span class="md-gear-label">{move || t("knowledge.why")}</span>
        {move || kt_tracked(why)}
      </p>
    </article>
  }
}
