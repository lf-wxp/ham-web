//! 易错知识点的页头：眉标 + 标题 + 副标题，右侧 `LOCAL SAVE` 与「全部错题」。
//!
//! 设计板的页头把标签对齐眉标行、链接对齐标题行；现代页头只有一个操作区，
//! 所以这里用一列两项（标签在上、链接在下）还原，窄屏折成同一行。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, ButtonLink, Size, TextValue, Variant};

/// 归因图谱页头。
#[component]
pub(super) fn AtlasHead() -> impl IntoView {
  let actions = ViewFn::from(move || {
    view! {
      <span class="md-atlas-head-side">
        <Badge>{move || t("rpg.local-data")}</Badge>
        <ButtonLink href="/mistakes" variant=Variant::Outline size=Size::Sm>
          {move || t("exam.all-mistakes")}
        </ButtonLink>
      </span>
    }
  });
  view! {
    <ModernPageHead
      kicker=TextValue::i18n("exam.atlas-kicker")
      title=Signal::derive(move || t("exam.error-prone-topics"))
      subtitle=Signal::derive(move || t("exam.mistake-heatmap-subtitle"))
      actions=actions
    />
  }
}
