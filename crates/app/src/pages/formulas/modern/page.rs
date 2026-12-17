//! 现代风公式速查页：页头读数 + 吸顶章节条 + 连续公式台。
//!
//! 首帧渲染页头、章节条与前两章；其余章每帧补一章，第 07 章单位换算最后出现
//! （与旧页面同一分批策略，见 `docs/ui/motion.md` §7）。

use leptos::prelude::*;

use super::bench::FormulaBench;
use super::index::FormulaIndex;
use super::{chapter_count, index_entries, tool_rows, total_scale_text};
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, TextValue};

#[component]
pub(crate) fn ModernFormulas() -> impl IntoView {
  let built = super::super::grow_built(chapter_count());

  let badge = ViewFn::from(move || {
    view! {
      <span class="md-form-count md-mono">{move || total_scale_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-form-head-side">
        <div class="md-form-readout">
          <b class="md-mono">{tool_rows()}</b>
          <span>{move || t("exam.formula-calc-entries")}</span>
        </div>
        <Badge>{move || t("exam.static-compile-time")}</Badge>
      </div>
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-form-page">
        <ModernPageHead
          kicker=TextValue::i18n("exam.formula-kicker")
          title=Signal::derive(move || t("exam.formula-reference"))
          subtitle=Signal::derive(move || t("exam.formula-reference-sub"))
          badge=badge
          actions=actions
        />
        <FormulaIndex entries=index_entries() built=built />
        <div class="md-form-bench-wrap">
          <FormulaBench built=built />
        </div>
      </div>
    </div>
  }
}
