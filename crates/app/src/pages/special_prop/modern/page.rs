//! 现代风特殊传播方式页：页头（三层分层仪）→ 01 六条路径（三组六卡）。
//!
//! 01 是本页唯一内容块，首屏即可见第一组卡片，因此与页头同在首帧挂载、不包 `Deferred`
//! （页尾的自测与相关主题由路由外壳追加）。

use leptos::prelude::*;

use super::head::SpHead;
use super::paths_panel::SpPathsPanel;

#[component]
pub(crate) fn ModernSpecialPropPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-sp-page">
        <SpHead />
        <SpPathsPanel />
      </div>
    </div>
  }
}
