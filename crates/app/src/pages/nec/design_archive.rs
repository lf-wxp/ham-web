//! 设计存档面板：给当前模型起名保存、列出已存的设计、一键载回或删除。
//!
//! 数据模型与「存什么」在核心 [`ham_web_core::nec_designs`]；本组件只负责
//! 读写存储门面（`kv`）与界面。默认折叠：大多数时候用户只是在调参数。

use ham_web_core::nec::{NecInput, NecResult, TransmissionLine, solve_with_lines};
use ham_web_core::nec_designs::{CORRUPT_KEY, DESIGNS_KEY, DesignBook, SaveError, SavedModel};
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{t, tf};
use crate::kit_modern::{CalloutTone, ModernCallout, ModernPanel};
use crate::ui::intl::decimal;
use crate::ui::{
  Button, Field, Input, Size, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader,
  TableRow, Variant,
};

use super::NOTE;
use super::names::ground_model_label;

/// 对比视图：两份存档的求解结果与「能不能直接比」的判据。
#[derive(Debug, Clone, PartialEq)]
struct CompareView {
  a_name: String,
  a: NecResult,
  b_name: String,
  b: NecResult,
  a_freq: String,
  a_ground: String,
  b_freq: String,
  b_ground: String,
  /// 频率与地面都相同才可直接比。
  comparable: bool,
}

/// 把存档册写进存储门面（localStorage 快照 + IndexedDB 权威）；序列化失败返回 `false`，
/// 此时什么都没写，调用方不能让界面显示「已保存」。
fn persist(book: &DesignBook) -> bool {
  let Ok(json) = serde_json::to_string(book) else {
    return false;
  };
  crate::kv::save_large(DESIGNS_KEY, &json);
  true
}

/// 读出持久化的存档册。解析失败时把原文另存到 [`CORRUPT_KEY`]（已有备份则不覆盖更早的那份）
/// 并提示 —— 直接当空册的话，用户下一次保存就把坏数据永久覆盖了。
fn read_book(json: &str, notice: RwSignal<String>) -> DesignBook {
  if json.trim().is_empty() {
    return DesignBook::default();
  }
  DesignBook::parse(json).unwrap_or_else(|| {
    if crate::kv::load_snapshot(CORRUPT_KEY).is_none() {
      crate::kv::save_large(CORRUPT_KEY, json);
    }
    let _ = notice.try_set(t("tools.nec-archive-corrupt"));
    DesignBook::default()
  })
}

#[component]
pub(super) fn DesignArchiveSection(
  /// 当前可求解的输入（导线表里有格子没填好时为 `None`）。
  current: Memo<Option<NecInput>>,
  /// 当前的传输线表（已解析）。
  lines: Signal<Vec<TransmissionLine>>,
  /// 载回一份设计：页面负责把它铺进各张表。
  on_load: Callback<(NecInput, Vec<TransmissionLine>, String), ()>,
) -> impl IntoView {
  let notice = RwSignal::new(String::new());
  // 首屏先用同步快照，随后按门面的版本仲裁校正（与日志 store 同一套读法）。
  let book = RwSignal::new(
    crate::kv::load_snapshot(DESIGNS_KEY)
      .map(|s| read_book(&s, notice))
      .unwrap_or_default(),
  );
  let dirty = StoredValue::new(false);
  wasm_bindgen_futures::spawn_local(async move {
    if let Some(json) = crate::kv::load_large(DESIGNS_KEY).await
      && !dirty.try_get_value().unwrap_or(true)
    {
      let _ = book.try_set(read_book(&json, notice));
    }
  });
  // 写入失败时不更新界面里的册子：界面与存储不一致，比一条错误提示更糟。
  let commit = move |next: DesignBook| -> bool {
    if !persist(&next) {
      notice.set(t("tools.nec-archive-save-failed"));
      return false;
    }
    dirty.set_value(true);
    book.set(next);
    true
  };

  let name = RwSignal::new(String::new());

  // 对比选中：最多两份，选满才求解（求解两次不便宜，不白跑）。
  let picked = RwSignal::new(Vec::<u64>::new());
  let toggle = move |id: u64| {
    picked.update(|list| {
      if let Some(pos) = list.iter().position(|x| *x == id) {
        list.remove(pos);
      } else {
        if list.len() == 2 {
          list.remove(0);
        }
        list.push(id);
      }
    });
  };

  let compare = Memo::new(move |_| {
    let ids = picked.get();
    let [a_id, b_id] = ids.as_slice() else {
      return None;
    };
    let book = book.get();
    let a = book.get(*a_id)?;
    let b = book.get(*b_id)?;
    let (a_input, a_lines) = a.model.to_input();
    let (b_input, b_lines) = b.model.to_input();
    let a_result = solve_with_lines(&a_input, &a_lines)?;
    let b_result = solve_with_lines(&b_input, &b_lines)?;
    // 频率或地面模型不同，增益 / 前后比就没有可比性：页面必须说出来，
    // 否则「八木 6.86 dBi < 偶极 7.96 dBi」会被读成八木更差（其实是地面模型不同）。
    let comparable = a_input.freq_hz == b_input.freq_hz && a_input.ground == b_input.ground;
    Some(CompareView {
      a_name: a.name.clone(),
      a: a_result,
      b_name: b.name.clone(),
      b: b_result,
      a_freq: format!("{:.3} MHz", a_input.freq_hz / 1_000_000.0),
      a_ground: ground_model_label(a_input.ground),
      b_freq: format!("{:.3} MHz", b_input.freq_hz / 1_000_000.0),
      b_ground: ground_model_label(b_input.ground),
      comparable,
    })
  });

  let save = move |_| {
    let Some(input) = current.get_untracked() else {
      notice.set(t("tools.nec-archive-unusable"));
      return;
    };
    let model = SavedModel::from_input(&input, &lines.get_untracked());
    let mut next = book.get_untracked();
    match next.save(&name.get_untracked(), model, &crate::util::local_today()) {
      Ok(_) => {
        let saved = next.designs[0].name.clone();
        if commit(next) {
          notice.set(tf("tools.nec-archive-saved", &[&saved]));
        }
      }
      Err(SaveError::EmptyName) => notice.set(t("tools.nec-archive-name-required")),
      Err(SaveError::Unusable) => notice.set(t("tools.nec-archive-unusable")),
      Err(SaveError::Full) => notice.set(t("tools.nec-archive-full")),
    }
  };

  if crate::kit::is_modern_at_mount() {
    let open = RwSignal::new(false);
    return view! {
      <ModernPanel
        id="nec-archive"
        title=Signal::derive(move || t("tools.nec-archive"))
        meta=Signal::derive(move || t("tools.nec-archive-meta"))
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              aria_expanded=Signal::derive(move || open.get())
              aria_controls="nec-archive-panel"
              on_click=Callback::new(move |_| open.update(|v| *v = !*v))
            >
              {move || {
                if open.get() {
                  t("log.show-less")
                } else {
                  t("tools.nec-expand")
                }
              }}
            </Button>
          }
        })
      >
        <div id="nec-archive-panel" class="flex flex-col gap-2.5">
          <Show when=move || open.get()>
            <p class="md-muted text-xs">{move || t("tools.nec-archive-note")}</p>
            <div class="flex flex-wrap items-end gap-2">
              <Field
                label=Signal::derive(move || t("tools.nec-archive-name"))
                r#for="nec-archive-name"
              >
                <Input
                  id="nec-archive-name"
                  value=name
                  on_change=Callback::new(move |v: String| name.set(v))
                  placeholder=Signal::derive(move || t("tools.nec-archive-name-placeholder"))
                  class="w-56"
                />
              </Field>
              <Button variant=Variant::Default size=Size::Sm on_click=Callback::new(save)>
                {move || t("tools.nec-archive-save")}
              </Button>
            </div>
            {move || {
              let msg = notice.get();
              (!msg.is_empty())
                .then(|| view! { <p class="md-muted text-xs" role="status">{msg}</p> })
            }}
            {move || {
              let designs = book.get().designs;
              if designs.is_empty() {
                return view! {
                  <EmptyState plain=true title=Signal::derive(move || t("tools.nec-archive-empty")) />
                }
                  .into_any();
              }
              view! {
                <ul
                  class="flex flex-col gap-2"
                  data-slot="nec-archive-list"
                >
                  {designs
                    .into_iter()
                    .map(|d| {
                      let id = d.id;
                      let title = d.name.clone();
                      let usable = d.model.is_usable();
                      let model = d.model.clone();
                      let load_name = d.name.clone();
                      let del_name = d.name.clone();
                      let pick_name = d.name.clone();
                      let picked_now = picked.get().contains(&id);
                      let slot = picked
                        .get()
                        .iter()
                        .position(|x| *x == id)
                        .map(|i| i + 1);
                      let actions_class = if slot.is_some() {
                        "flex flex-wrap gap-1.5"
                      } else {
                        "ms-auto flex flex-wrap gap-1.5"
                      };
                      view! {
                        <li
                          class="md-archive-row"
                          data-compared=picked_now.then_some("true")
                        >
                          <div class="flex min-w-0 flex-col gap-0.5">
                            <strong class="text-sm">{title}</strong>
                            <span class="md-label">{d.saved_at.clone()}</span>
                          </div>
                          {slot
                            .map(|n| {
                              view! {
                                <span class="md-label md-accent-label ms-auto">
                                  {crate::i18n::tf(
                                    "tools.nec-compare-slot",
                                    &[&n.to_string()],
                                  )}
                                </span>
                              }
                            })}
                          <div class=actions_class>
                            <Button
                              variant=Variant::Ghost
                              size=Size::Sm
                              aria_label=Signal::derive({
                                let n = pick_name.clone();
                                move || {
                                  if picked.get().contains(&id) {
                                    tf("tools.nec-compare-unpick-named", &[&n])
                                  } else {
                                    tf("tools.nec-compare-pick-named", &[&n])
                                  }
                                }
                              })
                              on_click=Callback::new(move |_| toggle(id))
                            >
                              {move || {
                                if picked.get().contains(&id) {
                                  t("tools.nec-compare-unpick")
                                } else {
                                  t("tools.nec-compare-pick")
                                }
                              }}
                            </Button>
                            <Button
                              variant=Variant::Ghost
                              size=Size::Sm
                              disabled=Signal::derive(move || !usable)
                              aria_label=Signal::derive({
                                let n = load_name.clone();
                                move || tf("tools.nec-archive-load-named", &[&n])
                              })
                              on_click=Callback::new({
                                let n = load_name.clone();
                                move |_| {
                                  let (input, lines) = model.to_input();
                                  on_load.run((input, lines, n.clone()));
                                }
                              })
                            >
                              {move || t("tools.nec-archive-load")}
                            </Button>
                            <Button
                              variant=Variant::Ghost
                              size=Size::Sm
                              aria_label=Signal::derive({
                                let n = del_name.clone();
                                move || tf("tools.nec-archive-delete-named", &[&n])
                              })
                              on_click=Callback::new({
                                let n = del_name.clone();
                                move |_| {
                                  let ask = tf("tools.nec-archive-delete-confirm", &[&n]);
                                  let label = tf("tools.nec-archive-delete-named", &[&n]);
                                  crate::ui::confirm(
                                    ask,
                                    "",
                                    label,
                                    crate::ui::ConfirmTone::Danger,
                                    Callback::new(move |_| {
                                      let mut next = book.get_untracked();
                                      if next.remove(id) {
                                        let _ = commit(next);
                                      }
                                    }),
                                  );
                                }
                              })
                            >
                              {move || t("log.delete")}
                            </Button>
                          </div>
                        </li>
                      }
                    })
                    .collect_view()}
                </ul>
                <p class="md-muted text-xs">{move || t("tools.nec-compare-hint")}</p>
                <div class="flex flex-col gap-2" data-slot="nec-compare">
                  {move || {
                    let Some(v) = compare.get() else {
                      return ().into_any();
                    };
                    let rows = [
                      (
                        t("tools.nec-compare-freq-label"),
                        v.a_freq.clone(),
                        v.b_freq.clone(),
                        "—".to_owned(),
                      ),
                      (
                        t("tools.nec-ground"),
                        v.a_ground.clone(),
                        v.b_ground.clone(),
                        "—".to_owned(),
                      ),
                      (
                        t("tools.nec-compare-gain-label"),
                        format!("{} dBi", decimal(v.a.gain_max_dbi, 2)),
                        format!("{} dBi", decimal(v.b.gain_max_dbi, 2)),
                        format!("{:+.2}", v.b.gain_max_dbi - v.a.gain_max_dbi),
                      ),
                      (
                        t("tools.nec-compare-f2b-label"),
                        format!("{} dB", decimal(v.a.front_to_back_db, 1)),
                        format!("{} dB", decimal(v.b.front_to_back_db, 1)),
                        format!("{:+.1}", v.b.front_to_back_db - v.a.front_to_back_db),
                      ),
                      (
                        t("tools.nec-compare-swr-label"),
                        format!("{:.2}", v.a.swr_50),
                        format!("{:.2}", v.b.swr_50),
                        format!("{:+.2}", v.b.swr_50 - v.a.swr_50),
                      ),
                      (
                        t("tools.nec-compare-eff-label"),
                        format!("{}%", decimal(v.a.efficiency * 100.0, 1)),
                        format!("{}%", decimal(v.b.efficiency * 100.0, 1)),
                        format!("{:+.1}", (v.b.efficiency - v.a.efficiency) * 100.0),
                      ),
                      (
                        t("tools.nec-compare-elev-label"),
                        format!("{:.0}°", v.a.gain_max_elevation_deg),
                        format!("{:.0}°", v.b.gain_max_elevation_deg),
                        format!(
                          "{:+.0}",
                          v.b.gain_max_elevation_deg - v.a.gain_max_elevation_deg
                        ),
                      ),
                    ];
                    let body = rows
                      .into_iter()
                      .map(|(label, av, bv, dv)| {
                        view! {
                          <TableRow>
                            <TableCell>{label}</TableCell>
                            <TableCell numeric=true>{av}</TableCell>
                            <TableCell numeric=true>{bv}</TableCell>
                            <TableCell numeric=true class="md-muted">{dv}</TableCell>
                          </TableRow>
                        }
                      })
                      .collect_view();
                    let a_head = v.a_name.clone();
                    let b_head = v.b_name.clone();
                    view! {
                      <div class="flex flex-col gap-2">
                        <p class="md-muted text-xs">
                          {tf("tools.nec-compare-title", &[&v.a_name, &v.b_name])}
                        </p>
                        {(!v.comparable)
                          .then(|| {
                            view! {
                              <ModernCallout
                                tone=CalloutTone::Warn
                                title=Signal::derive(|| t("tools.nec-compare-mismatch-title"))
                              >
                                {move || t("tools.nec-compare-model-mismatch")}
                              </ModernCallout>
                            }
                          })}
                        <Table
                          density=TableDensity::Compact
                          wrapper_class="md-table-edge"
                          class="min-w-[520px]"
                          aria_label=crate::ui::TextValue::i18n("tools.nec-compare-metric")
                        >
                          <TableHead>
                            <TableRow>
                              <TableHeader scope="col">
                                {move || t("tools.nec-compare-metric")}
                              </TableHeader>
                              <TableHeader scope="col">{a_head}</TableHeader>
                              <TableHeader scope="col">{b_head}</TableHeader>
                              <TableHeader scope="col">
                                {move || t("tools.nec-compare-delta")}
                              </TableHeader>
                            </TableRow>
                          </TableHead>
                          <TableBody>{body}</TableBody>
                        </Table>
                      </div>
                    }
                      .into_any()
                  }}
                </div>
              }
                .into_any()
            }}
          </Show>
        </div>
      </ModernPanel>
    }
      .into_any();
  }

  view! {
    <details class=crate::kit::card_class()>
      <summary class="cursor-pointer px-4 py-3 text-sm">
        {move || t("tools.nec-archive")}
      </summary>
      <div class="space-y-3 px-4 pb-4">
        <p class=NOTE>{move || t("tools.nec-archive-note")}</p>
        <div class="flex flex-wrap items-end gap-2">
          <Field label=Signal::derive(move || t("tools.nec-archive-name")) r#for="nec-archive-name">
            <Input
              id="nec-archive-name"
              value=name
              on_change=Callback::new(move |v: String| name.set(v))
              placeholder=Signal::derive(move || t("tools.nec-archive-name-placeholder"))
              class="w-56"
            />
          </Field>
          <Button variant=Variant::Default size=Size::Sm on_click=Callback::new(save)>
            {move || t("tools.nec-archive-save")}
          </Button>
        </div>
        {move || {
          let msg = notice.get();
          (!msg.is_empty()).then(|| view! { <p class=NOTE role="status">{msg}</p> })
        }}
        {move || {
          let designs = book.get().designs;
          if designs.is_empty() {
            return view! {
              <EmptyState plain=true title=Signal::derive(move || t("tools.nec-archive-empty")) />
            }
            .into_any();
          }
          // 整表重建而不键控：存档上限是 `MAX_DESIGNS`（50），且增删 / 改名都是低频操作，
          // 行内没有会因重建而丢焦点的输入框；真要放开上限再改 `<For key=id>` 并按 `grow_cap` 分批。
          view! {
            <ul class="divide-y border" data-slot="nec-archive-list">
              {designs
                .into_iter()
                .map(|d| {
                  let id = d.id;
                  let title = d.name.clone();
                  let usable = d.model.is_usable();
                  let model = d.model.clone();
                  let load_name = d.name.clone();
                  let del_name = d.name.clone();
                  let pick_name = d.name.clone();
                  view! {
                    <li class="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                      <span>{title}</span>
                      <span class="text-xs text-muted-foreground tabular-nums">{d.saved_at.clone()}</span>
                      <span class="ml-auto flex gap-2">
                        <Button
                          variant=Variant::Outline
                          size=Size::Xs
                          aria_label=Signal::derive({
                            let n = pick_name.clone();
                            move || {
                              if picked.get().contains(&id) {
                                tf("tools.nec-compare-unpick-named", &[&n])
                              } else {
                                tf("tools.nec-compare-pick-named", &[&n])
                              }
                            }
                          })
                          on_click=Callback::new(move |_| toggle(id))
                        >
                          {move || {
                            if picked.get().contains(&id) {
                              t("tools.nec-compare-unpick")
                            } else {
                              t("tools.nec-compare-pick")
                            }
                          }}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Xs
                          disabled=Signal::derive(move || !usable)
                          aria_label=Signal::derive({
                            let n = load_name.clone();
                            move || tf("tools.nec-archive-load-named", &[&n])
                          })
                          on_click=Callback::new({
                            let n = load_name.clone();
                            move |_| {
                              let (input, lines) = model.to_input();
                              on_load.run((input, lines, n.clone()));
                            }
                          })
                        >
                          {move || t("tools.nec-archive-load")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Xs
                          aria_label=Signal::derive({
                            let n = del_name.clone();
                            move || tf("tools.nec-archive-delete-named", &[&n])
                          })
                          on_click=Callback::new({
                            let n = del_name.clone();
                            move |_| {
                              let ask = tf("tools.nec-archive-delete-confirm", &[&n]);
                              let label = tf("tools.nec-archive-delete-named", &[&n]);
                              crate::ui::confirm(
                                ask,
                                "",
                                label,
                                crate::ui::ConfirmTone::Danger,
                                Callback::new(move |_| {
                                  let mut next = book.get_untracked();
                                  if next.remove(id) {
                                    let _ = commit(next);
                                  }
                                }),
                              );
                            }
                          })
                        >
                          {move || t("log.delete")}
                        </Button>
                      </span>
                    </li>
                  }
                })
                .collect_view()}
            </ul>
            <div class="space-y-2" data-slot="nec-compare">
              {move || {
                let Some(view) = compare.get() else {
                  return view! {
                    <p class=NOTE>{move || t("tools.nec-compare-hint")}</p>
                  }
                    .into_any();
                };
                let rows = [
                  (
                    t("tools.nec-compare-freq-label"),
                    view.a_freq.clone(),
                    view.b_freq.clone(),
                    "—".to_owned(),
                  ),
                  (
                    t("tools.nec-ground"),
                    view.a_ground.clone(),
                    view.b_ground.clone(),
                    "—".to_owned(),
                  ),
                  (
                    t("tools.nec-compare-gain-label"),
                    format!("{} dBi", decimal(view.a.gain_max_dbi, 2)),
                    format!("{} dBi", decimal(view.b.gain_max_dbi, 2)),
                    format!("{:+.2}", view.b.gain_max_dbi - view.a.gain_max_dbi),
                  ),
                  (
                    t("tools.nec-compare-f2b-label"),
                    format!("{} dB", decimal(view.a.front_to_back_db, 1)),
                    format!("{} dB", decimal(view.b.front_to_back_db, 1)),
                    format!("{:+.1}", view.b.front_to_back_db - view.a.front_to_back_db),
                  ),
                  (
                    t("tools.nec-compare-swr-label"),
                    format!("{:.2}", view.a.swr_50),
                    format!("{:.2}", view.b.swr_50),
                    format!("{:+.2}", view.b.swr_50 - view.a.swr_50),
                  ),
                  (
                    t("tools.nec-compare-eff-label"),
                    format!("{}%", decimal(view.a.efficiency * 100.0, 1)),
                    format!("{}%", decimal(view.b.efficiency * 100.0, 1)),
                    format!("{:+.1}", (view.b.efficiency - view.a.efficiency) * 100.0),
                  ),
                  (
                    t("tools.nec-compare-elev-label"),
                    format!("{:.0}°", view.a.gain_max_elevation_deg),
                    format!("{:.0}°", view.b.gain_max_elevation_deg),
                    format!(
                      "{:+.0}",
                      view.b.gain_max_elevation_deg - view.a.gain_max_elevation_deg
                    ),
                  ),
                ];
                let body = rows
                  .into_iter()
                  .map(|(label, av, bv, dv)| {
                    view! {
                      <TableRow>
                        <TableCell class=crate::kit::table_cell_class("align-top")>{label}</TableCell>
                        <TableCell class=crate::kit::table_cell_class("align-top whitespace-nowrap tabular-nums")>
                          {av}
                        </TableCell>
                        <TableCell class=crate::kit::table_cell_class("align-top whitespace-nowrap tabular-nums")>
                          {bv}
                        </TableCell>
                        <TableCell class=crate::kit::table_cell_class("align-top whitespace-nowrap tabular-nums text-muted-foreground")>
                          {dv}
                        </TableCell>
                      </TableRow>
                    }
                  })
                  .collect_view();
                let a_head = view.a_name.clone();
                let b_head = view.b_name.clone();
                let mismatch = !view.comparable;
                let title = Signal::derive(move || {
                  tf("tools.nec-compare-title", &[&view.a_name, &view.b_name])
                });
                view! {
                  <div class="space-y-2">
                    <p class=NOTE>{move || title.get()}</p>
                    {mismatch
                      .then(|| {
                        view! {
                          <p class="text-xs text-gold-text">
                            {move || t("tools.nec-compare-model-mismatch")}
                          </p>
                        }
                      })}
                    <Table aria_label=title class="min-w-[520px] text-sm">
                      <TableHead>
                        <TableRow>
                          <TableHeader class=crate::kit::table_cell_class("")>
                            {move || t("tools.nec-compare-metric")}
                          </TableHeader>
                          <TableHeader class=crate::kit::table_cell_class("")>{a_head}</TableHeader>
                          <TableHeader class=crate::kit::table_cell_class("")>{b_head}</TableHeader>
                          <TableHeader class=crate::kit::table_cell_class("")>
                            {move || t("tools.nec-compare-delta")}
                          </TableHeader>
                        </TableRow>
                      </TableHead>
                      <TableBody>{body}</TableBody>
                    </Table>
                  </div>
                }
                  .into_any()
              }}
            </div>
          }
          .into_any()
        }}
      </div>
    </details>
  }.into_any()
}
