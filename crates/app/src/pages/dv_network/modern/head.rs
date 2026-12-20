//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 300px 两族分列卡。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），两族分列卡进
//! `actions`，范围说明经 `children` 落进共享网格；视觉取值由 `53-dv-network.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::families_card::FamiliesCard;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::{ModernCountSpans, ModernPageHead};
use crate::ui::TextValue;

#[component]
pub(super) fn DvnHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    // 设计板：每组内「计数 + 空格 + <i>·</i>」，组间由 flex gap 6px 分开；词块与分隔点
    // 的构造走共享 `ModernCountSpans`（与 DSP 采样台同一实现）。
    let groups = SUMMARY
      .into_iter()
      .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
      .collect();
    view! {
      <span class="md-dvn-title-en">{move || t("knowledge.dvn-title-en")}</span>
      <ModernCountSpans class="md-dvn-count md-mono" groups=groups />
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-dvn-head-side">
        <FamiliesCard />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.dvn-kicker")
      title=Signal::derive(move || t("shell.digital-voice"))
      subtitle=Signal::derive(move || t("knowledge.d-star-dmr-digital"))
      badge=badge
      actions=actions
    >
      <p class="md-dvn-scope">{move || t("knowledge.dvn-scope")}</p>
    </ModernPageHead>
  }
}
