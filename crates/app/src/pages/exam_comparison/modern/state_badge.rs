//! 收录状态徽标：`本站主场` 走行动色描边，`仅结构对照` 走中性描边（文字是主通道）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn StateBadge(home: bool) -> impl IntoView {
  if home {
    view! {
      <Badge tone=BadgeTone::Accent>
        {move || t("knowledge.exam-comparison-home-badge")}
      </Badge>
    }
    .into_any()
  } else {
    view! {
      <Badge>{move || t("knowledge.exam-comparison-reference-badge")}</Badge>
    }
    .into_any()
  }
}
