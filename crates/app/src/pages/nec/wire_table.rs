//! 导线表：逐格可编辑的几何（起点 / 终点 / 半径 / 段数）。
//!
//! 表与画布（[`super::canvas::WireCanvas`]）共用同一份状态：在这里改一格，画布立刻跟着动。
//!
//! 现代风按设计板排：面板头给出「N 根 · M 段」与添加按钮；表头分两行（起点 / 终点各跨
//! XYZ 三列）；馈电所在行标「馈电」；窄屏（<640）整表变成一行一根的字段卡片
//! （`.md-table-cards` + `TableCell.label`），不再把 9 列压进 320px。
//! 解析失败的行在表下给一条红提示，指出是哪几根导线 —— 而不是让用户在一整页里找。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::{CalloutTone, ModernCallout, ModernPanel};
use crate::ui::{
  Button, Input, Size, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow,
  TextValue, Variant,
};

use super::WireRow;

/// 导线表。增删由页面提供：新增要沿「垂直于最后一根导线」的方向平移，逻辑属于页面。
#[component]
pub(super) fn WireTable(
  wires: RwSignal<Vec<WireRow>>,
  on_add: Callback<(), ()>,
  on_remove: Callback<usize, ()>,
  /// 馈电点 `(导线序号, 相对位置)`：现代风在对应行标「馈电」。
  #[prop(optional)]
  feed: Option<RwSignal<(usize, f64)>>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let cell_class = if modern {
    "md-input-sm w-full text-right"
  } else {
    "w-full"
  };

  // 表格单元：一个受控输入框，按键值定位要改的行，避免整表重建（保住光标）。
  macro_rules! cell {
    ($rows:expr, $id:expr, $field:ident, $label:expr, $class:expr) => {
      view! {
        <Input
          value=Signal::derive(move || {
            $rows.with(|rs| {
              rs.iter()
                .find(|r| r.id == $id)
                .map_or_else(String::new, |r| r.$field.clone())
            })
          })
          on_change=Callback::new(move |v: String| {
            $rows.update(|rs| {
              if let Some(r) = rs.iter_mut().find(|r| r.id == $id) {
                r.$field = v;
              }
            });
          })
          size=crate::ui::ControlSize::Sm
          aria_label=Signal::derive(move || $label)
          class=$class
        />
      }
    };
  }

  // 结构摘要：根数与总分段（解析不了的行不计段数，但仍算一根）。
  let summary = move || {
    wires.with(|rows| {
      let segments: usize = rows
        .iter()
        .filter_map(WireRow::to_wire)
        .map(|w| w.segments.max(1))
        .sum();
      tf(
        "tools.nec-wire-summary",
        &[&rows.len().to_string(), &segments.to_string()],
      )
    })
  };
  // 解析失败的行号（1 起）。
  let invalid: Signal<Vec<usize>> = Signal::derive(move || {
    wires.with(|rows| {
      rows
        .iter()
        .enumerate()
        .filter(|(_, r)| r.to_wire().is_none())
        .map(|(i, _)| i + 1)
        .collect()
    })
  });

  if modern {
    let add = Callback::new(move |()| on_add.run(()));
    return view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-wire-geometry"))
        meta=Signal::derive(summary)
        actions=ViewFn::from(move || {
          view! {
            <Button variant=Variant::Outline size=Size::Sm on_click=add>
              {move || t("tools.nec-add-wire")}
            </Button>
          }
        })
      >
        <div class="flex flex-col gap-2.5">
          <div data-slot="nec-wires">
            <Table
              density=TableDensity::Compact
              wrapper_class="md-table-edge"
              class="md-table-plain md-table-wires md-table-cards min-w-0 table-fixed sm:min-w-[600px]"
              aria_label=TextValue::i18n("tools.nec-wire-geometry")
            >
              <colgroup>
                <col style="width:56px" />
                <col span="6" style="width:68px" />
                <col style="width:64px" />
                <col style="width:48px" />
                <col style="width:48px" />
              </colgroup>
            <TableHead>
              <TableRow>
                <TableHeader scope="col" rowspan=2>"#"</TableHeader>
                <TableHeader scope="colgroup" colspan=3>
                  {move || t("tools.nec-start-point")}
                </TableHeader>
                <TableHeader scope="colgroup" colspan=3>
                  {move || t("tools.nec-end-point")}
                </TableHeader>
                <TableHeader scope="col" rowspan=2>
                  {move || t("tools.nec-radius-mm")}
                </TableHeader>
                <TableHeader scope="col" rowspan=2>
                  {move || t("tools.nec-segments-count")}
                </TableHeader>
                <TableHeader scope="col" rowspan=2>
                  {move || t("log.actions")}
                </TableHeader>
              </TableRow>
              <TableRow>
                {["X", "Y", "Z", "X", "Y", "Z"]
                  .into_iter()
                  .map(|axis| view! { <TableHeader scope="col">{axis}</TableHeader> })
                  .collect_view()}
              </TableRow>
            </TableHead>
            <TableBody>
              <For each=move || wires.with(|rs| rs.iter().map(|r| r.id).collect::<Vec<_>>()) key=|id| *id let:id>
                {
                  // 行号与馈电标记要跟着增删 / 换预设变：`For` 按 id 键控、不会重建已有行，
                  // 所以序号必须是读信号的闭包，只在用到的地方（文字、aria-label）订阅，
                  // 而不是在行体里订阅整张表 —— 后者每敲一个字符都会重建这一行，
                  // 正在执行的回调会被释放。
                  let idx = move || {
                    wires.with(|rs| rs.iter().position(|r| r.id == id).unwrap_or(0))
                  };
                  let label = move |f: String| format!("{f} {}", idx() + 1);
                  let is_feed = move || {
                    feed.is_some_and(|f| f.with(|(wire, _)| *wire == idx()))
                  };
                  view! {
                    <TableRow>
                      <TableCell>
                        <div class="flex flex-col items-start gap-0.5">
                          <span class="md-label md-accent-label">
                            {move || format!("W{}", idx() + 1)}
                          </span>
                          {move || {
                            is_feed()
                              .then(|| {
                                view! {
                                  <span class="md-label md-accent-label whitespace-nowrap">
                                    {move || t("tools.nec-feed")}
                                  </span>
                                }
                              })
                          }}
                        </div>
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-start-x"))>
                        {cell!(wires, id, ax, label(t("tools.nec-wire-start-x")), cell_class)}
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-start-y"))>
                        {cell!(wires, id, ay, label(t("tools.nec-wire-start-y")), cell_class)}
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-start-z"))>
                        {cell!(wires, id, az, label(t("tools.nec-wire-start-z")), cell_class)}
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-end-x"))>
                        {cell!(wires, id, bx, label(t("tools.nec-wire-end-x")), cell_class)}
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-end-y"))>
                        {cell!(wires, id, by, label(t("tools.nec-wire-end-y")), cell_class)}
                      </TableCell>
                      <TableCell label=Signal::derive(|| t("tools.nec-wire-end-z"))>
                        {cell!(wires, id, bz, label(t("tools.nec-wire-end-z")), cell_class)}
                      </TableCell>
                      <TableCell label=TextValue::from(Signal::derive(|| t("tools.nec-radius-mm")))>
                        {cell!(wires, id, radius_mm, label(t("tools.nec-wire-radius-mm")), cell_class)}
                      </TableCell>
                      <TableCell label=TextValue::from(Signal::derive(|| t("tools.nec-segments-count")))>
                        {cell!(wires, id, segments, label(t("tools.nec-segments-count")), cell_class)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant=Variant::Ghost
                          size=Size::Sm
                          aria_label=Signal::derive(move || {
                            format!("{} {}", t("log.delete"), idx() + 1)
                          })
                          on_click=Callback::new(move |_| on_remove.run(id))
                        >
                          "×"
                        </Button>
                      </TableCell>
                    </TableRow>
                    }
                  }
              </For>
            </TableBody>
          </Table>
          </div>
          {move || {
            let rows = invalid.get();
            if rows.is_empty() {
              return ().into_any();
            }
            let list = rows
              .iter()
              .map(|n| n.to_string())
              .collect::<Vec<_>>()
              .join(", ");
            view! {
              <ModernCallout
                tone=CalloutTone::Danger
                title=Signal::derive(move || t("tools.nec-wire-invalid-title"))
              >
                {tf("tools.nec-wire-invalid", &[&list])}
              </ModernCallout>
            }
              .into_any()
          }}
          <p class="md-muted text-xs">{move || t("tools.nec-wire-note")}</p>
        </div>
      </ModernPanel>
    }
      .into_any();
  }

  view! {
    <div class=crate::kit::card_class_with("overflow-x-auto")>
      <div class="flex items-center justify-between border-b px-4 py-3">
        <span class="text-sm">{move || t("tools.nec-wire-geometry")}</span>
        <Button
          variant=Variant::Outline
          size=Size::Xs
          on_click=Callback::new(move |_| on_add.run(()))
        >
          {move || t("tools.nec-add-wire")}
        </Button>
      </div>
      <table data-slot="nec-wires" class="w-full border-collapse text-xs">
        <thead class="bg-inset">
          <tr>
            <th class="border px-2 py-1 text-left">"#"</th>
            <th class="border px-2 py-1 text-left">{move || t("tools.nec-start-point")}</th>
            <th class="border px-2 py-1 text-left">{move || t("tools.nec-end-point")}</th>
            <th class="border px-2 py-1 text-left">{move || t("tools.nec-radius-mm")}</th>
            <th class="border px-2 py-1 text-left">{move || t("tools.nec-segments-count")}</th>
            <th class="border px-2 py-1 text-left">{move || t("log.actions")}</th>
          </tr>
        </thead>
        <tbody>
          <For each=move || wires.get() key=|r| r.id let:row>
            {
              let id = row.id;
              // 标签走 `t()` 字面量：既翻译，也能被静态扫描采集到。
              let label = |f: String, i: usize| format!("{f} {}", i + 1);
              let idx = move || {
                wires.with(|rs| rs.iter().position(|r| r.id == id).unwrap_or(0))
              };
              view! {
                <tr>
                  <td class="border px-2 py-1 tabular-nums">{move || idx() + 1}</td>
                  <td class="border p-1">
                    <div class="flex gap-1">
                      {cell!(wires, id, ax, label(t("tools.nec-wire-start-x"), idx()), "w-full")}
                      {cell!(wires, id, ay, label(t("tools.nec-wire-start-y"), idx()), "w-full")}
                      {cell!(wires, id, az, label(t("tools.nec-wire-start-z"), idx()), "w-full")}
                    </div>
                  </td>
                  <td class="border p-1">
                    <div class="flex gap-1">
                      {cell!(wires, id, bx, label(t("tools.nec-wire-end-x"), idx()), "w-full")}
                      {cell!(wires, id, by, label(t("tools.nec-wire-end-y"), idx()), "w-full")}
                      {cell!(wires, id, bz, label(t("tools.nec-wire-end-z"), idx()), "w-full")}
                    </div>
                  </td>
                  <td class="border p-1">{cell!(wires, id, radius_mm, label(t("tools.nec-wire-radius-mm"), idx()), "w-full")}</td>
                  <td class="border p-1">{cell!(wires, id, segments, label(t("tools.nec-segments-count"), idx()), "w-full")}</td>
                  <td class="border px-2 py-1">
                    <Button
                      variant=Variant::Outline
                      size=Size::IconSm
                      aria_label=Signal::derive(move || format!("{} {}", t("log.delete"), idx() + 1))
                      on_click=Callback::new(move |_| on_remove.run(id))
                    >
                      "×"
                    </Button>
                  </td>
                </tr>
              }
            }
          </For>
        </tbody>
      </table>
    </div>
  }.into_any()
}
