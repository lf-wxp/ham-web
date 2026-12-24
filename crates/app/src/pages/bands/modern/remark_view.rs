//! 划分行的备注格：普通备注 / 「同上」合并备注 / 空备注（「—」）。

use ham_web_core::bands::{BANDS, Note, Remark};
use leptos::prelude::*;

use super::footnote_ref::FootnoteRef;
use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn RemarkView(
  band_index: usize,
  alloc_index: usize,
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let band = &BANDS[band_index];
  let notes = band.remark_for(alloc_index);
  if notes.is_empty() {
    return view! {
      <span class="md-bd-remark-none" role="img" aria-label=move || t("knowledge.bd-no-remark")>
        "—"
      </span>
    }
    .into_any();
  }
  let merged = band.allocations[alloc_index].remark == Remark::MergedAbove;
  let same = merged.then(|| {
    view! {
      <span class="md-bd-same">{move || t("knowledge.bd-same-above")}</span>
    }
  });
  let items = notes
    .iter()
    .enumerate()
    .map(|(index, note)| {
      let sep = (index > 0).then(|| {
        // 分隔符按语言走共享词条（zh「、」/ en、es ", "），不写死中文顿号。
        view! { <span class="md-bd-sep" aria-hidden="true">{move || t("knowledge.qcode-alias-sep")}</span> }
      });
      let body = match note {
        Note::Text(text) => view! { <span>{translated(text)}</span> }.into_any(),
        Note::Ref(code) => view! { <FootnoteRef code=*code active=active jump=jump /> }.into_any(),
      };
      view! { {sep} {body} }.into_any()
    })
    .collect_view();
  view! { {same} {items} }.into_any()
}
