//! 现代风 A/B/C 类操作证权限页：页头 → 操作证阶梯 → 波段权限 → 备考要点 → 溯源。

use leptos::prelude::*;

use super::bands::BandPanel;
use super::head::LicenseHead;
use super::ladder::ClassLadder;
use super::notes::ExamNotes;
use crate::kit_modern::ModernProvenance;

#[component]
pub(crate) fn ModernLicenseClassesPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-lc-page">
        <LicenseHead />
        <ClassLadder />
        <BandPanel />
        <ExamNotes />
        <ModernProvenance domain="license-classes" />
      </div>
    </div>
  }
}
