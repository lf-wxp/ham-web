//! 01 支撑阶梯的一级：三层竖条 + S1–S3 + 名称 / 标签 + 规模 / 用途。
//!
//! 方式 / 规模 / 用途逐字取自 `SUPPORT_TYPES`（经 `kt_tracked` 挂词典）；
//! 竖条只表示由低到高的层级，不是米数比例；标签只用于扫读。

use ham_web_core::antenna_installation::{INSTALL_SUPPORTS, SUPPORT_TYPES};
use leptos::prelude::*;

use super::labels::support_tag_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AiLadderRow(index: usize) -> impl IntoView {
  let support = &INSTALL_SUPPORTS[index];
  let (name, scale, usage) = SUPPORT_TYPES[index];

  view! {
    <div
      class="md-ai-rung"
      id=format!("md-ai-{}", support.key)
      data-tone=support.tone
      data-support=support.no
      role="listitem"
    >
      <div class="md-ai-rung-tier">
        <span class="md-ai-bars" aria-hidden="true">
          {(1..=3)
            .map(|bar| {
              view! { <i data-on=(bar <= support.level).then_some("1")></i> }
            })
            .collect_view()}
        </span>
        <b class="md-ai-rung-no md-mono">{support.no}</b>
      </div>
      <div class="md-ai-rung-main">
        <div class="md-ai-rung-head">
          <h3 class="md-ai-rung-name">{move || kt_tracked(name)}</h3>
          <span class="md-ai-rung-tag">{move || support_tag_text(support.key)}</span>
        </div>
        <dl class="md-ai-rung-fields">
          <div class="md-ai-rung-field">
            <dt>{move || t("common.scale")}</dt>
            <dd class="md-mono">{move || kt_tracked(scale)}</dd>
          </div>
          <div class="md-ai-rung-field">
            <dt>{move || t("common.uses")}</dt>
            <dd>{move || kt_tracked(usage)}</dd>
          </div>
        </dl>
      </div>
    </div>
  }
}
