use crate::components::common::{Deferred, PageContainer, PageHeader};
use crate::ui::{Button, ButtonLink, FileInput, Size, Variant};
use crate::util::download_text;
use crate::util::set_title;
use ham_web_core::adif::parse_adif;
use ham_web_core::logbook::{export_adif, export_csv};
use ham_web_core::qsl_sync::QslFlag;
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_query_map;

use super::activation_export_panel::ActivationExportPanel;
use super::entry_form::EntryForm;
use super::entry_list::EntryList;
use super::form_state::LogFormState;
use super::log_health_panel::LogHealthPanel;
use super::log_stats_panel::LogStatsPanel;
use super::qsl_image;
use super::qsl_sync_dialog::QslSyncDialog;
use super::qso_audio;
use super::station_panel::StationPanel;
use super::{LogEntry, Logbook, use_log_store, utc_today};
use crate::i18n::{t, tf, tp};

#[component]
pub fn LogPage() -> impl IntoView {
  set_title("shell.logbook");

  let store = use_log_store();
  let logbook = store.logbook;
  let book = store.station;
  // 从 URL 读取初始搜索词（如 DXCC 地图点击实体后按实体名过滤）。
  let initial_query = use_query_map().get_untracked().get("q");
  let editing = RwSignal::new(None::<u64>);
  let form = LogFormState::new();
  let qsl_open = RwSignal::new(false);

  let reset_form = move || {
    form.reset();
    editing.set(None);
  };

  let save = move || {
    if form.callsign.get().trim().is_empty() {
      return;
    }
    if let Some(id) = editing.get() {
      logbook.update(|l| {
        if let Some(e) = l.entries.iter_mut().find(|e| e.id == id) {
          let mut next = form.build(id, Some(&*e));
          next.fill_location();
          *e = next;
        }
      });
    } else {
      // 表单里选了归属台站就用它，没选（0）落到当前台站。
      let active = book.with_untracked(|b| b.active().id);
      logbook.update(|l| {
        let mut next = form.build(l.next_id(), None);
        next.fill_location();
        if next.station_id == 0 {
          next.station_id = active;
        }
        l.entries.push(next);
      });
    }
    store.persist();
    reset_form();
  };

  let edit = move |e: LogEntry| {
    if form.load(&e) {
      form.show_more.set(true);
    }
    editing.set(Some(e.id));
  };

  // 单条删除也问一句：误点一次就永久丢一条通联（含它的 QSL 影像），没有第二次机会。
  let remove = move |id: u64| {
    crate::ui::confirm(
      t("log.delete-this-qso"),
      t("log.delete-this-qso-hint"),
      t("log.delete"),
      crate::ui::ConfirmTone::Danger,
      Callback::new(move |_| {
        logbook.update(|l| l.entries.retain(|e| e.id != id));
        // 影像与 id 绑定，而 `next_id()` 会复用 id —— 一并清掉，别让新通联挂上旧扫描件。
        qsl_image::purge(store, &[id]);
        qso_audio::purge(&[id]);
        store.persist();
        crate::ui::push_success(t("log.qso-deleted"));
      }),
    );
  };

  let clear = move || {
    let n = logbook.with_untracked(|l| l.entries.len());
    if n == 0 {
      return;
    }
    crate::ui::confirm(
      tp("log.clear-all-qso-records", n, &[&n.to_string()]),
      "",
      t("log.clear-all"),
      crate::ui::ConfirmTone::Danger,
      Callback::new(move |_| {
        let ids: Vec<u64> = logbook.with_untracked(|l| l.entries.iter().map(|e| e.id).collect());
        logbook.set(Logbook::default());
        qsl_image::purge(store, &ids);
        qso_audio::purge(&ids);
        store.persist();
        crate::ui::push_success(t("log.clear-all-done"));
      }),
    );
  };

  let export = move || {
    let content = export_adif(&logbook.get_untracked().entries, &book.get_untracked());
    download_text(
      &format!("logbook-{}.adi", utc_today()),
      &content,
      "text/plain",
    );
    crate::ui::push_success(t("log.adif-exported-with-lotw"));
  };

  let export_csv_btn = move || {
    let content = export_csv(&logbook.get_untracked().entries, &book.get_untracked());
    download_text(
      &format!("logbook-{}.csv", utc_today()),
      &content,
      "text/csv",
    );
  };

  let save_station_btn = Callback::new(move |()| {
    store.persist_station();
    crate::ui::push_success(t("log.station-info-saved"));
  });

  // 导入 ADIF：`FileInput` 直接把选中的文件交过来（一次一个，多选忽略其余）；
  // 「读完清空 input」由组件负责，选同一个文件能重复触发。
  let import_adif = Callback::new(move |files: Vec<web_sys::File>| {
    let Some(file) = files.into_iter().next() else {
      return;
    };
    spawn_local(async move {
      let Some(text) = crate::util::read_file_text(&file).await else {
        // 读失败必须出声：静默返回会被当成「导入了 0 条」。
        crate::ui::push_error(t("common.file-read-failed"));
        return;
      };
      // `None` = 备份 / 恢复进行中（`import` 已提示用户），没有导入结果可报。
      let Some((added, dupes)) = store.import(parse_adif(&text)) else {
        return;
      };
      let msg = if dupes > 0 {
        // 两个可数名词，且西语的过去分词要跟着各自变形 —— 整段放进内层片段各自 `tp`。
        // 内层「已导入 N 条记录」直接复用外层那条 key：语义完全相同，多一条同义 key
        // 只会让中文反向索引撞车（同一句中文只能映射到一个 key）。
        tf(
          "log.imported-records-skipped-duplicates",
          &[
            &tp("log.imported-records", added, &[&added.to_string()]),
            &tp("log.skipped-n-duplicates", dupes, &[&dupes.to_string()]),
          ],
        )
      } else {
        tp("log.imported-records", added, &[&added.to_string()])
      };
      crate::ui::push_success(msg);
    });
  });

  // 还没标成「已上传 LoTW」的条数：按钮上的计数，也就是这次批量标记的作用范围。
  let pending_lotw =
    Memo::new(move |_| logbook.with(|lb| lb.entries.iter().filter(|e| !e.lotw_sent).count()));

  // LoTW 状态回写的「已上传」那一半：确认由「同步 QSL」按报告回写，这一半只能由用户在
  // 上传成功后自己宣告 —— 我们无法探测 LoTW 端到底收没收到。
  let mark_lotw = Callback::new(move |()| {
    // 范围在弹框那一刻就定下（与 QSL 标签页同一做法）：确认框开着期间新增的通联不在提示的
    // 「N 条」里，就不该被一起标掉；否则文案说 3 条、实际标了 5 条。
    let ids: std::collections::HashSet<u64> = logbook.with_untracked(|lb| {
      lb.entries
        .iter()
        .filter(|e| !e.lotw_sent)
        .map(|e| e.id)
        .collect()
    });
    let n = ids.len();
    if n == 0 {
      return;
    }
    crate::ui::confirm(
      tp("log.mark-these-qsos-as-uploaded", n, &[&n.to_string()]),
      "",
      t("exam.confirm-ok"),
      crate::ui::ConfirmTone::Normal,
      Callback::new(move |_| {
        let mut changed = 0usize;
        logbook.update(|lb| {
          for e in lb
            .entries
            .iter_mut()
            .filter(|e| !e.lotw_sent && ids.contains(&e.id))
          {
            // 复用同步模块的标志位读写：`LOTW_QSL_SENT` 的语义只在一处定义。
            QslFlag::LotwSent.set(e, true);
            changed += 1;
          }
        });
        if changed == 0 {
          return;
        }
        store.persist();
        crate::ui::push_success(tp(
          "log.marked-as-uploaded-lotw",
          changed,
          &[&changed.to_string()],
        ));
      }),
    );
  });

  // 记录列表挂上之前的占位高度：日志为空时列表只是个空态，不占位，免得空页面留白。
  // 取只有一两条记录时的整块高度（标题栏 + 筛选条 + 表头 + 一两行 + 分页）作下限；
  // 列表在页面最底部，条数多了只会往下长，不会推动别的内容。
  let list_placeholder = Signal::derive(move || {
    if logbook.with(|lb| lb.entries.is_empty()) {
      String::new()
    } else {
      "14rem".to_owned()
    }
  });

  let on_save = Callback::new(move |()| save());
  let on_edit = Callback::new(edit);
  let on_remove = Callback::new(remove);
  let on_clear = Callback::new(move |()| clear());

  // 现代风：文章页头 + 胶囊工具条；六个面板仍由各自组件渲染（容器语义由共享工具类的现代取值映射）。
  if crate::kit::is_modern_at_mount() {
    return view! {
      <div class="md-page">
        <crate::kit_modern::ModernPageHead
          title=Signal::derive(move || t("shell.logbook"))
          subtitle=Signal::derive(move || t("log.log-online-saved-locally"))
        />

        <div class="md-glossary-bar">
          <Button variant=Variant::Ghost on_click=Callback::new(move |_| export())>
            {move || t("log.export-adif")}
          </Button>
          <Button variant=Variant::Ghost on_click=Callback::new(move |_| export_csv_btn())>
            {move || t("log.export-csv")}
          </Button>
          <ButtonLink variant=Variant::Ghost href="/qsl-labels">
            {move || t("log.print-qsl-labels")}
          </ButtonLink>
          // 与同排的 ghost 按钮同权重、同高度：`FileInput` 默认会带 `Outline`（像素风那边
          // 整排都是描边按钮，样式一致），搬到现代风就成了整排唯一的药丸（见 `docs/ui/modern.md` §4.1）。
          <FileInput
            accept=".adi,.adif,.txt"
            label=Signal::derive(move || t("log.import-adif"))
            variant=Variant::Ghost
            on_files=import_adif
          />
          <Button variant=Variant::Ghost on_click=Callback::new(move |_| qsl_open.set(true))>
            {move || t("log.sync-qsl")}
          </Button>
          <Button
            variant=Variant::Secondary
            disabled=Signal::derive(move || pending_lotw.get() == 0)
            on_click=Callback::new(move |_| mark_lotw.run(()))
          >
            {move || tf("log.mark-lotw-uploaded", &[&pending_lotw.get().to_string()])}
          </Button>
        </div>

        <div class="flex flex-col gap-5">
          <StationPanel book=book on_save=save_station_btn />
          <LogStatsPanel logbook=logbook book=book />
          // 体检要把整本日志逐条查一遍（重复、时间、子段……），面板在首屏以下：首帧之后再挂。
          // 占位 6rem：面板最矮时（空日志 / 几十条）实测 6.1rem，条数多了只会更高。
          <Deferred min_height="6rem">
            <LogHealthPanel />
          </Deferred>
          <ActivationExportPanel />
          <EntryForm form=form logbook=logbook book=book editing=editing on_save=on_save />
          // 记录列表一页 50 行、每行十几个组件：是本页首帧里最重的一块，又在表单之下。
          // 首帧之后再挂；占位取表格最矮时的实测下限（空日志时列表是个空态，不占位）。
          <Deferred min_height=list_placeholder>
            <EntryList
              logbook=logbook
              on_edit=on_edit
              on_remove=on_remove
              on_clear=on_clear
              initial_query=initial_query.clone().unwrap_or_default()
            />
          </Deferred>
        </div>

        <QslSyncDialog open=qsl_open />
      </div>
    }
    .into_any();
  }

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.logbook")
        subtitle=move || t("log.log-online-saved-locally")
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| export())
            >
              {move || t("log.export-adif")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| export_csv_btn())
            >
              {move || t("log.export-csv")}
            </Button>
            <ButtonLink
              href="/qsl-labels"
              variant=Variant::Outline
              size=Size::Sm
            >{move || t("log.print-qsl-labels")}</ButtonLink>
            <FileInput
              accept=".adi,.adif,.txt"
              label=Signal::derive(move || t("log.import-adif"))
              variant=Variant::Outline
              size=Size::Sm
              on_files=import_adif
            />
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| qsl_open.set(true))
            >
              {move || t("log.sync-qsl")}
            </Button>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              disabled=Signal::derive(move || pending_lotw.get() == 0)
              on_click=Callback::new(move |_| mark_lotw.run(()))
            >
              {move || tf("log.mark-lotw-uploaded", &[&pending_lotw.get().to_string()])}
            </Button>
          }
        })
      />

      <PageContainer>
        <StationPanel book=book on_save=save_station_btn />
        <LogStatsPanel logbook=logbook book=book />
        <Deferred min_height="6rem">
          <LogHealthPanel />
        </Deferred>
        <ActivationExportPanel />
        <EntryForm form=form logbook=logbook book=book editing=editing on_save=on_save />
        <Deferred min_height=list_placeholder>
          <EntryList logbook=logbook on_edit=on_edit on_remove=on_remove on_clear=on_clear initial_query=initial_query.clone().unwrap_or_default() />
        </Deferred>
      </PageContainer>
      <QslSyncDialog open=qsl_open />
    </div>
  }
  .into_any()
}
