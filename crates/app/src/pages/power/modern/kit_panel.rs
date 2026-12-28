//! 04 应急与存放：左侧应急电源四件套（绿）、右侧长期存放三条要求（金）。
//!
//! 词都只从要点第 5–6 条摘出，不补电池容量、太阳能板功率、控制器型号或存放百分比；
//! 「可选择」表示应急电源的一种组合，不是唯一接法。两盒顶部对齐、各自按内容高度。

use leptos::prelude::*;

use super::kit_main::PwKitMain;
use super::labels::kit_meta_text;
use super::store_box::PwStoreBox;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwKitPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-pw-kit-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pw-kit-title"
      aria_labelledby="md-pw-kit-title"
      id="md-pw-kit"
      title=TextValue::i18n("knowledge.pw-kit-title")
      meta=TextValue::from(Signal::derive(kit_meta_text))
    >
      <div class="md-pw-kit-grid">
        <PwKitMain />
        <PwStoreBox />
      </div>
    </ModernPanel>
  }
}
