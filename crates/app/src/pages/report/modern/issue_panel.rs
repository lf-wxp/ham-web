//! 03 签发：先写清卡片包含什么、范围、文件名与当前统计范围，再给整页唯一的实心橙按钮。
//!
//! 导出仍走现有 `render_report_card` + `download`；失败弹现有 Toast。
//! 空报告也可以导出（数值显示为 0，不禁用按钮）：空态说明由封面导语与 02 脚注各写一次，
//! 这里不再重复第三遍。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::share_score::{LOG_READING_COUNT, ReportData, STUDY_READING_COUNT};
use crate::ui::{Button, Size, TextValue, Variant};

/// 03 签发。
#[component]
pub(super) fn ReportIssue(
  report: Memo<ReportData>,
  /// 当前统计范围的展示名（「全部」为 `None`）：父模块派生一次，这里不重复算。
  scope_name: Signal<Option<String>>,
  export: Callback<()>,
) -> impl IntoView {
  // 条数是常量：菜单里只换语言，不换数字，先算成串，避免每次重渲染各建两个 String。
  let study_readings = STUDY_READING_COUNT.to_string();
  let log_readings = LOG_READING_COUNT.to_string();

  view! {
    <ModernPanel
      title=TextValue::i18n("learning.report-issue-title")
      meta=TextValue::i18n("learning.weekly-share-meta")
    >
      <div class="md-report-issue-body">
        <dl class="md-report-spec">
          <div>
            <dt>{move || t("learning.report-card-contents-label")}</dt>
            <dd>
              {move || {
                tf("learning.report-card-contents", &[&study_readings, &log_readings])
              }}
            </dd>
          </div>
          <div>
            <dt>{move || t("learning.report-range-label")}</dt>
            <dd>{move || t(report.get().range)}</dd>
          </div>
          <div>
            <dt>{move || t("learning.report-file")}</dt>
            <dd class="md-report-file">"study-report.png"</dd>
          </div>
        </dl>
        <div class="md-report-issue-actions">
          <Button
            variant=Variant::Default
            size=Size::Default
            class="md-report-export"
            on_click=Callback::new(move |_| export.run(()))
          >
            {move || t("learning.export-report-png")}
          </Button>
          <p class="md-report-issue-note">
            {move || {
              let name = scope_name.get().unwrap_or_else(|| t("exam.all"));
              tf("learning.report-scope-current", &[&name])
            }}
          </p>
          <p class="md-report-issue-note">{move || t("learning.the-report-is-generated")}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
