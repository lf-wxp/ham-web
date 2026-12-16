//! 分段进度轨（设计板 `.s9-conf-progress` / `.s9-conf-seg`）：按题序铺开的只读状态轨道。
//!
//! 与 `ModernVerdictStrip` 的分工：那个是带 ✓ / ✗ / — 的方格结论条；这里是一排
//! 连续的细条，每段只表达「答对 / 答错 / 当前 / 未答」四态，整条给一个汇总
//! `aria-label`，段本身对读屏隐藏 —— 旁边必须有文字计数，颜色不是唯一通道。
//!
//! 与 `ModernAnswerTape`（矩阵格）分工不同：轨道一格一题、只占一行，适合放在
//! 判断台面板顶沿；任何「按题序记录作答状态」的练习页都可以复用。
//!
//! 复用场景：易混淆辨析的判断台与本轮读数；任何内嵌判断练习的进度记录。

use leptos::prelude::*;

use crate::cn::cn;

/// 一段的作答状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RailState {
  /// 答对（绿）。
  Right,
  /// 答错（红）。
  Wrong,
  /// 当前未答（行动色）。
  Current,
  /// 未答（表面三档）。
  Todo,
}

impl RailState {
  const fn slug(self) -> &'static str {
    match self {
      Self::Right => "right",
      Self::Wrong => "wrong",
      Self::Current => "now",
      Self::Todo => "todo",
    }
  }
}

/// 分段进度轨：每段等宽，状态由 [`RailState`] 决定。
#[component]
pub fn ModernProgressRail(
  /// 按题序排列的各段状态（长度即题数，段数不写死）。
  #[prop(into)]
  states: Signal<Vec<RailState>>,
  /// 整条的完整文字说明（题数 / 正确 / 错误 / 未答）。
  #[prop(into)]
  aria_label: Signal<String>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let class = cn(&["md-rail", &class]);
  view! {
    <div class=class role="img" aria-label=move || aria_label.get()>
      {move || {
        states
          .get()
          .into_iter()
          .map(|state| {
            view! {
              <i class="md-rail-seg" data-state=state.slug() aria-hidden="true"></i>
            }
          })
          .collect_view()
      }}
    </div>
  }
}
