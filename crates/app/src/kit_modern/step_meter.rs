//! 离散档位读数（设计板 R 的 5 格 pips / S 的 9 柱 / T 的 9 点）：`total` 格里点亮前 `filled` 格。
//!
//! 与 [`ModernSegMeter`](super::ModernSegMeter) 的分工：那个是「集满 N 次」的进度条，
//! 带 `role="progressbar"`；这里是一段报告档位的**静态读数**（几何形状本身区分 R / S / T），
//! 整块 `aria-hidden`，语义由旁边的代码与含义文字承担。不承载可操作性，也不显示播放进度。
//!
//! 复用场景：RST 信号报告的 R 横条（Pip）/ S 竖梯（Bar）/ T 竖梯（Dot）；
//! 任何「N 档里第 M 档」的离散读数（等级、档位、刻度）都可直接复用。

use leptos::prelude::*;

use crate::cn::cn;

/// 读数形状：短横条（pips）/ 竖柱（bars）/ 圆点（dots）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum StepShape {
  /// 横向短条（R 的 5 格，容器宽度内均分）。
  #[default]
  Pip,
  /// 竖向短柱（S 的 9 柱）。
  Bar,
  /// 圆点（T 的 9 点）。
  Dot,
}

impl StepShape {
  /// 对应的 CSS 变体类。
  #[must_use]
  pub const fn class(self) -> &'static str {
    match self {
      Self::Pip => "md-step-meter--pip",
      Self::Bar => "md-step-meter--bar",
      Self::Dot => "md-step-meter--dot",
    }
  }
}

/// 离散档位读数。
#[component]
pub fn ModernStepMeter(
  /// 点亮的格数（从第 1 格起算）。
  #[prop(into)]
  filled: Signal<u8>,
  /// 总格数（1–16；越界按 16 收口，避免异常输入把格子撑爆）。
  #[prop(into)]
  total: Signal<u8>,
  /// 形状。
  #[prop(optional)]
  shape: StepShape,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  view! {
    <span
      class=cn(&["md-step-meter", shape.class(), &class])
      aria-hidden="true"
    >
      {move || {
        let count = total.get().clamp(1, 16);
        let lit = filled.get();
        (0..count)
          .map(|i| view! { <i data-on=(i < lit).then_some("true")></i> })
          .collect_view()
      }}
    </span>
  }
}
