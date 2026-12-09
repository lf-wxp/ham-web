//! 状态徽标（设计板 `.s9-nec-solve`）：一颗状态灯 + 状态词。
//!
//! 求解、同步、上传这类「正在发生 / 已完成 / 失败了」的机器状态都用它：
//! 颜色只是第三通道，文字（`label`）才是读屏与色觉障碍用户的依据。
//! `Info` 会额外给灯珠加一次缓慢脉动（求解中），`prefers-reduced-motion` 下静止。
//!
//! 与 `ModernLed`（RX / TX / Info 三语义的仪器指示灯）不是一回事：
//! 那个是面板上的常亮灯，这个带文字、高度 30px，是「一整枚状态」。
//! 与 `.md-led`（7px 状态点）也不是一回事。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 状态语义。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum StateTone {
  /// 已完成 / 可用（绿）。
  Ok,
  /// 输入已变更 / 待更新（金）。
  Warn,
  /// 正在计算 / 进行中（蓝，灯珠脉动）。
  Info,
  /// 无法求解 / 失败（红）。
  #[default]
  Danger,
}

impl StateTone {
  const fn as_str(self) -> &'static str {
    match self {
      Self::Ok => "ok",
      Self::Warn => "warn",
      Self::Info => "info",
      Self::Danger => "danger",
    }
  }
}

/// 状态徽标：灯 + 文字。
#[component]
pub fn ModernStateBadge(
  /// 状态语义（信号：求解四态切换时只换类名，不重建节点）。
  #[prop(into)]
  tone: Signal<StateTone>,
  /// 状态词（「已求解」这类，必须翻译）。
  #[prop(into)]
  label: TextValue,
) -> impl IntoView {
  view! {
    <span
      class="md-state"
      data-tone=move || tone.get().as_str()
      data-pulse=move || (tone.get() == StateTone::Info).then_some("true")
    >
      <i class="md-state-dot" aria-hidden="true"></i>
      <span>{move || label.get()}</span>
    </span>
  }
}
