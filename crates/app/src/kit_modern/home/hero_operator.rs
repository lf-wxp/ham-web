//! 首屏左栏的操作员行：等级 + 16 格经验条 + 本级进度 + 今日已答 / 连续天数。
//!
//! 数据读本地存档（`rpg::load_profile` 要解析统计、打卡、挑战与整本模考历史），与像素首页主显示屏同源。
//! 这些读取不进首帧：调用方用 `Deferred` 包住本组件，首屏先出来、下一帧再填这一行。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::rpg::{load_profile, xp_progress};

/// 经验条的格数：与像素首页同一口径的 16 格电平条。
const XP_CELLS: u32 = 16;

#[component]
pub(super) fn HeroOperator() -> impl IntoView {
  let profile = load_profile();
  let level = profile.level;
  let percent = level.percent();
  let xp_lit = if level.is_max() {
    XP_CELLS
  } else {
    (percent * XP_CELLS).div_ceil(100)
  };
  let today_answered = crate::study::load_daily()
    .on(&crate::util::local_today())
    .answered;
  let level_text = level.level.to_string();
  let today_text = today_answered.to_string();
  let streak_text = profile.streak.to_string();

  view! {
    <div class="md-home-operator">
      <div class="md-home-operator-row">
        <span class="md-label">{move || tf("home.operator-tag", &[&level_text])}</span>
        <span
          class="md-home-xp"
          role="progressbar"
          aria-label=move || t("rpg.exp-label")
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow=percent.to_string()
        >
          {(0..XP_CELLS)
            .map(|i| view! { <i data-lit=(i < xp_lit).then_some("1")></i> })
            .collect_view()}
        </span>
      </div>
      <div class="md-home-operator-row">
        <span class="md-home-note">{move || xp_progress(level)}</span>
        <span class="md-home-note">
          {move || tf("home.operator-stats", &[&today_text, &streak_text])}
        </span>
      </div>
    </div>
  }
}
