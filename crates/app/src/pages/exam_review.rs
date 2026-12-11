//! 考后复盘：最近一次模拟考试的逐题对错、分类正确率与解析。
//!
//! 交卷弹窗关掉后，原本无法再回看「哪道题错了、正确答案是什么」，这里补上。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_exam_review` 落成「判读台」
//! （成绩判读 → 分类诊断 / 逐题判读，10 题 / 页），像素风保留原来的
//! 汇总卡 / 分类条 / 逐题卡。数据读取、解析索引与收藏只在这一层准备一次。

mod modern;
mod pixel;

use ham_web_core::explanation_index::{ExplanationIndex, banks_for};
use leptos::prelude::*;

use crate::data;
use crate::store;
use crate::util::set_title;

/// 考后复盘页。
#[component]
pub fn ExamReviewPage() -> impl IntoView {
  set_title("exam.post-exam-review");

  let review = store::load_exam_review();

  // 题库当前版本的解析索引：复盘快照里的解析是交卷当时的，展示时经它换成题库现在的。
  // 只拉复盘里的题涉及的题库，没有复盘记录就不拉；到之前沿用快照，到了只换行里的文字。
  let fresh = RwSignal::new(ExplanationIndex::default());
  if let Some(r) = &review {
    data::spawn_explanation_index(
      banks_for(r.items.iter().map(|i| Some(i.id.as_str()))),
      fresh,
    );
  }

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernExamReview review fresh /> }.into_any();
  }
  view! { <pixel::PixelExamReview review fresh /> }.into_any()
}
