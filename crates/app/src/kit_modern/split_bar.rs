//! 构成条（设计板 `.s9-review-cat-track`）：一条轨道按比例切成几段。
//!
//! 与 `ui::BarMeter`（单值占比）和 `ui::Progress`（完成度）分工不同：这里要同时读出
//! 「对 / 未得分」两段的构成，弱项在视觉上就是「红的那段长」，而不是一条空轨道。
//! 条是数据图形，读屏与色觉障碍用户靠旁边的文字读数（「对 1 / 8 · 错 7」），
//! 因此整条 `aria-hidden`，不挂进度语义。
//!
//! 复用场景：分类诊断、结算的构成条这类「一个总量分成两三类」的读数。

use leptos::prelude::*;

use crate::cn::cn;

/// 一段的语气。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum SplitTone {
  /// 答对 / 已完成。
  #[default]
  Green,
  /// 未得分 / 错误。
  Danger,
  /// 跳过 / 未参与这类中性段（用强描边色，不抢红绿两段）。
  Muted,
}

impl SplitTone {
  const fn slug(self) -> &'static str {
    match self {
      Self::Green => "green",
      Self::Danger => "danger",
      Self::Muted => "muted",
    }
  }
}

/// 构成条的一段（值按同一单位给，宽度由总和折算）。
#[derive(Debug, Clone, Copy)]
pub struct SplitPart {
  pub value: f64,
  pub tone: SplitTone,
}

impl SplitPart {
  /// 建一段：值 + 语气。
  #[must_use]
  pub const fn new(value: f64, tone: SplitTone) -> Self {
    Self { value, tone }
  }
}

/// 构成条：一条 6px 轨道，按 `parts` 的比例分段上色。
#[component]
pub fn ModernSplitBar(
  /// 各段的值与语气（顺序即从左到右）。
  parts: Vec<SplitPart>,
  /// 可选的附加类（宽度、外边距由调用方的行栅格决定）。
  #[prop(optional, into)]
  class: String,
) -> impl IntoView {
  let total: f64 = parts.iter().map(|p| p.value.max(0.0)).sum();
  let widths = parts
    .into_iter()
    .filter(|p| p.value > 0.0)
    .map(|p| {
      let percent = if total > 0.0 {
        p.value / total * 100.0
      } else {
        0.0
      };
      (percent, p.tone)
    })
    .collect::<Vec<_>>();
  view! {
    <span class=cn(&["md-split", &class]) aria-hidden="true">
      {widths
        .into_iter()
        .map(|(percent, tone)| {
          view! {
            <i class="md-split-part" data-tone=tone.slug() style=format!("width:{percent:.2}%")></i>
          }
        })
        .collect_view()}
    </span>
  }
}
