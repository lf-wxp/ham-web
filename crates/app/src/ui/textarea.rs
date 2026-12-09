//! 多行文本域：替代原生 `<textarea>`（笔记编辑、ADIF 粘贴框等）。

use leptos::html;
use leptos::prelude::*;

use crate::cn::cn;

use super::control::{CONTROL_BASE, TextValue, invalid_attr};

/// 多行文本域。
#[component]
pub fn Textarea(
  /// 当前值（受控）。
  #[prop(into)]
  value: Signal<String>,
  /// 每次输入后的新值。
  on_change: Callback<String>,
  /// 初始可见行数（同时作为最小高度）。默认 2 行 = 设计板 `s9-textarea` 的 72px 下限。
  #[prop(optional, default = 2)]
  rows: u32,
  /// 随内容自动增高（去掉内部滚动条，用于笔记一类不定长输入）。
  #[prop(optional)]
  auto_resize: bool,
  #[prop(optional, into)] placeholder: Option<TextValue>,
  /// 无可见标签时的无障碍名称。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  #[prop(optional, into)] id: Option<String>,
  #[prop(optional, into)] name: Option<String>,
  /// 与 [`super::Input`] 同名同义。填令牌、密钥这类内容时要设 `off`，免得浏览器记住或联想。
  #[prop(optional, into)]
  autocomplete: Option<String>,
  #[prop(optional, into)] autocapitalize: Option<String>,
  /// `"false"` 关掉拼写检查。Chrome 的增强拼写检查会把文本框内容发给服务商，令牌不该经过它。
  #[prop(optional, into)]
  spellcheck: Option<String>,
  #[prop(optional, into)] disabled: Signal<bool>,
  #[prop(optional, into)] readonly: Signal<bool>,
  /// 错误态。
  #[prop(optional, into)]
  invalid: Signal<bool>,
  #[prop(optional)] autofocus: bool,
  #[prop(optional, into)] class: String,
  #[prop(optional)] node_ref: NodeRef<html::Textarea>,
) -> impl IntoView {
  // 没有前缀 / 后缀插槽，不需要外包裹层；`py-2` 覆盖基线的 `py-1`，
  // `min-h` 只在自动增高时接管（否则交给 `rows`）。
  // 现代风换成 `md-textarea`（自带描边 / 圆角 / 内距 / 字号），不再继承像素的多行输入外观。
  let class = cn(&[
    if crate::kit::is_modern_at_mount() {
      "md-textarea"
    } else {
      CONTROL_BASE
    },
    "resize-y py-2 leading-relaxed",
    if auto_resize {
      "resize-none overflow-hidden"
    } else {
      ""
    },
    &class,
  ]);

  // `Field` 的下发（说明 / 错误 id、必填、错误的显示时机），与 `Input` 同一套契约。
  let field_a11y = use_context::<super::field::FieldA11y>();
  let invalid = match field_a11y {
    Some(a) => a.invalid_for(invalid),
    None => invalid,
  };
  let describedby = move || super::field::FieldA11y::describedby_attr(field_a11y, None);

  if auto_resize {
    let resize = move |el: web_sys::HtmlTextAreaElement| {
      let style = web_sys::HtmlElement::style(&el);
      let _ = style.set_property("height", "auto");
      let h = el.scroll_height();
      let _ = style.set_property("height", &format!("{h}px"));
    };
    let sync = node_ref;
    Effect::new(move |_| {
      let _ = value.get();
      if let Some(el) = sync.get() {
        resize(el);
      }
    });
    // 首次也要对齐一次：effect 可能早于元素挂载执行，那时 `scroll_height` 还是 0。
    node_ref.on_load(resize);
  }

  view! {
    <textarea
      node_ref=node_ref
      data-slot="textarea"
      id=id
      name=name
      autocomplete=autocomplete
      autocapitalize=autocapitalize
      spellcheck=spellcheck
      rows=rows
      placeholder=move || placeholder.as_ref().map(TextValue::get)
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      aria-describedby=describedby
      aria-required=move || {
        field_a11y.map(|a| a.required.get()).unwrap_or(false).then_some("true")
      }
      aria-invalid=invalid_attr(invalid)
      autofocus=autofocus
      disabled=move || disabled.get()
      readonly=move || readonly.get()
      class=class
      prop:value=move || value.get()
      on:input=move |e| on_change.run(event_target_value(&e))
      on:blur=move |_| {
        if let Some(a) = field_a11y {
          let _ = a.mark_touched.try_run(());
        }
      }
    ></textarea>
  }
}
