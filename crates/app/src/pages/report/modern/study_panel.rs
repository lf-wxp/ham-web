//! 01 学习读数（累计）：三个主读数（作答 / 正确率 / 连续打卡）+ 三个存量读数
//! （当前错题 / 收藏 / 成就），共用一块面板与一组 1px 分隔线。
//!
//! 主读数 40px、次读数 24px，都走 `ModernReadoutRow` 的 `band` + `emphasis`；
//! 正确率格的量条挂在读数格的 `extra` 插槽里，无作答时留空轨道并写「—」。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{
  ModernPanel, ModernPanelFoot, ModernReadoutRow, ModernScaleMeter, PanelFootStyle,
  ReadoutEmphasis, ReadoutItem,
};
use crate::share_score::ReportData;
use crate::ui::TextValue;
use crate::ui::intl::counted_unit;

/// 01 学习读数。
///
/// 六项读数是累计快照（页面进入时读一次，见 `pages/report.rs`），统计范围只影响 02，
/// 所以这里全部取静态值：空态的「—」、单位词形与数值来自同一份 `d`，不会各读各的。
#[component]
pub(super) fn ReportStudy(report: Memo<ReportData>) -> impl IntoView {
  let d = report.get_untracked();
  let has_answers = d.answered > 0;
  let streak = u32::try_from(d.streak).unwrap_or(u32::MAX);
  let rate = f64::from(d.correct_rate);

  let primary = vec![
    ReadoutItem::new(
      TextValue::i18n("learning.answered-total"),
      d.answered.to_string(),
      counted_unit("common.questions", d.answered),
    )
    .kpi("answered"),
    ReadoutItem::new(
      TextValue::i18n("learning.accuracy"),
      // 无作答时写 `—`：`0%` 会被读成「一题没对」，而这里其实是「还没练过」。
      if has_answers {
        d.correct_rate.to_string()
      } else {
        "—".to_owned()
      },
      if has_answers { "%" } else { "" },
    )
    .kpi("accuracy")
    .extra(ViewFn::from(move || {
      view! {
        <ModernScaleMeter value=rate />
        {(!has_answers)
          .then(|| view! { <span class="md-report-meter-hint">{move || t("learning.report-accuracy-empty")}</span> })}
      }
    })),
    ReadoutItem::new(
      TextValue::i18n("learning.day-streak"),
      d.streak.to_string(),
      counted_unit("common.days", streak),
    )
    .kpi("streak"),
  ];

  let secondary = vec![
    ReadoutItem::new(
      TextValue::i18n("exam.current-mistakes"),
      d.mistakes.to_string(),
      "",
    )
    .kpi("mistakes"),
    ReadoutItem::new(
      TextValue::i18n("learning.bookmarks"),
      d.bookmarks.to_string(),
      "",
    )
    .kpi("bookmarks"),
    ReadoutItem::new(
      TextValue::i18n("exam.achievement-unlocked"),
      d.achievements.to_string(),
      "",
    )
    .kpi("achievements"),
  ];

  view! {
    <ModernPanel
      title=TextValue::i18n("learning.report-study-title")
      meta=TextValue::i18n("learning.report-study-scope")
      flush=true
      class="md-report-study"
    >
      <div class="md-report-study-body">
        <ModernReadoutRow
          items=primary
          cols=3
          narrow_cols=3
          band=true
          emphasis=ReadoutEmphasis::Primary
        />
        <ModernReadoutRow
          items=secondary
          cols=3
          narrow_cols=3
          band=true
          emphasis=ReadoutEmphasis::Secondary
        />
        <ModernPanelFoot style=PanelFootStyle::Divided>
          {move || t("learning.report-study-note")}
        </ModernPanelFoot>
      </div>
    </ModernPanel>
  }
}
