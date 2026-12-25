//! 02 报告链面板：四站横排，平板 2 × 2，窄屏放不下两站时改为单列。
//!
//! 面板口径只留可读计数 `4 站`；四站只表示阅读顺序，不新增时间、频率、台站数量或链路预算。

use ham_web_core::wspr::WP_PATH;
use leptos::prelude::*;

use super::path_step::WpPathStep;
use super::station_count_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WpPathPanel() -> impl IntoView {
  let steps = (0..WP_PATH.len())
    .map(|index| view! { <WpPathStep index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-wp-path-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-wp-path-title"
      aria_labelledby="md-wp-path-title"
      title=TextValue::i18n("knowledge.wspr-path-title")
      meta=TextValue::from(Signal::derive(|| station_count_text(WP_PATH.len())))
    >
      <ol class="md-wp-path">{steps}</ol>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.wspr-path-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
