//! 易错知识点：错题归因图谱 —— 一级分类（域）× 知识点（二级分类）的热力图。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_mistake_topics` 落成「归因图谱」
//! （总览读数 → 热度图例 → 域图谱 + 知识点热力格网），像素风保留原来的卡片列表。
//! 数据读取、聚合与读数派生只在这一层准备一次（`load_book` → `mistake_domains` →
//! `load_stats` → `MistakeAtlas::build`），两套皮肤读同一份结果；
//! 点知识点直达专项练习（`/practice?sub=`），点域名练整个域（`/practice?topic=`）。

mod modern;
mod pixel;

use ham_web_core::mistake_atlas::MistakeAtlas;
use ham_web_core::mistake_book::mistake_domains;
use leptos::prelude::*;

use crate::study;
use crate::util::set_title;

/// 易错知识点页。
#[component]
pub fn MistakeTopicsPage() -> impl IntoView {
  set_title("exam.error-prone-topics");
  let book = study::load_book();
  let stats = study::load_stats();
  let atlas = MistakeAtlas::build(mistake_domains(&book), &stats);

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernMistakeTopics atlas /> }.into_any();
  }
  view! { <pixel::PixelMistakeTopics atlas /> }.into_any()
}
