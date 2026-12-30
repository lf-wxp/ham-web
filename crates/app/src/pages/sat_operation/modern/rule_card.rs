//! 一张规则卡（边带倒置 / 频率倒置 / 透明管道）：编号 / 小字形 / 术语 / 原文说明 /
//! 摘词 chips。小字形只画关系，不补频率、卫星编号或调谐读数。

use ham_web_core::sat_operation::{INVERT_RULES, SAT_INVERT_META};
use leptos::prelude::*;

use super::chips::SoChips;
use super::glyph::SoGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn SoRuleCard(index: usize) -> impl IntoView {
  let (term, desc) = INVERT_RULES[index];
  let meta = SAT_INVERT_META[index];
  let no = format!("{:02}", index + 1);

  view! {
    <article class="md-so-rule" data-tone=meta.tone>
      <div class="md-so-rule-top">
        <span class="md-so-rule-no md-mono">{no}</span>
        <span class="md-so-rule-glyph" aria-hidden="true">
          <SoGlyph kind=meta.glyph />
        </span>
      </div>
      <b class="md-so-card-name">{move || kt_tracked(term)}</b>
      <p>{move || kt_tracked(desc)}</p>
      <SoChips keys=meta.keys />
    </article>
  }
}
