//! 03 左侧的软件台账：`#` / 软件 / 类型 / 说明四列。
//!
//! 4 款软件名称、类型与说明逐字来自 `MODELING_SOFTWARE`（经 `kt_tracked` 挂词典）；
//! 序号按位置派生，类型徽标只在「免费」（`MODELING_FREE_KIND`）时用 accent 描边。
//! 窄屏隐藏表头、说明整行。

use ham_web_core::antenna_modeling::{MODELING_FREE_KIND, MODELING_SOFTWARE};
use leptos::prelude::*;

use super::labels::software_tone;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn AmtSoftwareLedger() -> impl IntoView {
  let rows = MODELING_SOFTWARE
    .iter()
    .enumerate()
    .map(|(index, &(name, kind, note))| {
      let no = format!("{:02}", index + 1);
      let tone = software_tone(index);
      let badge_tone = if kind == MODELING_FREE_KIND {
        BadgeTone::Accent
      } else {
        BadgeTone::Neutral
      };
      view! {
        <div class="md-amt-sw-row" role="row" data-tone=tone>
          <span class="md-amt-sw-no md-mono" role="cell">{no}</span>
          <span class="md-amt-sw-name md-mono" role="cell">{move || kt_tracked(name)}</span>
          <span class="md-amt-sw-type" role="cell">
            <Badge tone=badge_tone>{move || kt_tracked(kind)}</Badge>
          </span>
          <span class="md-amt-sw-note" role="cell">{move || kt_tracked(note)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-amt-sw"
      role="table"
      aria-label=move || t("knowledge.amt-sw-table-aria")
    >
      <div class="md-amt-sw-head" role="row">
        <span role="columnheader">"#"</span>
        <span role="columnheader">{move || t("knowledge.amt-sw-col-software")}</span>
        <span role="columnheader">{move || t("radio.type")}</span>
        <span role="columnheader">{move || t("knowledge.amt-sw-col-notes")}</span>
      </div>
      {rows}
    </div>
  }
}
