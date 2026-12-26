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
) -> impl IntoView {
  let flagged = boundary.is_some().then_some("1");
  view! {
    <li class=classes.row data-tone=tone data-boundary=flagged>
      <span class=classes.number>{no}</span>
      <div class=classes.main>
        <div class=classes.top>
          <span class=classes.tag>{move || label_text(tag)}</span>
          {boundary}
        </div>
        <p>{translated(text)}</p>
      </div>
      <span class=classes.key>{move || label_text(read)}</span>
    </li>
  }
}
