//! 仪器读数芯片：设计板 `.s9-seven` 的现代风落地（内凹屏底 + 绿色等宽读数）。
//!
//! 与像素风的 `ui::Readout`（点阵七段 SVG）是两套 DOM：那边按像素格画 `<rect>`，
//! 这里是一枚安静的文字芯片。读数本身是真实文本，读屏直接可读，不设 `role="img"`，
//! 也不需要 `aria-label`（设计板口径：七段图形对读屏是一张图，产品版则是真文字）。
//!
//! 复用场景：练习 / 考试页的题号读数、工具页频率读数、仪器面板的 FRQ 值、考试倒计时 ——
//! 凡是要把一串等宽数字做成「内凹仪器屏」的地方都用它，不再各写一份 mono + 底色组合。

use leptos::prelude::*;

/// 读数尺寸。`Sm` 是面板里的通用档（16px），`Lg` 是设计板七段倒计时的档（24px）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ReadoutSize {
  #[default]
  Sm,
  Lg,
}

/// 读数语气：倒计时的三档，与底栏 `ModernExamClock` 同一口径（`Warn` 琥珀、`Danger` 告警红）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ReadoutTone {
  #[default]
  Normal,
  Warn,
  Danger,
}

/// 仪器读数芯片：等宽绿色读数 + 内凹屏底。
#[component]
pub fn ModernReadout(
  /// 屏上显示的读数（如 `Q 24/040`）。字面量在调用点拼好（i18n 走调用方的 `tf`）。
  #[prop(into)]
  text: Signal<String>,
  /// 读数尺寸（默认 `Sm`，16px）。
  #[prop(optional)]
  size: ReadoutSize,
  /// 读数语气（默认 `Normal`，绿色）。是信号：倒计时跨档只换类名，不重建节点。
  #[prop(optional, into)]
  tone: Signal<ReadoutTone>,
) -> impl IntoView {
  let class = move || {
    let size = match size {
      ReadoutSize::Sm => "",
      ReadoutSize::Lg => " md-readout-chip-lg",
    };
    let tone = match tone.get() {
      ReadoutTone::Normal => "",
      ReadoutTone::Warn => " md-readout-chip-warn",
      ReadoutTone::Danger => " md-readout-chip-danger",
    };
    format!("md-readout-chip{size}{tone}")
  };
  view! {
    <span class=class>
      <span class="md-readout-chip-value">{move || text.get()}</span>
    </span>
  }
}
