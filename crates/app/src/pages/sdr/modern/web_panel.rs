//! 在线收听面板：4 行入口（名称 + 原文说明 + 站点 / 覆盖 / 方式三列）与 SEE ALSO。

use ham_web_core::sdr::WEB_SDR;
use leptos::prelude::*;

use super::web_meta_text;
use super::web_row::WebRow;
use super::xref::Xref;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn WebPanel() -> impl IntoView {
  let rows = (0..WEB_SDR.len())
    .map(|index| view! { <WebRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-sdr-web-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.sdr-web-panel")
      meta=TextValue::from(Signal::derive(web_meta_text))
    >
      <div class="md-sdr-web">{rows}</div>
      <Xref />
    </ModernPanel>
  }
}
