//! 02 的两张 λ 卡：J 型（3λ/4 条 + 1λ/4 短臂刻度）与 2m 八木（0.52 / 0.47 / 0.44λ 三点）。
//!
//! 名称与尺寸逐字取自 `DIY_ANTENNAS`，数值与轨型取自 `DIY_BUILDS` / `DIY_RELATIONS`；
//! 三个单元按 λ 分数给，不代入频率。

use ham_web_core::antenna_diy::{DIY_ANTENNAS, DIY_BUILDS, DIY_RELATIONS, DiyTrack};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::{t, tf};

/// 02 的两张 λ 卡（顺序与 `DIY_ANTENNAS` 第 3、4 条一致）。
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum LambdaKind {
  JPole,
  Yagi,
}

impl LambdaKind {
  /// 在 `DIY_ANTENNAS` / `DIY_BUILDS` / `DIY_RELATIONS` 里的下标。
  const fn index(self) -> usize {
    match self {
      Self::JPole => 2,
      Self::Yagi => 3,
    }
  }

  /// 补充读法键（跟在尺寸原文后面）。
  const fn note_key(self) -> &'static str {
    match self {
      Self::JPole => "knowledge.ad-jpole-note",
      Self::Yagi => "knowledge.ad-yagi-note",
    }
  }
}

#[component]
pub(super) fn AdLambdaCard(kind: LambdaKind) -> impl IntoView {
  let index = kind.index();
  let (name, _material, size, _desc, _template) = DIY_ANTENNAS[index];
  let meta = &DIY_BUILDS[index];
  let relation = &DIY_RELATIONS[index];
  let value = match kind {
    LambdaKind::JPole => relation.value,
    LambdaKind::Yagi => meta.lambda,
  };
  let track = match relation.track {
    DiyTrack::Mark { width, mark } => view! {
      <div class="md-ad-lcard-track" aria-hidden="true">
        <i class="md-ad-lcard-bar" style=format!("width:{width}%")></i>
        <em style=format!("left:{mark}%")></em>
      </div>
    }
    .into_any(),
    DiyTrack::Dots(dots) => view! {
      <div class="md-ad-lcard-track" data-mode="dots" aria-hidden="true">
        {dots
          .iter()
          .map(|&dot| view! { <i class="md-ad-ldot" style=format!("left:{dot}%")></i> })
          .collect_view()}
      </div>
    }
    .into_any(),
    DiyTrack::Bar { .. } => {
      view! { <div class="md-ad-lcard-track" aria-hidden="true"></div> }.into_any()
    }
  };
  let note_key = kind.note_key();

  view! {
    <div class="md-ad-lcard" data-tone=meta.tone>
      <div class="md-ad-lcard-head">
        <span>{move || kt_tracked(name)}</span>
        <b class="md-mono">{value}</b>
      </div>
      {track}
      <p>{move || tf("common.semicolon-join", &[&kt_tracked(size), &t(note_key)])}</p>
    </div>
  }
}
