//! 「今日开台」清单的一行：指示灯 + 状态词 → 任务名 → 右对齐的短注 → 箭头（设计板 `.s9-task-row`）。
//!
//! 整行是一个链接，键盘能逐个走到；三行除了文案与灯色没有任何差别，所以只写一份。

use leptos::prelude::*;

use crate::kit_modern::{LedKind, MIcon, ModernIcon, ModernLed};

#[component]
pub(super) fn OnAirRow(
  href: &'static str,
  kind: LedKind,
  /// 灯旁的状态词（已完成 / 待发射 / 随时可做）。
  #[prop(into)]
  state: Signal<String>,
  #[prop(into)] title: Signal<String>,
  /// 右侧的短注（题数 / 条数 / 星数）。
  #[prop(into)]
  meta: Signal<String>,
) -> impl IntoView {
  view! {
    <li>
      <a class="md-onair-row" href=href>
        <ModernLed kind=kind>{move || state.get()}</ModernLed>
        <span class="md-onair-title">{move || title.get()}</span>
        <span class="md-onair-meta">{move || meta.get()}</span>
        // 设计板的箭头是 `chevronRight`；现代风没有单独的右向 chevron，沿用全站做法：
        // 下向 chevron 旋转 -90°（`icons/modern_map.rs` 同口径）。
        <span class="md-onair-go" aria-hidden="true">
          <ModernIcon kind=MIcon::ChevronDown class="-rotate-90" />
        </span>
      </a>
    </li>
  }
}
