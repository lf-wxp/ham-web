//! 一张报头字段卡：编号 / 名称 / 状态徽标 / 含义。
//!
//! 状态与字段表同源（`preamble_status`）：必填实线 + 徽标、可选虚线 + 徽标、
//! 自动蓝线 + 蓝徽标；左缘 2px 状态线，文字同时写出状态。

use ham_web_core::radiogram_knowledge::NTS_PREAMBLE_FIELDS;
use leptos::prelude::*;

use super::labels::{field_badge_key, field_status_kind};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn RgFieldCard(index: usize) -> impl IntoView {
  let (name, desc, _) = NTS_PREAMBLE_FIELDS[index];
  let kind = field_status_kind(index);
  let badge_key = field_badge_key(index);
  let tone = match kind {
    "auto" => BadgeTone::Blue,
    "opt" => BadgeTone::Neutral,
    _ => BadgeTone::Accent,
  };
  let no = format!("{:02}", index + 1);

  view! {
    <article class="md-rg-field" data-status=kind>
      <div class="md-rg-field-top">
        <span class="md-rg-field-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-rg-field-name">{move || kt_tracked(name)}</span>
        <Badge tone=tone class="md-rg-badge">
          {move || t(badge_key)}
        </Badge>
      </div>
      <p class="md-rg-field-desc">{move || kt_tracked(desc)}</p>
    </article>
  }
}
