//! 按钮组件：[`button_class`] 的组件化封装。
//!
//! 原先页面里到处是 `<button class=button_class(Variant::Outline, Size::Sm, "")>`，
//! 交互细节（禁用态、`type`、点击回调）各写一遍。这里收口成组件，样式仍由
//! [`button_class`] 生成，视觉与既有按钮完全一致。

use leptos::html;
use leptos::prelude::*;

use crate::icons::{Icon, IconKind};

use super::button_decor::{arrow_attr, pixel_lamp, tx_lamp};
use super::control::TextValue;
use super::led::LedTone;
use super::{Size, Variant, button_class};

/// `<button type>`。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ButtonKind {
  #[default]
  Button,
  Submit,
  Reset,
}

impl ButtonKind {
  /// 对应的 `type` 属性值。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Button => "button",
      Self::Submit => "submit",
      Self::Reset => "reset",
    }
  }
}

/// 按钮。
#[component]
pub fn Button(
  #[prop(optional)] variant: Variant,
  #[prop(optional)] size: Size,
  #[prop(optional)] kind: ButtonKind,
  #[prop(optional, into)] disabled: Signal<bool>,
  /// 加载中：显示旋转图标、置 `aria-busy`、并自动禁用，避免重复提交。
  /// 文案保留在按钮里，读屏名字不变，只说「这个控件正忙」。
  #[prop(optional, into)]
  loading: Signal<bool>,
  #[prop(optional, into)] class: String,
  /// 无可见文字时的无障碍名称（图标按钮必填）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  /// 原生 `title`（鼠标悬停提示）。
  #[prop(optional, into)]
  title: Option<TextValue>,
  /// 关联的说明元素 id：**禁用的动作要靠它或 `title` 说清「为什么不能点」**。
  /// 只置灰不解释是既有缺陷里最常见的一条（见 `docs/ui/pixel.md` §8 第 10 条）。
  #[prop(optional, into)]
  aria_describedby: Option<String>,
  /// `aria-expanded`：折叠 / 下拉开关的展开状态（传了才输出该属性）。
  #[prop(optional)]
  aria_expanded: Option<Signal<bool>>,
  /// `aria-pressed`：开关式按钮（标记 / 取消标记）的按下状态（传了才输出该属性）。
  #[prop(optional)]
  aria_pressed: Option<Signal<bool>>,
  /// `aria-controls`：展开面板的 DOM id（与 `aria_expanded` 配套）。
  #[prop(optional, into)]
  aria_controls: Option<TextValue>,
  /// `aria-current`：一组按钮里「当前这个」（答题卡里的当前题、分页的当前页）。传 `true` 才输出
  /// `aria-current="true"`；`false` / 不传不输出该属性。
  #[prop(optional, into)]
  aria_current: Signal<bool>,
  /// 像素风按键里的指示灯（`docs/ui/pixel.md` §3.4）：主操作的「发射键」、带提醒的动作。
  /// `led_on` 决定亮灭；现代风没有指示灯，两个参数都不读。
  #[prop(optional)]
  led: Option<LedTone>,
  #[prop(optional, into)] led_on: Signal<bool>,
  /// 现代风的右端单线箭头（设计板 `kitbase` 的「主操作 ›」）。
  ///
  /// 默认**关闭**：全站 400 多个调用点里长标签很多，默认加箭头会把窄屏的按钮撑宽。
  /// 只给设计板里要箭头的主操作传 `arrow=true`；带图标的按钮不要开（图标 + 箭头会重，
  /// CSS 不再用 `:has()` 自动隐藏 —— `:has()` 不能决定版式，见 `01-base.css` 的箭头注释）。
  /// 像素风不读这个参数。
  #[prop(optional)]
  arrow: bool,
  /// 现代风主按钮左侧的 7px TX 指示灯（设计板 `tx:1`）。像素风走 `led`。
  #[prop(optional)]
  tx: bool,
  /// 规范页的冻结态样张（`hover` / `focus` / `active`）：只输出 `data-demo`，
  /// 由现代风 CSS 复刻对应视觉；运行时控件不传。
  #[prop(optional)]
  demo: Option<&'static str>,
  #[prop(optional, into)] on_click: Option<Callback<()>>,
  #[prop(optional)] node_ref: NodeRef<html::Button>,
  children: Children,
) -> impl IntoView {
  // 像素风的「忙」是琥珀灯闪，不是转圈（电台面板上没有转圈的东西）；现代风照旧转圈。
  let pixel = !crate::kit::is_modern_at_mount();
  let lamp = move || pixel_lamp(led, led_on, loading.get());
  view! {
    <button
      node_ref=node_ref
      type=kind.as_str()
      data-slot="button"
      data-arrow=arrow_attr(arrow)
      data-demo=demo
      class=button_class(variant, size, &class)
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      title=move || title.as_ref().map(TextValue::get)
      aria-describedby=aria_describedby
      aria-expanded=move || aria_expanded.as_ref().map(|s| s.get().to_string())
      aria-pressed=move || aria_pressed.as_ref().map(|s| s.get().to_string())
      aria-controls=move || aria_controls.as_ref().map(TextValue::get)
      aria-current=move || aria_current.get().then_some("true")
      aria-busy=move || loading.get().then_some("true")
      disabled=move || disabled.get() || loading.get()
      on:click=move |_| {
        if let Some(cb) = on_click {
          cb.run(());
        }
      }
    >
      {lamp}
      {move || {
        (!pixel && loading.get())
          .then(|| {
            // 外面包一层 span：`has-[>svg]:px-*` 按「直接子 svg」判断内边距，
            // 直接把 spinner 塞成子 svg 会在加载中把纯文字按钮的左右内边距压窄一档。
            view! {
              <span class="inline-flex shrink-0" aria-hidden="true">
                <Icon kind=IconKind::Loader2 class="size-6 animate-spin" />
              </span>
            }
          })
      }}
      {tx_lamp(tx)}
      {children()}
    </button>
  }
}
