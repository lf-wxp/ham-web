//! 待确认 QSL 面板（设计板「待确认 QSL / PENDING」）：已寄出但尚未确认的通联清单。
//!
//! 清单来自 `logbook::pending_qsl`（与列表徽标、QSL 面板同一口径：任一途径寄出且未确认），
//! 先列 4 条，其余收在「显示全部」后面 —— 几千条日志里待回卡可能上千条，所以：
//! - 清单挂成一个 `Memo`（日志变了才重算，标题计数与正文共用一份）；
//! - 展开后按主键键控（`<For>`）并用 `grow_cap` 分批补齐，不一次建完整张清单。

use ham_web_core::logbook::pending_qsl;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::ui::{Button, Size, Variant};

use super::super::qsl_badge::via_label;
use super::super::use_log_store;

/// 先列这么多条，其余收起来。
const PREVIEW: usize = 4;

/// 展开后每帧多补几条。
const BATCH: usize = 40;

/// 一行待回卡（只取渲染要用的几个字段，不克隆整条记录）。
///
/// 整行当键：同一条通联改了波段 / 模式后，行要跟着重画；`id` 放第一位，
/// 保证内容完全相同的两条（重复通联）键也不撞。
#[derive(Clone, PartialEq, Eq, Hash)]
struct Row {
  id: u64,
  callsign: String,
  date: String,
  band: String,
  mode: String,
  channel: String,
}

#[component]
pub(super) fn ModernPendingPanel(show_all: RwSignal<bool>) -> impl IntoView {
  let store = use_log_store();
  let scoped = store.derived.scoped;

  let rows = Memo::new(move |_| {
    scoped.with(|entries| {
      let mut all = pending_qsl(entries);
      // 与设计板一致：最近的在前。`pending_qsl` 本身按日志插入顺序返回。
      all.sort_by(|a, b| (&b.date, &b.time, b.id).cmp(&(&a.date, &a.time, a.id)));
      all
        .into_iter()
        .map(|e| Row {
          id: e.id,
          callsign: e.callsign.clone(),
          date: e.date.clone(),
          band: e.band_label(),
          mode: e.mode.clone(),
          channel: if e.qsl_sent {
            let via = via_label(e.qsl_sent_via);
            if via.is_empty() {
              t("log.via-card")
            } else {
              via
            }
          } else if e.lotw_sent {
            "LoTW".to_owned()
          } else {
            "eQSL".to_owned()
          },
        })
        .collect::<Vec<_>>()
    })
  });
  let total = Memo::new(move |_| rows.with(Vec::len));

  // 展开后的当前上限：每次展开都从预览条数起步，逐帧补到总数；收起时复位。
  let cap = RwSignal::new(PREVIEW);
  Effect::new(move |_| {
    if show_all.get() {
      cap.set(PREVIEW);
      crate::after_paint::grow_cap(cap, BATCH, move || total.get_untracked());
    } else {
      crate::debounced::set_if_changed(cap, PREVIEW);
    }
  });
  // 比较写在 `view!` 之外：宏里的 `>` 会被当成标签结束符。
  let has_rows = Memo::new(move |_| total.get() > 0);
  let can_expand = Memo::new(move |_| total.get() > PREVIEW);
  let visible = Memo::new(move |_| {
    let limit = if show_all.get() { cap.get() } else { PREVIEW };
    limit.min(total.get())
  });
  let shown_rows = move || {
    rows.with(|all| {
      all
        .iter()
        .take(visible.get())
        .cloned()
        .collect::<Vec<Row>>()
    })
  };

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.pending-panel")}</h2>
        <span class="md-card-meta md-label">
          {move || {
            let n = total.get();
            tp("common.cards-to-chase", n, &[&n.to_string()])
          }}
        </span>
      </div>
      <div class="flex flex-col gap-2 p-3.5">
        <Show
          when=move || has_rows.get()
          fallback=|| view! { <p class="md-muted md-sm">{move || t("log.all-sent-qsls-are")}</p> }
        >
          <ul class="flex flex-col">
            <For each=shown_rows key=|row: &Row| row.clone() let(row)>
              <li class="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-2.5 border-b py-1.5 last:border-b-0">
                <span class="font-mono">{row.callsign}</span>
                <span class="md-label min-w-0 truncate">
                  {row.date} " · " {row.band} " · " {row.mode}
                </span>
                <span class="md-label">{row.channel}</span>
              </li>
            </For>
          </ul>
          <Show when=move || can_expand.get()>
            <Button
              variant=Variant::Secondary
              size=Size::Sm
              class="w-full"
              on_click=Callback::new(move |_| show_all.update(|v| *v = !*v))
            >
              {move || {
                if show_all.get() {
                  t("log.show-less")
                } else {
                  tf("log.show-all-pending", &[&total.get().to_string()])
                }
              }}
            </Button>
          </Show>
        </Show>
      </div>
    </section>
  }
}
