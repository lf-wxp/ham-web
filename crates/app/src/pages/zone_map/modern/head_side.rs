//! 页头右栏：金色「近似着色」标签与边界 / 中心点形状计数。
//!
//! 设计板上的 `SIG · MAP` / `STATIC · 编译期` 签名徽标属于设计期说明，不进入产品页；
//! 形状计数等边界数据就绪后显示，加载中 / 失败时只显示实体总数。
//! 右栏容器由 `ModernInstrumentHead` 的 `classes.side`（`.md-zn-head-side`）提供，
//! 本组件只返回标签行与形状注两个子节点，避免同名容器套两层。

use leptos::prelude::*;

use super::state::ZoneState;
use super::{shape_note_text, shapes_or_entities_text};
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn ZnHeadSide(state: ZoneState) -> impl IntoView {
  view! {
    <div class="md-zn-head-tags">
      <Badge tone=BadgeTone::Warn>{move || t("knowledge.zn-approximate")}</Badge>
    </div>
    <p class="md-zn-head-note">
      {move || shapes_or_entities_text(state.shape_stats.get(), shape_note_text)}
    </p>
  }
}
