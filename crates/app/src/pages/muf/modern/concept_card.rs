//! 03 核心概念的一张卡：编号 / 英文名 / 术语 / 定义 / 摘录键，OWF 另画 85% 比例尺。
//!
//! 术语与定义取自 `MUF_CONCEPTS[index]`（逐字）；英文名、摘录键、比例尺与语义色取自
//! `MUF_CONCEPT_META[index]`。

use ham_web_core::muf::{MUF_CONCEPT_META, MUF_CONCEPTS};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn MufConceptCard(index: usize) -> impl IntoView {
  let (term, desc) = MUF_CONCEPTS[index];
  let meta = MUF_CONCEPT_META[index];
  let no = format!("{:02}", index + 1);
  let ratio = meta.ratio.then(|| {
    view! {
      <div class="md-muf-owf" aria-hidden="true">
        <span class="md-muf-owf-rail">
          <i></i>
        </span>
        <span class="md-muf-owf-axis md-mono">
          <i>"MUF 100%"</i>
          <i>"OWF 85%"</i>
        </span>
      </div>
    }
  });

  view! {
    <article class="md-muf-concept" data-tone=meta.tone.as_str()>
      <div class="md-muf-concept-top">
        <span class="md-muf-concept-no md-mono">{no}</span>
        <span class="md-muf-concept-en md-mono">{meta.en}</span>
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(desc)}</p>
      {ratio}
      <div class="md-muf-concept-key md-mono">{translated(meta.key)}</div>
    </article>
  }
}
