//! 一张概念对读卡：序号 + 连接语 → 左右两个概念节点，中间是关系箭头。

use ham_web_core::digital_comms::CONCEPT_PAIRS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::pair_node::PairNode;
use super::{PAIR_LINK_KEYS, PAIR_TONES};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn PairCard(index: usize) -> impl IntoView {
  let (left, right) = CONCEPT_PAIRS[index];
  let link_key = PAIR_LINK_KEYS[index];
  let tone = PAIR_TONES[index];
  let arrow_class = Signal::stored("md-dcm-arrow-ico".to_owned());

  view! {
    <article class="md-dcm-pair" data-tone=tone>
      <header class="md-dcm-pair-head">
        <span class="md-dcm-pair-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <span class="md-dcm-pair-link md-mono">{move || t(link_key)}</span>
      </header>
      <div class="md-dcm-pair-body">
        <PairNode index=left />
        <span class="md-dcm-pair-arrow" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight class=arrow_class />
        </span>
        <PairNode index=right />
      </div>
    </article>
  }
}
