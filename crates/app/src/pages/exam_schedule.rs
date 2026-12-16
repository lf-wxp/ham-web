//! 考试日程：排期在各省公告里，这一页只把「去哪里查」与「查到之后做什么」串起来。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_exam_schedule` 落成「排期查证台」
//! （`modern/`），像素风保留原三张卡片布局（`pixel.rs`）。数据口径两套共用同一组
//! `ham_web_core::exam_schedule` 静态清单：没有请求、没有存储、没有筛选与写操作。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 考试日程页。
#[component]
pub fn ExamSchedulePage() -> impl IntoView {
  set_title("learning.exam-schedule");

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernExamSchedule /> }.into_any();
  }
  view! { <pixel::PixelExamSchedule /> }.into_any()
}
