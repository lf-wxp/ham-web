//! QSL 卡式读数卡（设计板 `F.qsl` / `.s9-qsl`）：一枚拱形标记 + 呼号 / 成就代号 + 日期与说明。
//!
//! 与 [`md-ach`](crate::pages::achievements) 的完整成就卡分工：这里的卡片只有三行，
//! 用来在「学习统计」「通联日志」这类页面上铺 3×2 的小墙，完整成就墙仍走成就页。
//! 已达成用金色描边（设计板只给金色描边这一枚记号，不铺底色、不加角标）。

use leptos::prelude::*;

/// 一张 QSL 卡。
#[component]
pub fn ModernQslCard(
  /// 呼号 / 成就代号（未达成传 `—`）。
  #[prop(into)]
  call: Signal<String>,
  /// 日期或状态（`2026-11-04` / `未解锁`）。
  #[prop(into)]
  date: Signal<String>,
  /// 一行说明（成就名、奖状名）。
  #[prop(into)]
  label: Signal<String>,
  /// 是否已达成：金色描边。
  #[prop(optional)]
  earned: bool,
) -> impl IntoView {
  view! {
    <div class="md-qsl-card" data-earned=earned.to_string()>
      <div class="md-qsl-mark" aria-hidden="true"></div>
      <span class="md-qsl-call">{move || call.get()}</span>
      <span class="md-qsl-meta md-label">
        {move || format!("{} · {}", date.get(), label.get())}
      </span>
    </div>
  }
}
