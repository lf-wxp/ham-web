//! 学习报告（像素风）：保留原来的「六张学习卡 + 统计范围 + 两张通联卡 + 导出卡」版式。
//!
//! 数据来源与导出口径由父模块准备一次；这里只做视图，八项读数在进入页面时取一次快照。

use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::i18n::{t, tf, tp};
use crate::pages::log::{LogEntry, StatsScopeSelect};
use crate::share_score::ReportData;
use crate::ui::{Button, Size, Variant};

/// 像素风学习报告页。
#[component]
pub(super) fn PixelReport(
  report: Memo<ReportData>,
  scope: RwSignal<String>,
  scoped: Memo<Vec<LogEntry>>,
  export: Callback<()>,
) -> impl IntoView {
  let data = report.get_untracked();

  let stat = |label: &'static str, value: String| {
    view! {
      <div class=crate::kit::card_class_with("p-4 text-center")>
        <div class=crate::kit::stat_class()>{value}</div>
        <div class="mt-0.5 text-xs text-muted-foreground">{move || t(label)}</div>
      </div>
    }
  };

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=Signal::derive(move || t("learning.study-report"))
        subtitle=Signal::derive(move || t("learning.local-data-summary-export"))
      />
      <PageContainer>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stat("learning.answered-total", data.answered.to_string())}
          {move || stat("learning.accuracy", tf("common.percent", &[&data.correct_rate.to_string()]))}
          {move || stat("learning.day-streak", tp("common.days", data.streak, &[&data.streak.to_string()]))}
          {stat("exam.current-mistakes", data.mistakes.to_string())}
          {stat("learning.bookmarks", data.bookmarks.to_string())}
          {stat("exam.achievement-unlocked", data.achievements.to_string())}
        </div>

        <StatsScopeSelect scope=scope count=Signal::derive(move || scoped.with(Vec::len)) />
        <div class="grid grid-cols-2 gap-3">
          {move || stat("learning.qsos", report.get().log_count.to_string())}
          {move || stat("log.dxcc-entities", report.get().dxcc_count.to_string())}
        </div>

        <section class=crate::kit::card_pad_class()>
          <Button
            variant=Variant::Default
            size=Size::Default
            class="w-full"
            on_click=Callback::new(move |_| export.run(()))
          >
            {move || t("learning.export-report-png")}
          </Button>
          <p class="mt-3 text-xs text-muted-foreground">
            {move || t("learning.the-report-is-generated")}
          </p>
        </section>
      </PageContainer>
    </div>
  }
}
