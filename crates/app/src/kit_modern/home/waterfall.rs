//! 最近 28 天的「信号瀑布」：每一列一天，颜色深浅表示当天作答量，列高是档位。
//!
//! 用 FT-8 瀑布图的读法（时间横向、强度纵向）承载真实的 `study-daily` 数据，
//! 而不是再加一组柱状图：像素风的学习计划卡已经有一张 14 天柱状图，
//! 现代风要的是同一件事的另一种版面语言。
//!
//! 设计稿的矩阵是 28 列 × 5 行（`F.waterfall(5, 28)`）：28 列对应四周的真实记录，
//! 5 行是强度档位（底部亮起 = 当天做了多少）。这里用通用件 [`ModernHeatStrip`] 画，
//! 不改数据口径。

use ham_web_core::study_plan::{INTENSITY_MAX, intensity_levels};
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernHeatStrip;
use crate::study;
use crate::util::local_today;

/// 瀑布覆盖的天数：与设计稿的 28 列一致。
const DAYS: usize = 28;

#[component]
pub(super) fn Waterfall() -> impl IntoView {
  let today = local_today();
  let days = study::load_daily().recent(&today, DAYS);
  let total: usize = days.iter().map(|(_, tally)| tally.answered as usize).sum();
  // 首页不为了给格子分档去异步加载题库算「今日目标」：按最近 28 日的最大值归一，
  // 表达的是「哪天亮、哪天暗」，不是完成率。
  let levels = intensity_levels(days.iter().map(|(_, tally)| tally.answered), None);

  view! {
    <div class="md-wf-wrap">
      {(total == 0)
        .then(|| view! { <p class="md-wf-empty">{move || t("home.waterfall-empty")}</p> })}
      <ModernHeatStrip
        levels=levels
        aria_label=Signal::derive(move || t("home.waterfall-summary"))
      />
      <div class="md-wf-legend" aria-hidden="true">
        <span class="md-label">{move || t("home.waterfall-low")}</span>
        {(0..=INTENSITY_MAX)
          .map(|lv| view! { <i data-level=lv.to_string()></i> })
          .collect_view()}
        <span class="md-label">{move || t("home.waterfall-high")}</span>
      </div>
    </div>
  }
}
