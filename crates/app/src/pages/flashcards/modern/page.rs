//! 现代风闪卡刷题页：页头 → 会话带 → 8 / 4 双栏（卡面 + 卡组 / 读数 + 口径）。
//!
//! 阶段互斥：加载（卡面骨架 + 口径）→ 空题库（空态卡 + 口径）→ 结算（结算卡 + 读数 / 口径）
//! → 正面 / 背面（共享题卡 + 操作条 + 卡组 + 读数 / 口径）。
//! 首帧只渲染一题（无列表 / 图表 / 循环动画），不包 `Deferred`。
//! **注意**：这个分支闭包只订阅 `loading` / `questions` / `current` / `finished`，
//! 不订阅 `revealed` —— 揭晓只更新题卡内部，不能重建 `.md-q`（`modern_interact.spec.ts`）。

use leptos::prelude::*;

use super::FlashState;
use super::deck::FlashDeck;
use super::empty::FlashEmpty;
use super::finish::FlashFinish;
use super::head::FlashHead;
use super::loading::FlashLoading;
use super::readout::FlashReadout;
use super::rules::FlashRules;
use super::session::FlashSession;
use super::stage::FlashStage;

#[component]
pub(crate) fn ModernFlashcardsPage(state: FlashState) -> impl IntoView {
  let body = move || {
    if state.loading.get() {
      return view! {
        <div class="md-flash-grid">
          <FlashLoading state=state />
          <aside class="md-flash-rail"><FlashRules /></aside>
        </div>
      }
      .into_any();
    }
    let total = state.questions.with(Vec::len);
    if total == 0 {
      return view! {
        <div class="md-flash-grid">
          <FlashEmpty state=state />
          <aside class="md-flash-rail"><FlashRules /></aside>
        </div>
      }
      .into_any();
    }
    if state.finished.get() {
      return view! {
        <FlashSession state=state />
        <div class="md-flash-grid">
          <FlashFinish state=state total=total />
          <aside class="md-flash-rail">
            <FlashReadout state=state total=total />
            <FlashRules />
          </aside>
        </div>
      }
      .into_any();
    }
    let index = state.current.get();
    let Some(q) = state.questions.with(|qs| qs.get(index).cloned()) else {
      return view! {
        <div class="md-flash-grid">
          <FlashEmpty state=state />
          <aside class="md-flash-rail"><FlashRules /></aside>
        </div>
      }
      .into_any();
    };
    view! {
      <FlashSession state=state />
      <div class="md-flash-grid">
        <div class="md-flash-stage">
          <FlashStage state=state question=q index=index total=total />
          <FlashDeck state=state total=total />
        </div>
        <aside class="md-flash-rail">
          <FlashReadout state=state total=total />
          <FlashRules />
        </aside>
      </div>
    }
    .into_any()
  };

  view! {
    <div class="md-root">
      <div class="md-page md-flash-page">
        <FlashHead state=state />
        <div class="md-flash-body">{body}</div>
      </div>
    </div>
  }
}
