//! 现代风多国题库对照页：页头 → 对照矩阵 → 体系档案 → 数字口径 → 溯源。

use leptos::prelude::*;

use super::discipline::DisciplinePanel;
use super::dossiers::DossierPanel;
use super::head::ExamComparisonHead;
use super::matrix::MatrixPanel;
use crate::kit_modern::ModernProvenance;

#[component]
pub(crate) fn ModernExamComparison() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-ec-page">
        <ExamComparisonHead />
        <MatrixPanel />
        <DossierPanel />
        <DisciplinePanel />
        <ModernProvenance domain="exam-comparison" />
      </div>
    </div>
  }
}
