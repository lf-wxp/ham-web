//! 分区常识的一行：两位序号 + 术语（第 05 条带金色「本图口径」标签）+ 定义。
//!
//! 术语与定义逐字来自 `ZONE_CONCEPTS[index]`（经知识库词典），只重排不改写。

use ham_web_core::zone::ZONE_CONCEPTS;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn ZnConceptRow(index: usize) -> impl IntoView {
  let (term, copy) = ZONE_CONCEPTS[index];
  // 最后一条「地图的近似性」是页面口径：金色洗底 +「本图口径」标签。
  let caution = index + 1 == ZONE_CONCEPTS.len();
  let no = format!("{:02}", index + 1);

  view! {
    <div class="md-zn-concept" data-flag=caution.then_some("caution")>
      <span class="md-zn-concept-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-zn-concept-main">
        <h3 class="md-zn-concept-term">
          {translated(term)}
          {caution
            .then(|| {
              view! {
                <Badge tone=BadgeTone::Warn>
                  {move || t("knowledge.zn-approx-badge")}
                </Badge>
              }
            })}
        </h3>
        <p class="md-zn-concept-def">{translated(copy)}</p>
      </div>
    </div>
  }
}
