//! 加载态：页头与题库胶囊先到位，下面是简报 / 战绩的骨架。
//!
//! 骨架高度贴近真实内容（大数字 + 两行读数），题目到位时不跳变；
//! `role="status"` 的朗读文本保留「正在加载今日题目…」。

use leptos::prelude::*;

use crate::i18n::t;

/// 简报 + 战绩骨架。
#[component]
pub(super) fn DailySkeleton() -> impl IntoView {
  view! {
    <div class="md-daily-grid">
      <div class="md-daily-main">
        <div class="md-skel-card">
          <div class="md-skel md-skel-line" style="width: 38%"></div>
          <div class="md-skel md-skel-line" style="width: 64%; height: 40px"></div>
          <div class="md-skel md-skel-line" style="width: 48%"></div>
          <div class="md-skel md-skel-line" style="width: 180px; height: 40px"></div>
        </div>
      </div>
      <aside class="md-daily-rail">
        <div class="md-skel-card">
          <div class="md-skel md-skel-line" style="width: 46%"></div>
          <div class="md-skel md-skel-line" style="width: 72%"></div>
          <div class="md-skel md-skel-line" style="width: 72%"></div>
          <div class="md-skel md-skel-line" style="width: 72%"></div>
        </div>
      </aside>
    </div>
    <span class="sr-only" role="status">{move || t("learning.loading-today-s-questions")}</span>
  }
}
