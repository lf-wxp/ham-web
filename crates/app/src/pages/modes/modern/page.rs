//! 现代风数字模式页：页头（类型分族）→ 模式图谱 → 按用途选模式。

use leptos::prelude::*;

use super::atlas::ModeAtlas;
use super::head::ModesHead;
use super::usage_panel::UsagePanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernModesPage() -> impl IntoView {
  // 图谱 19 行同步挂载；用途索引延后挂载。实测中文各档高度下限 430px（26.9rem），
  // 占位取 24rem 给未实测的英 / 西语更短译文留余量，避免占位高于真身让下方内容上缩
  // （实测见 docs/engineering/performance.md §2）。
  view! {
    <div class="md-root">
      <div class="md-page md-dm-page">
        <ModesHead />
        <ModeAtlas />
        <Deferred min_height="24rem">
          <UsagePanel />
        </Deferred>
      </div>
    </div>
  }
}
