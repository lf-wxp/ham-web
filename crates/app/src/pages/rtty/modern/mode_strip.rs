//! 模式带面板：速度尺 + 5 条模式行 + 弱信号分隔行 + 脚注。

use ham_web_core::rtty::{RTTY_MODES, RTTY_WEAK_START};
use leptos::prelude::*;

use super::mode_row::ModeRow;
use super::modes_meta_text;
use super::panel_foot::PanelFoot;
use super::speed_axis::SpeedAxis;
use super::weak_divider::WeakDivider;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModeStrip() -> impl IntoView {
  let rows = (0..RTTY_MODES.len())
    .map(|index| {
      let row = view! { <ModeRow index=index /> };
      if index == RTTY_WEAK_START {
        view! {
          <WeakDivider />
          {row}
        }
        .into_any()
      } else {
        row.into_any()
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rt-rack"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rt-modes-panel")
      meta=TextValue::from(Signal::derive(modes_meta_text))
    >
      <SpeedAxis />
      <div class="md-rt-modes">{rows}</div>
      <PanelFoot>{move || t("knowledge.rt-modes-foot")}</PanelFoot>
    </ModernPanel>
  }
}
