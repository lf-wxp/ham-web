//! 备考日历：把考试日期、每日待复习错题、临考模拟考节奏与打卡整合到「未来 14 天」视图。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_study_calendar` 落成「备考排班台」
//! （`modern/`），像素风保留原卡片布局（`pixel.rs`）。数据口径两套共用同一组
//! `study` / `exam_history` / `data` 读取入口。

mod modern;
mod pixel;

use std::time::Duration;

use ham_web_core::study_plan::StudyPlan;
use leptos::prelude::*;

use crate::study;
use crate::util::set_title;

/// 每 2 秒读回一次 `learning-plan`，跨页面 / 跨标签改动时同步本地信号。
///
/// 现代风与像素风共用；调用点必须在组件构造期调用（内部注册 `on_cleanup`）。
pub(super) fn poll_plan(plan: RwSignal<StudyPlan>) {
  if let Ok(handle) = set_interval_with_handle(
    move || {
      let p = study::load_plan();
      if p != plan.get_untracked() {
        plan.set(p);
      }
    },
    Duration::from_secs(2),
  ) {
    on_cleanup(move || handle.clear());
  }
}

/// 星期列（0 = 周日 … 6 = 周六）对应的现有词条 key；现代风 / 像素风共用。
pub(crate) fn weekday_key(index: usize) -> &'static str {
  match index {
    0 => "learning.sun",
    1 => "learning.monday",
    2 => "learning.tuesday",
    3 => "learning.wednesday",
    4 => "learning.thu",
    5 => "learning.friday",
    _ => "learning.saturday",
  }
}

/// 备考日历页。
#[component]
pub fn StudyCalendarPage() -> impl IntoView {
  set_title("learning.study-calendar");

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernStudyCalendar /> }.into_any();
  }
  view! { <pixel::PixelStudyCalendar /> }.into_any()
}
