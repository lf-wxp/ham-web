//! 01 六条路径：按路径所在层分 A 地外 / B 电离层 / C 对流层三组，每组两卡。
//!
//! 组顺序与组内顺序取 `SP_GROUPS`（展示顺序），名称 / 原理 / 特点取 `SPECIAL_MODES`
//! （源顺序）；口径由 `paths_meta_text` 从常量派生。

use ham_web_core::special_prop::SP_GROUPS;
use leptos::prelude::*;

use super::group::SpGroup;
use super::paths_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SpPathsPanel() -> impl IntoView {
  let groups = (0..SP_GROUPS.len())
    .map(|index| view! { <SpGroup index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sp-paths"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-sp-paths-title"
      aria_labelledby="md-sp-paths-title"
      title=TextValue::i18n("knowledge.sp-paths-title")
      meta=TextValue::from(Signal::derive(paths_meta_text))
    >
      <div class="md-sp-groups">{groups}</div>
      <ModernPanelFoot class="md-sp-panel-foot md-sp-paths-foot">
        {move || t("knowledge.sp-paths-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
