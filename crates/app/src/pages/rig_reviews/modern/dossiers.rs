//! 01 评测档案带：五份档案按 core 行序排列（FT-710 → IC-7300 → G90 → KX2 → UV-5R）。
//!
//! 这是页面级区块（不是 `ModernPanel`）：标题自带 `01`，`.md-rvw-band-title` 与面板标题
//! 一样写入 `interaction.css` 的排除名单，不被 read 签名的章节计数器接管；meta 只留可读计数。

use ham_web_core::gear;
use ham_web_core::rig_reviews::RIG_REVIEWS;
use leptos::prelude::*;

use super::article::RvwArticle;
use super::labels::dossiers_meta_text;
use crate::i18n::t;

#[component]
pub(super) fn RvwDossiers(on_jump: Callback<String, bool>) -> impl IntoView {
  let articles = RIG_REVIEWS
    .iter()
    .enumerate()
    .filter_map(|(index, review)| {
      let gear = gear::by_id(review.rig_id)?;
      Some(view! { <RvwArticle index=index gear=gear on_jump=on_jump /> })
    })
    .collect_view();

  view! {
    <section class="md-rvw-band" aria-labelledby="md-rvw-dossiers-title">
      <div class="md-rvw-band-head">
        <span class="md-rvw-band-no md-mono" aria-hidden="true">
          "01"
        </span>
        <h2 class="md-rvw-band-title" id="md-rvw-dossiers-title">
          {move || t("knowledge.rvw-dossiers-title")}
        </h2>
        <span class="md-rvw-band-meta md-mono">{move || dossiers_meta_text()}</span>
      </div>
      <p class="md-rvw-band-note">{move || t("knowledge.rvw-dossiers-note")}</p>
      <div class="md-rvw-files">{articles}</div>
    </section>
  }
}
