//! 分色提示块（设计板 `.s9-nec-alert`）：左侧 3px 色轨 + 标题 + 正文。
//!
//! 与 `ErrorState` 分工：那个是「一次操作失败了，要不要重试」；
//! 这里是随页面常驻的**口径说明 / 告警 / 成功提示**（精度偏差、模型假设、
//! 低仰角诊断、导入结果）。语气只换左侧色轨与标题色，正文始终走次要文字色。
//!
//! 颜色只走 token：`info` 蓝、`warn` 金、`danger` 告警红、`success` 绿。
//! 只靠颜色不够 —— 每块都带标题文字，读屏也读得到。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 提示语气。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum CalloutTone {
  /// 说明 / 边界（蓝）。
  #[default]
  Info,
  /// 需要留意但不阻塞（金）。
  Warn,
  /// 出错 / 不可用（红，`role="alert"`）。
  Danger,
  /// 成功（绿）。
  Success,
}

impl CalloutTone {
  const fn as_str(self) -> &'static str {
    match self {
      Self::Info => "info",
      Self::Warn => "warn",
      Self::Danger => "danger",
      Self::Success => "success",
    }
  }
}

/// 分色提示块。
#[component]
pub fn ModernCallout(
  #[prop(optional)] tone: CalloutTone,
  /// 标题（一句话说清这块在讲什么）。
  #[prop(optional, into)]
  title: Option<TextValue>,
  children: Children,
) -> impl IntoView {
  view! {
    <div
      class="md-callout"
      data-tone=tone.as_str()
      role=(tone == CalloutTone::Danger).then_some("alert")
    >
      {title
        .map(|t| {
          view! { <span class="md-callout-title">{move || t.get()}</span> }
        })}
      <span class="md-callout-body">{children()}</span>
    </div>
  }
}
