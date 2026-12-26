//! 模型台账的一行：工单号 + 天线名 / 模板 id + 求解器侧名称 + 就绪状态。

use ham_web_core::antenna_diy::{DIY_ANTENNAS, DIY_BUILDS};
use leptos::prelude::*;

use super::labels::model_name_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AdModelRow(index: usize) -> impl IntoView {
  let (name, _material, _size, _desc, template) = DIY_ANTENNAS[index];
  let meta = &DIY_BUILDS[index];
  view! {
    <div class="md-ad-model-row" data-tone=meta.tone>
      <span class="md-ad-model-no md-mono">{meta.no}</span>
      <div class="md-ad-model-main">
        <b>{move || kt_tracked(name)}</b>
        <i class="md-mono">{template}</i>
      </div>
      <span class="md-ad-model-name">{move || model_name_text(template)}</span>
      <span class="md-ad-model-state">
        <i aria-hidden="true"></i>
        {move || t("knowledge.ad-model-ready")}
      </span>
    </div>
  }
}
