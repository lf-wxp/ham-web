//! 表单控件的共享基线：尺寸刻度与类名工厂。
//!
//! 所有替代原生元素的控件（[`crate::ui::Input`]、[`crate::ui::Textarea`]、
//! [`crate::ui::SimpleSelect`] …）都走同一条基线，保证边框、圆角、聚焦环、禁用态与
//! 错误态在项目内只有一处定义。

use leptos::prelude::*;

use crate::cn::cn;

/// 表单控件尺寸（区别于按钮的 [`crate::ui::Size`]）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ControlSize {
  /// 紧凑 `h-8`：工具栏筛选这类横向排布、数量密集的场景。
  Sm,
  /// 默认 `h-10`：表单主体。移动端保留 16px 字号，避免 iOS 聚焦时自动放大页面。
  #[default]
  Default,
  /// 大号 `h-12`：触屏优先的主表单（如搜索跳转框）。
  Lg,
}

impl ControlSize {
  /// 尺寸对应的高度 / 字号 / 内边距类名。
  #[must_use]
  pub const fn class(self) -> &'static str {
    match self {
      Self::Sm => "h-8 gap-1.5 px-2.5 text-xs md:text-xs",
      Self::Default => "h-10 px-3 text-base md:text-sm",
      Self::Lg => "h-12 px-4 text-base md:text-base",
    }
  }
}

/// 控件样式基线：凹陷的输入框（`.pxl-field`，见 `style/pixel/controls.css`）。
///
/// 凹陷（左上内阴影）与按钮的凸起相反，一眼能分出「这里可以输入」。悬停描边换主色，
/// 聚焦再套一道断开的虚线框。`aria-invalid` 的红色在 CSS 里排在 hover / focus 之后，
/// 不会被它们盖掉。
pub const CONTROL_BASE: &str = "pxl-field file:text-foreground selection:bg-primary selection:text-primary-foreground px-3 py-1 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm";

/// 生成控件类名：`基线 + 尺寸 + 调用方覆盖`。
///
/// 现代风直接给 `md-input`：它内置高度 / 内距 / 圆角 / 聚焦环，与下拉、按钮同高；
/// 再叠像素的 `h-8` / `px-3` 只会把控件拉回旧尺寸。像素风保持原样。
pub fn control_class(size: ControlSize, extra: &str) -> String {
  if crate::kit::is_modern_at_mount() {
    return cn(&["md-input", extra]);
  }
  cn(&[CONTROL_BASE, size.class(), extra])
}

/// `aria-invalid` 只在错误态出现在 DOM 上。
///
/// Tailwind 的 `aria-invalid:` 变体按属性存在与否命中，因此常态必须是「无此属性」，
/// 不能写成 `aria-invalid="false"`（否则整站输入框都会套上 destructive 描边）。
pub fn invalid_attr(
  invalid: Signal<bool>,
) -> impl Fn() -> Option<&'static str> + Copy + Send + Sync {
  move || invalid.get().then_some("true")
}

/// 控件文案：静态字符串，或跟随语言切换的响应式信号。
///
/// 界面文案由 [`crate::i18n::t`] 按全局语言信号翻译，切语言时只有处在响应式上下文里的
/// 调用才会重算。因此 `placeholder` / `aria_label` 一类属性既要能接静态 `String`，也要能
/// 接 `Signal<String>`：
///
/// - `placeholder = t("exam.search-questions")` —— 静态，够用于不会切语言的文案；
/// - `placeholder = Signal::derive(move || t("exam.search-questions"))` —— 切语言后自动更新。
#[derive(Clone, Debug)]
pub struct TextValue(TextInner);

#[derive(Clone, Debug)]
enum TextInner {
  Static(String),
  Dynamic(Signal<String>),
}

impl TextValue {
  /// 随语言切换的词条：控件自带的默认名（「关闭」「移除」「重试」）用它，别写
  /// `TextValue::from(t(..))` —— 那是挂载时求值一次的静态串，切语言后停在旧语言。
  #[must_use]
  pub fn i18n(key: &'static str) -> Self {
    Self(TextInner::Dynamic(Signal::derive(move || {
      crate::i18n::t(key)
    })))
  }

  /// 取当前文案。
  #[must_use]
  pub fn get(&self) -> String {
    match &self.0 {
      TextInner::Static(s) => s.clone(),
      TextInner::Dynamic(s) => s.get(),
    }
  }

  /// 是否为空（空串的属性一律不渲染，见各组件的 `non_empty` 处理）。
  ///
  /// 各组件在组件体里一次性调用它（决定属性渲不渲染），那里没有响应式观察者；
  /// 用 `untrack` 明确声明「这里不订阅」，否则动态文案会让 debug 构建对每次挂载都报
  /// 「outside a reactive tracking context」。
  #[must_use]
  pub fn is_empty(&self) -> bool {
    untrack(|| self.get().is_empty())
  }
}

impl Default for TextValue {
  fn default() -> Self {
    Self(TextInner::Static(String::new()))
  }
}

impl<'a> From<&'a str> for TextValue {
  fn from(v: &'a str) -> Self {
    Self(TextInner::Static(v.to_owned()))
  }
}

impl From<String> for TextValue {
  fn from(v: String) -> Self {
    Self(TextInner::Static(v))
  }
}

impl From<Signal<String>> for TextValue {
  fn from(v: Signal<String>) -> Self {
    Self(TextInner::Dynamic(v))
  }
}
