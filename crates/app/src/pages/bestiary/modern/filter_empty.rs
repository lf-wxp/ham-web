//! 筛选空态：当前专题下没有可排查的条目（设计板「状态矩阵」的第三格）。
//!
//! 这是**防御性状态**：专题筛选项来自同一份错题记录，正常情况下点不到空结果；
//! 只有当页面打开后外部改动了本地错题本（或筛选值来自一个已不存在的专题）时才会出现。
//! 它保留面板骨架、不伪造档案，给一个「查看全部专题」的出口。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{Button, Variant};

/// 行内筛选空态。
#[component]
pub(super) fn DexFilterEmpty(on_reset: Callback<()>) -> impl IntoView {
  view! {
    <div class="md-dex-state">
      <span class="md-dex-state-icon" data-tone="muted">
        <ModernIcon kind=MIcon::Search />
      </span>
      <h3 class="md-dex-state-title">{move || t("rpg.dex-filter-empty")}</h3>
      <p class="md-dex-state-note">{move || t("rpg.dex-filter-empty-hint")}</p>
      <Button variant=Variant::Outline on_click=on_reset>
        {move || t("rpg.dex-view-all")}
      </Button>
    </div>
  }
}
