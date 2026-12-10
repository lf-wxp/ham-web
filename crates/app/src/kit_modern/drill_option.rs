//! 判分选项：复用 `.md-quiz-opt` 的三态（`data-state` idle / right / wrong），
//! 补上练习需要的紧凑密度与「✓ 正确」行尾标记。
//!
//! 正确 / 错误不只靠颜色：答对项在行尾写出「正确」并带勾图标，答错时反馈行写出
//! 「正确答案：…」（页面负责），颜色只是第三条通道。

use leptos::prelude::*;

use crate::cn::cn;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::TextValue;

/// 选项状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum DrillState {
  #[default]
  Idle,
  Right,
  Wrong,
}

/// 判分选项按钮。
#[component]
pub fn ModernDrillOption(
  /// 左侧键位（A / B / C / D）；反向题不传。
  #[prop(optional, into)]
  key: Option<TextValue>,
  #[prop(into)] state: Signal<DrillState>,
  /// 判分后禁用，避免重复点击改分。
  #[prop(optional, into)]
  disabled: Signal<bool>,
  /// 答对时行尾的判定文字（「正确」）。
  #[prop(optional, into)]
  verdict: Option<TextValue>,
  /// 居中等宽排法（选项只放 Q 码时用）。
  #[prop(optional)]
  center: bool,
  #[prop(optional)] on_click: Option<Callback<()>>,
  children: Children,
) -> impl IntoView {
  let class = cn(&[
    "md-quiz-opt md-drill-option",
    if center { "md-drill-option-center" } else { "" },
  ]);
  view! {
    <button
      type="button"
      class=class
      data-state=move || match state.get() {
        DrillState::Idle => "idle",
        DrillState::Right => "right",
        DrillState::Wrong => "wrong",
      }
      disabled=move || disabled.get()
      on:click=move |_| {
        if let Some(cb) = on_click {
          cb.run(());
        }
      }
    >
      {key.map(|k| view! { <span class="md-quiz-key">{move || k.get()}</span> })}
      <span class="md-quiz-text">{children()}</span>
      {move || {
        (state.get() == DrillState::Right)
          .then(|| {
            view! {
              <span class="md-drill-verdict">
                <ModernIcon kind=MIcon::Check />
                {verdict.as_ref().map(|v| v.get())}
              </span>
            }
          })
      }}
    </button>
  }
}
