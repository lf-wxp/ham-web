//! 带单位的参数输入（预设参数、几何参数、电离层虚高这类「一个数 + 一个单位」）。
//!
//! 标签、控件、单位块、错误态的组合只有这一份：`Field` 负责标签与 `for` / `id` 配对，
//! 右侧单位块由 `ui::Input` 的 `unit` 生成（现代风是 `.md-input-addon`，与输入共用一层描边）。
//! 数值右对齐 —— 一列参数纵向扫读时小数点才对得齐。
//!
//! 像素风这几格是带 `min` / `max` 的 `NumberField`；这里换成「输入 + 单位块」后范围约束
//! 不能丢：传 `range` 时，解析不了或越界的值标成错误态（`aria-invalid` + 一行提示），
//! 不去改用户正在敲的文本（半截输入 `1.` 也要能继续敲）。

use leptos::prelude::*;

use crate::ui::{Field, Input, TextValue};

use super::super::in_range;

/// 带单位的参数输入。
#[component]
pub(in crate::pages::nec) fn ParamField(
  /// 标签（译文取值函数：切语言后由信号重新求值）。
  label: fn() -> String,
  /// 与 `Field` 的 `for` 配对。
  id: String,
  value: RwSignal<String>,
  /// 右侧单位块；无量纲的量（相对介电常数）不传。
  #[prop(optional)]
  unit: Option<&'static str>,
  on_change: Callback<String>,
  /// 数值右对齐（默认开；网格方向这类文本值传 `false`）。
  #[prop(default = true)]
  numeric: bool,
  /// 合法范围 `(下限, 上限)`；不传就不校验。
  #[prop(optional)]
  range: Option<(f64, f64)>,
) -> impl IntoView {
  let invalid = Signal::derive(move || range.is_some_and(|r| !in_range(&value.get(), r)));
  let class = if numeric { "text-right" } else { "" };
  // `Input` 的 `unit` 不接 `Option`（带 `strip_option`），无单位时单独走一条分支。
  let control = match unit {
    Some(u) => view! {
      <Input
        id=id.clone()
        value=value
        on_change=on_change
        unit=TextValue::from(u)
        inputmode="decimal"
        class=class
        invalid=invalid
      />
    }
    .into_any(),
    None => view! {
      <Input
        id=id.clone()
        value=value
        on_change=on_change
        inputmode="decimal"
        class=class
        invalid=invalid
      />
    }
    .into_any(),
  };
  view! {
    <Field label=Signal::derive(label) r#for=id invalid=invalid>
      {control}
    </Field>
  }
}
