//! 现代风学习报告页：页头 → 封面导语 → 01 学习读数 → 02 通联统计 / 03 签发。
//!
//! 数据由父模块读一次（八项读数 + 导出口径）；页面没有筛选（统计范围在 02 章头）、
//! 没有列表、没有写操作，也不包 `Deferred` —— 首屏就是读数，02 / 03 只有两项读数与
//! 三行签发说明。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::pages::log::LogEntry;
use crate::share_score::ReportData;
use crate::ui::TextValue;

use super::issue_panel::ReportIssue;
use super::lead::ReportLead;
use super::logbook_panel::ReportLogbook;
use super::study_panel::ReportStudy;

/// 现代风学习报告页。
#[component]
pub(crate) fn ModernReport(
  report: Memo<ReportData>,
  scope: RwSignal<String>,
  /// 当前统计范围的展示名（「全部」为 `None`）：父模块派生一次，导语 / 只读范围 / 签发共用。
  scope_name: Signal<Option<String>>,
  scoped: Memo<Vec<LogEntry>>,
  export: Callback<()>,
) -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          kicker=TextValue::i18n("learning.report-kicker")
          title=Signal::derive(move || t("learning.study-report"))
          subtitle=Signal::derive(move || t("learning.local-data-summary-export"))
        />
        <div class="md-report">
          <ReportLead report=report scope_name=scope_name />
          <ReportStudy report=report />
          <div class="md-report-lower">
            <div class="md-report-col">
              <ReportLogbook report=report scope=scope scope_name=scope_name scoped=scoped />
            </div>
            <div class="md-report-col">
              <ReportIssue report=report scope_name=scope_name export=export />
            </div>
          </div>
        </div>
      </div>
    </div>
  }
}
