//! 分段强度条（设计板 `.s9-bestiary-hp`）：`total` 段里点亮 `filled` 段。
//!
//! 与 `ui::Progress` 的分工：`Progress` 是 0–100 的完成度（40 格仪表条），
//! 这里是「还差几次」的**计数**条 —— 段数就是目标次数（3–5），读屏读
//! 「还差 N 次 / 目标 M 次」，不是百分比。它不替代 `Progress`，也不画第二套进度色：
//! 点亮格取行动橙，空段取表面三档灰。
//!
//! 语义上是**强度表而不是完成度**：满格 = 干扰最强（一次都没答对），越接近掌握越空。
//! `aria-valuenow` 因此等于可见的点亮段数；「还差 N 次」的口径由 `label` 的文字承担。
//!
//! `decorative` 用于永远不变的占位（对战页「结算」面板里还没拿到信号格的空条）：
//! 一条恒为 0 的 `progressbar` 对读屏用户只是噪音，此时整条 `aria-hidden`、不带进度语义。
//!
//! 复用场景：图鉴档案行的干扰强度；任何「集满 N 次才算掌握」的血条 / 连对计数。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 分段强度条。
#[component]
pub fn ModernSegMeter(
  /// 已点亮的段数。
  #[prop(into)]
  filled: Signal<u8>,
  /// 总段数（目标次数）。
  #[prop(into)]
  total: Signal<u8>,
  /// 读屏名称（可见的「还差 N 次」是另一条文字通道）。`decorative` 时不需要。
  #[prop(optional, into)]
  label: Option<TextValue>,
  /// 纯装饰占位：`aria-hidden`，不输出 `role="progressbar"` 与 `aria-value*`。
  #[prop(optional)]
  decorative: bool,
) -> impl IntoView {
  // 段数上限：目标次数由 `target_streak()` 决定（3–5），这里只防越界输入把条撑爆。
  let cells = move || total.get().clamp(1, 8);
  let semantic = !decorative;
  view! {
    <span
      class="md-seg-meter"
      role=semantic.then_some("progressbar")
      aria-hidden=decorative.then_some("true")
      aria-valuemin=semantic.then_some("0")
      // 三个值都取夹取后的 `cells()`：段数被夹到 1–8 时，读屏的 0…max 与实际格子数必须一致。
      aria-valuemax=move || semantic.then(|| cells().to_string())
      aria-valuenow=move || semantic.then(|| filled.get().min(cells()).to_string())
      aria-label=move || if semantic { label.as_ref().map(TextValue::get) } else { None }
    >
      <For each=move || 0..cells() key=|i| *i children=move |i| view! { <i class="md-seg-cell" data-on=move || {
        (i < filled.get()).then_some("true")
      }></i> } />
    </span>
  }
}
