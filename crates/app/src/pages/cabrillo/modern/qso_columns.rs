//! QSO 行的 11 列令牌：一个 `<ol>`，列序与 `contest::cabrillo` 的 QSO 行一致。

use ham_web_core::cabrillo::CABRILLO_QSO_COLUMNS;
use leptos::prelude::*;

use super::labels::qso_cols_aria_text;
use super::qso_col::CbQsoCol;

#[component]
pub(super) fn CbQsoColumns() -> impl IntoView {
  view! {
    <ol class="md-cb-cols" aria-label=qso_cols_aria_text>
      {CABRILLO_QSO_COLUMNS
        .iter()
        .map(|column| view! { <CbQsoCol column=*column /> })
        .collect_view()}
    </ol>
  }
}
