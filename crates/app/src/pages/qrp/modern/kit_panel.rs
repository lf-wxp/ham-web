//! 03 装台四件面板：四行清单（收发信机 / DIY 套件 / 天线 / 电源）+ 脚注。
//!
//! 四行顺序照 `QRP_RIGS` / `QRP_RIG_META`，编号、字形、英文小标、摘词与抬高的天线行
//! 都由元数据派生；不是必买清单或器材排名。

use ham_web_core::qrp::QRP_RIG_META;
use leptos::prelude::*;

use super::kit_row::QrpKitRow;
use super::labels::kit_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QrpKitPanel() -> impl IntoView {
  let rows = (0..QRP_RIG_META.len())
    .map(|index| view! { <QrpKitRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qrp-kit-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-qrp-kit-title"
      aria_labelledby="md-qrp-kit-title"
      id="md-qrp-kit"
      flush=true
      title=TextValue::i18n("knowledge.qrp-kit-title")
      meta=TextValue::from(Signal::derive(kit_meta_text))
    >
      <div
        class="md-qrp-kit-list"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.qrp-kit-aria"))
      >
        {rows}
      </div>
      <ModernPanelFoot>{move || t("knowledge.qrp-kit-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
