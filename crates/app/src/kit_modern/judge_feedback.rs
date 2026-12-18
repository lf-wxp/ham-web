//! 判读判定带（设计板 `.s9-rst-feedback`）：判定 + 说明是 live region，右侧放「下一题」。
//!
//! 与 `ModernDrillPanel`（简语速查的紧凑练习卡）的分工：那是自带头尾的整张小练习卡；
//! 这里是练习面板里**答后反馈**这一段独立带：三态（未答 / 答对 / 答错）只换颜色、
//! 图标与文字，不位移；下一题留在 live region 外，避免读屏把按钮文案一并播报。
//!
//! 目前用于 RST 听辨与 RST 测验；呼号前缀 / 字母解释法仍保留各自的 `.md-pfx-feedback` /
//! `.md-phon-feedback` 实现，迁移时再统一替换（不要在文档/注释里声称已经共用）。

use leptos::prelude::*;

use super::{MIcon, ModernIcon};

/// 判定带语气：未答（—）/ 答对 / 答错。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum JudgeTone {
  #[default]
  Idle,
  Right,
  Wrong,
}

impl JudgeTone {
  /// `data-tone` 的取值。
  #[must_use]
  pub const fn attr(self) -> &'static str {
    match self {
      Self::Idle => "idle",
      Self::Right => "right",
      Self::Wrong => "wrong",
    }
  }
}

/// 判读判定带：左侧 live region（判定 + 说明），右侧由调用方放「下一题」。
#[component]
pub fn ModernJudgeFeedback(
  /// 判定语气。
  #[prop(into)]
  tone: Signal<JudgeTone>,
  /// 判定词（「回答正确 / 回答错误」）；空串表示未答，显示 `—` 且对读屏隐藏。
  #[prop(into)]
  verdict: Signal<String>,
  /// 补充说明（正确答案含义 / 未答提示）。
  #[prop(into)]
  detail: Signal<String>,
  children: Children,
) -> impl IntoView {
  view! {
    <div class="md-judge-band" data-tone=move || tone.get().attr()>
      <div class="md-judge-live" role="status" aria-live="polite" aria-atomic="true">
        <span class="md-judge-verdict">
          <span class="md-judge-verdict-icon" data-icon="right" aria-hidden="true">
            <ModernIcon kind=MIcon::Check />
          </span>
          <span class="md-judge-verdict-icon" data-icon="wrong" aria-hidden="true">
            <ModernIcon kind=MIcon::Close />
          </span>
          {move || {
            let text = verdict.get();
            if text.is_empty() {
              view! { <b aria-hidden="true">"—"</b> }.into_any()
            } else {
              view! { <b>{text}</b> }.into_any()
            }
          }}
        </span>
        <span class="md-judge-answer">{move || detail.get()}</span>
      </div>
      <span class="md-judge-next">{children()}</span>
    </div>
  }
}
