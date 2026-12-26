//! 03 模型台账：列头（窄屏隐藏）+ B1–B4 四行（工单 / 天线与模板 id / 求解器侧名称 / 状态）。

use ham_web_core::antenna_diy::DIY_ANTENNAS;
use leptos::prelude::*;

use super::model_row::AdModelRow;
use crate::i18n::t;

#[component]
pub(super) fn AdModels() -> impl IntoView {
  let rows = (0..DIY_ANTENNAS.len())
    .map(|index| view! { <AdModelRow index=index /> })
    .collect_view();

  view! {
    <div class="md-ad-models">
      <div class="md-ad-models-head" aria-hidden="true">
        <span>{move || t("knowledge.ad-models-col-no")}</span>
        <span>{move || t("knowledge.ad-models-col-main")}</span>
        <span>{move || t("knowledge.ad-models-col-name")}</span>
        <span>{move || t("radio.status-column")}</span>
      </div>
      {rows}
    </div>
  }
}
