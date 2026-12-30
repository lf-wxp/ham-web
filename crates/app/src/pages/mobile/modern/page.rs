//! 现代风车载 / 移动电台页面根：页头（整车安装台 + 三步读法）→ 4 项读数 →
//! 01 核心概念 →（首帧后）02 安装要点 →（首帧后）03 操作要点。
//!
//! 页头、读数与 01 在首屏同步挂载；02 与 03 在首屏以下，各包一层 `Deferred`
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::concepts_panel::MobConceptsPanel;
use super::head::MobHead;
use super::install_panel::MobInstallPanel;
use super::readouts::MobReadouts;
use super::tips_panel::MobTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMobilePage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-mob-page">
        <MobHead />
        <MobReadouts />
        <MobConceptsPanel />
        <Deferred min_height="25rem">
          <MobInstallPanel />
        </Deferred>
        <Deferred min_height="24rem">
          <MobTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
