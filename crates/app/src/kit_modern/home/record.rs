//! 学习记录：两个关键读数 + 最近 28 天的信号瀑布，合成一张面板。
//!
//! 设计稿把「已答题数 / 连续天数」放在面板左上，下面是瀑布。只留两个读数是有意的：
//! 这一块回答「我积累了多少、有没有坚持」，正确率和经验已经在别处出现；
//! 四个数字并排会把它变回报表。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};

use super::waterfall::Waterfall;

#[component]
pub(super) fn Record() -> impl IntoView {
  let stats = crate::study::load_stats();
  let answered = stats.total.answered;
  let streak = crate::rpg::load_profile().streak;

  view! {
    <SectionCard
      title=Signal::derive(move || t("home.record-panel"))
      meta=ViewFn::from(move || t("home.record-kicker"))
    >
      <div class="md-home-panel-body">
        <div class="md-home-counts">
          <div class="md-home-count-item">
            <span class="md-label">{move || t("home.answered")}</span>
            <span class="md-home-count">{answered.to_string()}</span>
          </div>
          <div class="md-home-count-item">
            <span class="md-label">{move || t("home.streak-days-label")}</span>
            <span class="md-home-count">
              {move || tf("home.streak-value", &[&streak.to_string()])}
            </span>
          </div>
        </div>
        <Waterfall />
      </div>
    </SectionCard>
  }
}
