//! 通联日志（现代风）：按设计板 `docs/design/modern/s9/src/pages/log.js` 的顺序落地。
//!
//! 页头右侧是「导出 ADIF / 导出 CSV」两个动作，页头下方是工具条（打印标签 / 导入 /
//! 同步 QSL / 批量标记 LoTW）；首屏以下是录入表单与派生统计，全部包在 `Deferred` 里，
//! 新页面第一帧画出来之后再挂载。数据一律来自 `LogStore`，页面上没有示意读数。

use leptos::prelude::*;

use crate::components::common::Deferred;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, Button, ButtonLink, FileInput, Size, Variant};

use super::super::form_state::LogFormState;
use super::super::qsl_sync_dialog::QslSyncDialog;
use super::super::{LogEntry, Logbook, StationBook};
use super::activation_panel::ModernActivationPanel;
use super::awards_panel::ModernAwardsPanel;
use super::distribution_panel::ModernDistributionPanel;
use super::entities_panel::ModernEntitiesPanel;
use super::entry_panel::ModernEntryPanel;
use super::grid_panel::ModernGridPanel;
use super::health_panel::ModernHealthPanel;
use super::overview_panel::ModernLogOverview;
use super::pending_panel::ModernPendingPanel;
use super::qsl_panel::ModernQslPanel;
use super::qso_panel::ModernQsoPanel;
use super::station_panel::ModernStationPanel;

#[component]
pub(crate) fn ModernLogPage(
  logbook: RwSignal<Logbook>,
  book: RwSignal<StationBook>,
  form: LogFormState,
  editing: RwSignal<Option<u64>>,
  qsl_open: RwSignal<bool>,
  on_save: Callback<()>,
  on_edit: Callback<LogEntry>,
  on_remove: Callback<u64>,
  on_clear: Callback<()>,
  on_export_adif: Callback<()>,
  on_export_csv: Callback<()>,
  on_import: Callback<Vec<web_sys::File>>,
  on_mark_lotw: Callback<()>,
  on_save_station: Callback<()>,
  /// 从 URL 读取的初始搜索词（如 DXCC 地图点击实体后按实体名过滤）。
  #[prop(optional, into)]
  initial_query: String,
) -> impl IntoView {
  // 还没标成「已上传 LoTW」的条数：按钮上的计数，也就是这次批量标记的作用范围。
  let pending_lotw =
    Memo::new(move |_| logbook.with(|lb| lb.entries.iter().filter(|e| !e.lotw_sent).count()));
  let show_all_pending = RwSignal::new(false);

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          title=Signal::derive(move || t("shell.logbook"))
          subtitle=Signal::derive(move || t("log.log-utc-desc"))
          badge=ViewFn::from(|| {
            view! {
              <div class="flex flex-wrap items-center gap-2">
                <Badge tone=BadgeTone::Accent>{move || t("log.page-tag")}</Badge>
                <Badge>{move || t("log.page-tag-local")}</Badge>
              </div>
            }
          })
          actions=ViewFn::from(move || {
            view! {
              <Button
                variant=Variant::Default
                tx=true
                on_click=on_export_adif
              >
                {move || t("log.export-adif")}
              </Button>
              <Button variant=Variant::Secondary on_click=on_export_csv>
                {move || t("log.export-csv")}
              </Button>
            }
          })
        >
          <div class="flex flex-wrap items-center gap-1.5">
            <ButtonLink href="/qsl-labels" variant=Variant::Secondary size=Size::Sm>
              {move || t("log.print-qsl-labels")}
            </ButtonLink>
            <FileInput
              accept=".adi,.adif,.txt"
              label=Signal::derive(move || t("log.import-adif"))
              variant=Variant::Secondary
              size=Size::Sm
              on_files=on_import
            />
            <Button
              variant=Variant::Secondary
              size=Size::Sm
              on_click=Callback::new(move |_| qsl_open.set(true))
            >
              {move || t("log.sync-qsl")}
            </Button>
            <Button
              variant=Variant::Secondary
              size=Size::Sm
              disabled=Signal::derive(move || pending_lotw.get() == 0)
              on_click=on_mark_lotw
            >
              {move || tf("log.mark-lotw-uploaded", &[&pending_lotw.get().to_string()])}
            </Button>
            <p class="md-muted md-sm min-w-0">{move || t("log.toolbar-note")}</p>
          </div>
        </ModernPageHead>

        <div class="flex flex-col gap-4">
          <ModernLogOverview />
          <ModernQsoPanel
            logbook=logbook
            on_edit=on_edit
            on_remove=on_remove
            on_clear=on_clear
            initial_query=initial_query.clone()
          />
          <div class="md-cols-3">
            <ModernStationPanel book=book logbook=logbook on_save=on_save_station />
            <ModernQslPanel on_sync=Callback::new(move |_| qsl_open.set(true)) />
            // 体检要把整本日志逐条查一遍，面板在三栏里最长的一块，首帧之后再挂。
            <Deferred min_height="8rem">
              <ModernHealthPanel />
            </Deferred>
          </div>

          // 以下都在首屏之下：首帧之后再挂。占位高度取各块的常见实测下限。
          <Deferred min_height="26rem">
            <ModernEntryPanel
              form=form
              logbook=logbook
              book=book
              editing=editing
              on_save=on_save
            />
          </Deferred>

          <div class="md-cols-7-5">
            <Deferred min_height="9rem">
              <ModernDistributionPanel />
            </Deferred>
            <Deferred min_height="19rem">
              <ModernActivationPanel />
            </Deferred>
          </div>

          <Deferred min_height="20rem">
            <ModernAwardsPanel />
          </Deferred>

          <div class="md-cols-2">
            <Deferred min_height="8rem">
              <ModernEntitiesPanel />
            </Deferred>
            <Deferred min_height="8rem">
              <ModernPendingPanel show_all=show_all_pending />
            </Deferred>
          </div>

          <Deferred min_height="10rem">
            <ModernGridPanel />
          </Deferred>

          <p class="md-footnote">{move || t("log.footnote")}</p>
        </div>

        <QslSyncDialog open=qsl_open />
      </div>
    </div>
  }
}
