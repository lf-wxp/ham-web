//! 一行确认服务：编号 / 服务名 + 类型 + 角色标签 / 原文说明。
//!
//! 服务名、类型与说明经 `kt_tracked` 走知识库词典；编号、角色标签与首行洗底来自
//! `EQSL_SERVICE_META`。行不是链接：没有 hover 位移或指针。

use ham_web_core::eqsl::{EQSL_SERVICE_META, EQSL_SERVICES};
use leptos::prelude::*;

use super::labels::service_tag_text;
use crate::data::kt_tracked;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn EqslServiceRow(index: usize) -> impl IntoView {
  let meta = EQSL_SERVICE_META[index];
  let (name, kind, body) = EQSL_SERVICES[index];
  let key = meta.key;
  let no = meta.no;
  let tag = meta.tag;
  let lead = meta.lead;
  let tone = if lead {
    BadgeTone::Accent
  } else {
    BadgeTone::Blue
  };

  view! {
    <article class="md-eqsl-service" data-key=key data-tone=lead.then_some("accent")>
      <span class="md-eqsl-service-no md-mono">{no}</span>
      <div class="md-eqsl-service-main">
        <div class="md-eqsl-service-head">
          <b class="md-eqsl-service-name">{move || kt_tracked(name)}</b>
          <span class="md-eqsl-service-type">{move || kt_tracked(kind)}</span>
          <Badge tone=tone>{move || service_tag_text(tag)}</Badge>
        </div>
        <p class="md-eqsl-service-body">{move || kt_tracked(body)}</p>
      </div>
    </article>
  }
}
