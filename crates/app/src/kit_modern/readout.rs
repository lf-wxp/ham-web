//! 仪器读数芯片：设计板 `.s9-seven` 的现代风落地（内凹屏底 + 绿色等宽读数）。
//!
//! 与像素风的 `ui::Readout`（点阵七段 SVG）是两套 DOM：那边按像素格画 `<rect>`，
//! 这里是一枚安静的文字芯片。读数本身是真实文本，读屏直接可读，不设 `role="img"`，
//! 也不需要 `aria-label`（设计板口径：七段图形对读屏是一张图，产品版则是真文字）。
//!
//! 复用场景：练习 / 考试页的题号读数、工具页频率读数、仪器面板的 FRQ 值 ——
//! 凡是要把一串等宽数字做成「内凹仪器屏」的地方都用它，不再各写一份 mono + 底色组合。

use leptos::prelude::*;

/// 仪器读数芯片：等宽绿色读数 + 内凹屏底。
///
/// 尺寸取设计板 `.s9-seven--sm` 一档（16px 读数），这是顶栏 / 面板里的通用档；
/// 需要更大读数档时再加尺寸修饰符，不在这里预设。
#[component]
pub fn ModernReadout(
  /// 屏上显示的读数（如 `Q 24/040`）。字面量在调用点拼好（i18n 走调用方的 `tf`）。
  #[prop(into)]
  text: Signal<String>,
) -> impl IntoView {
  view! {
    <span class="md-readout-chip">
      <span class="md-readout-chip-value">{move || text.get()}</span>
    </span>
  }
}
