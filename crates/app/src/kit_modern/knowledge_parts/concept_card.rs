use leptos::prelude::*;

use super::translated;
use crate::data::kt_tracked;
use crate::i18n::t;

/// 版式各异的概念卡仍保留各页的定位契约，不按前缀拼接类名。
#[derive(Clone, Copy)]
pub struct ConceptClasses {
  pub grid: &'static str,
  pub card: &'static str,
  pub top: &'static str,
  pub number: &'static str,
  pub en: &'static str,
  pub read: &'static str,
  pub read_value: Option<&'static str>,
}

impl Default for ConceptClasses {
  fn default() -> Self {
    Self {
      grid: "md-knowledge-grid",
      card: "md-knowledge-concept",
      top: "md-knowledge-top",
      number: "md-knowledge-no md-mono",
      en: "md-knowledge-en md-mono",
      read: "md-knowledge-read",
      read_value: None,
    }
  }
}

/// 字形只进标题行；比例尺等正文插槽位于说明和读法键之间。
pub struct ConceptCardData {
  pub no: String,
  pub en: &'static str,
  pub read_label: Option<&'static str>,
  pub read: &'static str,
  pub tone: Option<&'static str>,
  pub glyph: Option<AnyView>,
  pub content: Option<AnyView>,
}

/// 术语、说明始终来自知识库；极化板的英文小标与读法键来自界面词典。
#[component]
pub fn ModernConceptCard(
  classes: ConceptClasses,
  data: ConceptCardData,
  term: &'static str,
  text: &'static str,
  #[prop(optional_no_strip)] read_label_class: Option<&'static str>,
  #[prop(optional)] kind: Option<&'static str>,
  #[prop(optional)] i18n_labels: bool,
  /// 读法键走界面词典（`t`）而不是知识库词典：术语与说明仍走知识库，只有读法键是页面派生词条。
  #[prop(optional)]
  read_i18n: bool,
) -> impl IntoView {
  let label_text: fn(&str) -> String = if i18n_labels { t } else { kt_tracked };
  let read_text: fn(&str) -> String = if i18n_labels || read_i18n {
    t
  } else {
    kt_tracked
  };
  let en = if i18n_labels {
    (move || t(data.en)).into_any()
  } else {
    data.en.into_any()
  };
  let read = data.read;
  let key = match data.read_label {
    Some(label) => view! {
      <span class=read_label_class>{move || label_text(label)}</span>
      <b class=classes.read_value>{move || read_text(read)}</b>
    }
    .into_any(),
    None => (move || read_text(read)).into_any(),
  };

  view! {
    <article class=classes.card data-tone=data.tone data-kind=kind>
      <div class=classes.top>
        <span class=classes.number>{data.no}</span>
        <span class=classes.en>{en}</span>
        {data.glyph}
      </div>
      <h3>{translated(term)}</h3>
      <p>{translated(text)}</p>
      {data.content}
      <div class=classes.read>{key}</div>
    </article>
  }
}
