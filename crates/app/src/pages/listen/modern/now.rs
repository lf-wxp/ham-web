//! 接收机左列：第 N / M 题（当前题号 44px 等宽）、题面 meta、只读进度条、状态行。
//!
//! 进度条只读（`aria-hidden`、不可拖、不可聚焦）且只表示 `(index + 1) / total`；
//! 首次有题后只播一次 `scaleX` 增长，之后切题瞬时到位。
//! 状态行是全页唯一的状态播报区（加载中时让位给题面里的 `LoadingBlock` 的 `role=status`）。

use ham_web_core::listen;
use leptos::prelude::*;

use super::ListenState;
use super::labels::{now_meta, phase_en_key, position_parts, state_text};
use crate::i18n::t;

#[component]
pub(super) fn ListenNow(state: ListenState) -> impl IntoView {
  // 加载完成前填充为 0；等第一批题到位再挂增长动画，避免空条先播完、真进度再跳变。
  let grown = RwSignal::new(false);
  Effect::new(move |_| {
    if grown.get_untracked() {
      return;
    }
    if !state.loading.get() && state.questions.with(|qs| !qs.is_empty()) {
      grown.set(true);
    }
  });
  view! {
    <div class="md-listen-now">
      <span class="md-label md-listen-now-label">{move || t("exam.listen-now")}</span>
      <div class="md-listen-count">
        {move || {
          let loading = state.loading.get();
          let total = state.questions.with(|qs| qs.len());
          if loading || total == 0 {
            return view! { <span class="md-listen-count-empty">"— / —"</span> }.into_any();
          }
          let position = listen::position(state.index.get(), total);
          let (lead, number, rest) = position_parts(position, total);
          view! {
            <span>{lead}</span>
            <b class="md-listen-count-no">{number}</b>
            <span>{rest}</span>
          }
            .into_any()
        }}
      </div>
      <div class="md-listen-meta">
        {move || {
          if state.loading.get() {
            return None;
          }
          let index = state.index.get();
          let source = state.settings.with(|s| s.source);
          let meta = state.questions.with(|qs| qs.get(index).map(|q| now_meta(q, source)))?;
          Some(view! {
            <span>{meta.source}</span>
            <span aria-hidden="true">" · "</span>
            <span>{meta.kind}</span>
            {meta.code.map(|code| {
              view! {
                <span aria-hidden="true">" · "</span>
                <span class="md-listen-meta-code">{code}</span>
              }
            })}
            {meta.name.map(|name| view! { <span>{format!(" {name}")}</span> })}
          })
        }}
      </div>
      <div
        class="md-listen-progress"
        aria-hidden="true"
        data-grow=move || grown.get().then_some("1")
        style=move || {
          let total = state.questions.with(|qs| qs.len());
          let fill = if state.loading.get() {
            0.0
          } else {
            listen::progress(state.index.get(), total)
          };
          format!("--md-listen-fill: {fill:.4}")
        }
      >
        <i class="md-listen-progress-fill"></i>
      </div>
      <div
        class="md-listen-state"
        aria-live=move || (!state.loading.get()).then_some("polite")
      >
        <span class="md-listen-lamp" aria-hidden="true"></span>
        <span>
          {move || {
            state_text(
              state.supported,
              state.loading.get(),
              state.questions.with(|qs| qs.is_empty()),
              state.phase.get(),
            )
          }}
        </span>
        {move || {
          if !state.supported || state.loading.get() || state.questions.with(|qs| qs.is_empty())
          {
            return None;
          }
          Some(
            view! {
              <span class="md-listen-state-en">
                {move || t(phase_en_key(state.phase.get()))}
              </span>
            },
          )
        }}
      </div>
    </div>
  }
}
