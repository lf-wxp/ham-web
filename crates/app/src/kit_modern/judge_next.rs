//! 判读练习的「下一题」按钮（设计板判定带右端）：答前可跳过，答后升为唯一实心主行动。
//!
//! 与 `ModernJudgeFeedback` / `ModernJudgeScores` 配合使用：放在判定带 `children` 里
//! （live region 外），`answered` 为真时切到 `Variant::Default`，调用方把 `node_ref`
//! 交给答后焦点编排。

use leptos::html;
use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Button, Size, Variant};

/// 判读「下一题」按钮。
#[component]
pub fn ModernJudgeNext(
  /// 是否已作答。
  #[prop(into)]
  answered: Signal<bool>,
  /// 波段换算台的跳过动作使用描边按钮。
  #[prop(default = Variant::Ghost)]
  idle_variant: Variant,
  #[prop(default = Size::Sm)] size: Size,
  #[prop(optional)] arrow: bool,
  /// 按钮引用（答后焦点落点）。
  node_ref: NodeRef<html::Button>,
  /// 点击回调。
  on_click: Callback<()>,
) -> impl IntoView {
  move || {
    let variant = if answered.get() {
      Variant::Default
    } else {
      idle_variant
    };
    view! {
      <Button node_ref=node_ref variant=variant size=size arrow=arrow on_click=on_click>
        {move || t("exam.next")}
      </Button>
    }
  }
}
