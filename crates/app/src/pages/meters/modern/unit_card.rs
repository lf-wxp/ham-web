//! 一张仪表表面卡：编号 / 英文微标 / 名称 / 表面示意 / 测量对象 chip / 用途原句。
//!
//! 名称与用途经 `kt_tracked` 走知识库词典；测量对象按 ` / ` 拆成 chip，逐字保留原词。
//! 卡片不是按钮：没有 hover 位移、没有详情入口或收藏星标。

use ham_web_core::meters::{METER_META, METERS, meter_targets};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::face::MtrFace;
use super::labels::target_labels;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MtrUnitCard(unit: usize) -> impl IntoView {
  let (name, _, usage) = METERS[unit];
  let meta = METER_META[unit];
  let no = format_ordinal(unit);
  let kind = meta.kind;
  let tone = meta.tone;
  let en = meta.en;
  let labels = Memo::new(move |_| target_labels(unit));
  let chips = (0..meter_targets(unit).len())
    .map(|target| {
      view! {
        <span>{move || labels.with(|all| all.get(target).cloned().unwrap_or_default())}</span>
      }
    })
    .collect_view();

  view! {
    <li class="md-mtr-unit" data-tone=tone data-kind=kind>
      <div class="md-mtr-unit-top">
        <span class="md-mtr-unit-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-mtr-unit-en md-mono">{en}</span>
      </div>
      <h3 class="md-mtr-unit-name">{move || kt_tracked(name)}</h3>
      <div class="md-mtr-face">
        <MtrFace unit=unit />
      </div>
      <div class="md-mtr-unit-row">
        <span class="md-mtr-label">{move || t("common.what-to-measure")}</span>
        <div class="md-mtr-chips">{chips}</div>
      </div>
      <div class="md-mtr-unit-row md-mtr-unit-row--use">
        <span class="md-mtr-label">{move || t("common.uses")}</span>
        <p>{move || kt_tracked(usage)}</p>
      </div>
    </li>
  }
}
