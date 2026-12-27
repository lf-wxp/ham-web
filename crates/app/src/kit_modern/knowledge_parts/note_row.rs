use leptos::prelude::*;

use super::translated;

#[derive(Clone, Copy)]
pub struct KeyedTipClasses {
  pub row: &'static str,
  pub number: &'static str,
  pub main: &'static str,
  pub top: &'static str,
  pub tag: &'static str,
  pub key: &'static str,
}

/// 仪器旁的要点台账：标签位于正文上方，读法键单独对齐，保留页面的领域编号。
///
/// `detail` 插在标签行与正文 `<p>` 之间（公式表达式 / TeX 源这类补充），`after` 插在
/// 正文下方（实例对照）；两个插槽都不传时 DOM 与旧版一致。`row_id` / `row_kind` 输出成
/// `data-id` / `data-kind`，供页面样式与 e2e 定位。
#[component]
pub fn ModernKeyedTip(
  classes: KeyedTipClasses,
  #[prop(into)] no: String,
  tone: &'static str,
  text: &'static str,
  tag: &'static str,
  read: &'static str,
  label_text: fn(&str) -> String,
  #[prop(optional_no_strip)] boundary: Option<AnyView>,
  #[prop(optional_no_strip)] detail: Option<AnyView>,
  #[prop(optional_no_strip)] after: Option<AnyView>,
  #[prop(optional, into)] row_id: Option<String>,
  #[prop(optional, into)] row_kind: Option<String>,
) -> impl IntoView {
  let flagged = boundary.is_some().then_some("1");
  view! {
    <li
      class=classes.row
      data-tone=tone
      data-boundary=flagged
      data-id=row_id
      data-kind=row_kind
    >
      <span class=classes.number>{no}</span>
      <div class=classes.main>
        <div class=classes.top>
          <span class=classes.tag>{move || label_text(tag)}</span>
          {boundary}
        </div>
        {detail}
        <p>{translated(text)}</p>
        {after}
      </div>
      <span class=classes.key>{move || label_text(read)}</span>
    </li>
  }
}
