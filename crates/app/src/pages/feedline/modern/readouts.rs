//! 页头下方 4 项读数带：7 条馈线 / 7 条概念 / 5 档失配 / 4 条相关。
//!
//! 数字与分类小注由 core 源表长度、分组计数与相关主题登记派生。

use ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH};
use leptos::prelude::*;

use super::readout::FlReadout;
use super::{
  concepts_sub_text, lines_sub_text, mismatch_span_text, related_count, related_sub_text,
};
use crate::ui::TextValue;

#[component]
pub(super) fn FlReadouts() -> impl IntoView {
  view! {
    <div
      class="md-fl-readout"
      role="list"
      aria-label=move || crate::i18n::t("knowledge.fl-readout-aria")
    >
      <FlReadout
        tone="blue"
        value=TextValue::from(FEEDLINES.len().to_string())
        label=TextValue::i18n("knowledge.fl-readout-lines")
        sub=TextValue::from(Signal::derive(lines_sub_text))
      />
      <FlReadout
        tone="accent"
        value=TextValue::from(MATCHING.len().to_string())
        label=TextValue::i18n("knowledge.fl-readout-concepts")
        sub=TextValue::from(Signal::derive(concepts_sub_text))
      />
      <FlReadout
        tone="gold"
        value=TextValue::from(MISMATCH.len().to_string())
        label=TextValue::i18n("knowledge.fl-readout-steps")
        sub=TextValue::from(Signal::derive(mismatch_span_text))
      />
      <FlReadout
        tone="green"
        value=TextValue::from(related_count().to_string())
        label=TextValue::i18n("knowledge.fl-readout-related")
        sub=TextValue::from(Signal::derive(related_sub_text))
      />
    </div>
  }
}
