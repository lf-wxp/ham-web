//! 概念卡里的关系图（5 种）：链位 / 增益比例 / 压缩曲线 / 交调柱 / 类别尺 + 读图注。
//!
//! 图键由 `PA_CONCEPT_META.fig` 约束；读图注走 `labels.rs` 映射到三语词条。图只画关系，
//! 不标增益、瓦数、频率或效率百分比；读屏读整句说明与可见读图注。

use leptos::prelude::*;

use super::chain::AmpChain;
use super::class_ladder::AmpClassLadder;
use super::comp_fig::AmpCompFig;
use super::gain_fig::AmpGainFig;
use super::imd_fig::AmpImdFig;
use super::labels::fig_note_key;
use crate::i18n::t;

#[component]
pub(super) fn AmpConceptFig(fig: &'static str) -> impl IntoView {
  let note_key = fig_note_key(fig);
  let inner = match fig {
    "chain" => view! { <AmpChain mini=true /> }.into_any(),
    "gain" => view! { <AmpGainFig /> }.into_any(),
    "comp" => view! { <AmpCompFig /> }.into_any(),
    "imd" => view! { <AmpImdFig /> }.into_any(),
    "class" => view! { <AmpClassLadder compact=true /> }.into_any(),
    // 图键由 core 元数据约束（5 张关系图）；未知键不画图，避免静默画成另一种图。
    _ => ().into_any(),
  };
  view! {
    <div class="md-amp-concept-fig">
      {inner}
      <p class="md-amp-fig-note">{move || t(note_key)}</p>
    </div>
  }
}
