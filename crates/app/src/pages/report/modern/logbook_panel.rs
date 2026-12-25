//! 02 通联统计（按统计范围）：范围控件在章头，两项读数并排，脚注写明口径。
//!
//! 范围控件沿用现有 `StatsScopeSelect`：只有多个台站 / 操作员时渲染下拉；
//! 只有一个时显示只读的当前范围（不造禁用下拉）。两项读数挂 `aria-live`，
//! 切范围后读屏能听到新的 QSO / DXCC 值。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{
  ModernPanel, ModernPanelFoot, ModernReadoutRow, PanelFootStyle, ReadoutEmphasis, ReadoutItem,
};
use crate::pages::log::{LogEntry, StatsScopeSelect, has_scope_choices};
use crate::share_score::ReportData;
use crate::ui::TextValue;

/// 02 通联统计。
#[component]
pub(super) fn ReportLogbook(
  report: Memo<ReportData>,
  scope: RwSignal<String>,
  /// 当前统计范围的展示名（「全部」为 `None`）：父模块派生一次，这里不重复算。
  scope_name: Signal<Option<String>>,
  scoped: Memo<Vec<LogEntry>>,
) -> impl IntoView {
  let count = Signal::derive(move || scoped.with(Vec::len));
  let choices = has_scope_choices();

  // 章头右侧：有得选就给现有下拉，没得选就写一行只读的当前范围。
  let actions = ViewFn::from(move || {
    view! {
      <Show
        when=move || choices.get()
        fallback=move || {
          view! {
            <span class="md-report-scope-readonly">
              <span>{move || t("log.stats-scope")}</span>
              <span class="md-report-scope-value">
                {move || scope_name.get().unwrap_or_else(|| t("exam.all"))}
              </span>
            </span>
          }
        }
      >
        <StatsScopeSelect scope=scope count=count />
      </Show>
    }
  });

  let items = vec![
    ReadoutItem::new(
      TextValue::i18n("learning.qsos"),
      TextValue::from(Signal::derive(move || report.get().log_count.to_string())),
      "",
    )
    .kpi("qsos"),
    ReadoutItem::new(
      TextValue::i18n("log.dxcc-entities"),
      TextValue::from(Signal::derive(move || report.get().dxcc_count.to_string())),
      "",
    )
    .kpi("dxcc"),
  ];

  view! {
    <ModernPanel
      title=TextValue::i18n("learning.report-logbook-title")
      actions=actions
      flush=true
      class="md-report-log"
    >
      <div class="md-report-log-body">
        <div aria-live="polite">
          <ModernReadoutRow
            items=items
            cols=2
            narrow_cols=2
            band=true
            emphasis=ReadoutEmphasis::Primary
          />
        </div>
        <ModernPanelFoot style=PanelFootStyle::Divided>
          {move || t("learning.report-log-note")}
          {move || {
            (report.get().log_count == 0)
              .then(|| view! { <span class="md-report-note-extra">{move || t("learning.report-log-empty")}</span> })
          }}
        </ModernPanelFoot>
      </div>
    </ModernPanel>
  }
}
