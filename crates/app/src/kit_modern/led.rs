//! 面板指示灯：一颗 8px 灯珠 + 一段等宽标签（设计板 `F.led`）。
//!
//! 首页首屏的「RX 接收中 / TX 待发射 / S9 合格线」与「今日开台」清单每一行的状态都是它：
//! 同一盏灯，两处各写一份就会在灯珠大小、描边、辉光上悄悄分叉。灯的颜色只有三档语义 ——
//! 蓝 = 接收 / 已完成，橙 = 发射 / 待办，紫 = 提示 / 随时可做 —— 由 [`LedKind`] 决定，
//! 调用方不传颜色。
//!
//! 与规范页展示用的 `.md-led`（7px 小圆点、四档状态色）不是一个东西：那个是状态点，
//! 这个是「面板上的一盏灯」，所以走另一组类名。

use leptos::prelude::*;

/// 灯的语义。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LedKind {
  /// 接收 / 已完成（蓝）。
  Rx,
  /// 发射 / 待办（橙）。
  Tx,
  /// 提示 / 随时可做（紫）。
  Info,
}

impl LedKind {
  const fn as_str(self) -> &'static str {
    match self {
      Self::Rx => "rx",
      Self::Tx => "tx",
      Self::Info => "info",
    }
  }
}

/// 灯珠 + 标签。灯珠是纯装饰（`aria-hidden`），含义由标签文字承担。
///
/// `on` 是点亮状态（默认常亮）：不传时行为与以前完全一致；传了之后 `false` 表现为
/// 灭灯（透明灯珠只留描边，对应设计板 `.s9-led[data-kind='off']` 的暗灯）。
#[component]
pub fn ModernLed(
  kind: LedKind,
  #[prop(optional, into)] on: Option<Signal<bool>>,
  children: Children,
) -> impl IntoView {
  let on = on.unwrap_or_else(|| Signal::stored(true));
  view! {
    <span
      class="md-led-row"
      data-kind=kind.as_str()
      data-off=move || (!on.get()).then_some("1")
    >
      <i class="md-led-dot" aria-hidden="true"></i>
      <span class="md-led-label">{children()}</span>
    </span>
  }
}
