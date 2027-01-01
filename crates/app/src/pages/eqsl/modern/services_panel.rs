//! 01 服务分诊面板：4 行确认服务（LoTW / eQSL / QRZ Logbook / Club Log）+ 读法脚注。
//!
//! 面板走 `ModernPanel` 的 `flush` 正文（全宽服务行与分隔线贴住面板内沿，首行洗底铺满
//! 整行）；四行顺序照 `EQSL_SERVICES`，不排名、不比较确认速度。

use ham_web_core::eqsl::EQSL_SERVICE_META;
use leptos::prelude::*;

use super::labels::services_meta_text;
use super::service_row::EqslServiceRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EqslServicesPanel() -> impl IntoView {
  let rows = (0..EQSL_SERVICE_META.len())
    .map(|index| view! { <EqslServiceRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-eqsl-services-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-eqsl-services-title"
      aria_labelledby="md-eqsl-services-title"
      id="md-eqsl-services"
      flush=true
      title=TextValue::i18n("knowledge.eqsl-services-title")
      meta=TextValue::from(Signal::derive(services_meta_text))
    >
      <div class="md-eqsl-services">{rows}</div>
      <ModernPanelFoot>{move || t("knowledge.eqsl-services-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
