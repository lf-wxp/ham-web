//! 传输线（`TL`）表格：把一段馈线接在天线的两个断口之间。
//!
//! 数值用 `String` 承载（与页面上其它表格一致），解析失败的行会被跳过；
//! 越界的值交给核心的 `solve_with_lines` 拒绝，页面显示「参数无法求解」。

use ham_web_core::nec::TransmissionLine;
use leptos::prelude::*;

mod field;
use field::field;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::ui::{
  Button, Input, Size, Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow,
  Variant,
};

const NOTE: &str = "text-xs text-muted-foreground";

/// 一行传输线（表格里的字符串状态）。
#[derive(Debug, Clone, PartialEq)]
pub(super) struct LineRow {
  pub id: usize,
  pub wire_a: String,
  pub at_a: String,
  pub wire_b: String,
  pub at_b: String,
  pub z0: String,
  pub length_m: String,
  pub vf: String,
}

impl LineRow {
  fn new(id: usize) -> Self {
    Self {
      id,
      wire_a: String::from("1"),
      at_a: String::from("1"),
      wire_b: String::from("1"),
      at_b: String::from("0"),
      z0: String::from("50"),
      length_m: String::from("5.3"),
      vf: String::from("1"),
    }
  }

  /// 转成核心类型；任一字段解析失败返回 `None`（该行被跳过）。
  ///
  /// 表格里的导线序号与导线表、负载表一样**从 1 起**（「第几根导线」），核心从 0 起。
  /// 曾经这里直接拿表格值当下标：默认行「导线 1 → 导线 1」在单根导线的模型上指向一根
  /// 不存在的导线，页面只显示「参数无法求解」—— 序号 0 现在同样按非法处理。
  pub(super) fn to_line(&self) -> Option<TransmissionLine> {
    Some(TransmissionLine {
      wire_a: self.wire_a.trim().parse::<usize>().ok()?.checked_sub(1)?,
      at_a: self.at_a.trim().parse::<f64>().ok()?,
      wire_b: self.wire_b.trim().parse::<usize>().ok()?.checked_sub(1)?,
      at_b: self.at_b.trim().parse::<f64>().ok()?,
      z0: self.z0.trim().parse::<f64>().ok()?,
      length_m: self.length_m.trim().parse::<f64>().ok()?,
      velocity_factor: self.vf.trim().parse::<f64>().ok()?,
    })
  }
}

/// 把表格里的行转成核心类型（解析不了的行直接跳过）。
pub(super) fn parsed(rows: &[LineRow]) -> Vec<TransmissionLine> {
  rows.iter().filter_map(LineRow::to_line).collect()
}

/// 把一行的字段取成**渲染瞬间的快照**（像素风用：它整表随 `lines` 重建，快照永远是最新的）。
///
/// 现代风的行不重建（`<For key=id>`），快照会过期，用 [`line_field`]。
fn line_value(row: &LineRow, f: fn(&LineRow) -> &String) -> Signal<String> {
  let r = row.clone();
  Signal::derive(move || f(&r).clone())
}

/// 按行 id 实时读一个字段（现代风用：行不随输入重建，所以每次都回到 `lines` 里取最新值）。
fn line_field(
  lines: RwSignal<Vec<LineRow>>,
  id: usize,
  f: fn(&LineRow) -> &String,
) -> Signal<String> {
  Signal::derive(move || {
    lines.with(|rs| {
      rs.iter()
        .find(|r| r.id == id)
        .map_or_else(String::new, |r| f(r).clone())
    })
  })
}

#[component]
pub(super) fn LinesSection(
  lines: RwSignal<Vec<LineRow>>,
  /// 增加一行时用的 id（与导线表共用同一个生成器）。
  new_id: Callback<(), usize>,
) -> impl IntoView {
  let add = move |_| {
    let id = new_id.run(());
    lines.update(|v| v.push(LineRow::new(id)));
  };

  if crate::kit::is_modern_at_mount() {
    // 空态 / 有行只在「0 ↔ 1」时切换，用 `Memo<bool>` 而不是在视图里 `lines.get()`：
    // 后者每敲一个字符都会重建整张表，正在编辑的输入随之失焦、回调被释放。
    // 行本身按 id 键控（`<For>`），输入时只改对应信号，不重建行。
    let empty = Memo::new(move |_| lines.with(Vec::is_empty));
    // 表格单元：32px 等宽输入 + 无障碍名（与像素页同一套 aria-label）。
    // `t()` 的字面量写在调用点（`$label`），在 `Signal::derive` 里才求值，切语言跟着变。
    macro_rules! td_field {
      ($id:expr, $set:expr, $field:ident, $label:expr, $name:expr, $width:expr) => {{
        view! {
          <TableCell>
            <Input
              value=line_field(lines, $id, |r| &r.$field)
              on_change=Callback::new(move |v: String| $set(|r| &mut r.$field, v))
              aria_label=Signal::derive(move || $label($name))
              class=concat!("md-input-sm text-right ", $width)
            />
          </TableCell>
        }
      }};
    }
    return view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-lines"))
        meta=Signal::derive(move || {
          tf(
            "tools.nec-line-meta",
            &[&lines.with(Vec::len).to_string()],
          )
        })
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| add(()))
            >
              {move || t("tools.nec-add-line")}
            </Button>
          }
        })
      >
        <div class="flex flex-col gap-2.5">
          {move || {
            if empty.get() {
              return view! {
                <div class="md-empty-note flex-col items-start">
                  <span class="md-label">{move || t("tools.nec-no-feeder")}</span>
                  <strong class="text-sm">{move || t("tools.nec-no-lines-title")}</strong>
                  <p class="md-muted text-xs">{move || t("tools.nec-lines-short-note")}</p>
                  <Button
                    variant=Variant::Outline
                    size=Size::Sm
                    on_click=Callback::new(move |_| add(()))
                  >
                    {move || t("tools.nec-add-line")}
                  </Button>
                </div>
              }
                .into_any();
            }
            view! {
              <div data-slot="nec-lines">
                <Table
                  density=TableDensity::Compact
                  class="min-w-[760px]"
                  aria_label=crate::ui::TextValue::i18n("tools.nec-lines")
                >
                  <TableHead>
                    <TableRow>
                      <TableHeader scope="col" rowspan=2>"#"</TableHeader>
                      <TableHeader scope="colgroup" colspan=2>
                        {move || t("tools.nec-line-port-a")}
                      </TableHeader>
                      <TableHeader scope="colgroup" colspan=2>
                        {move || t("tools.nec-line-port-b")}
                      </TableHeader>
                      <TableHeader scope="col" rowspan=2>
                        {move || t("tools.nec-line-z0")}
                      </TableHeader>
                      <TableHeader scope="col" rowspan=2>
                        {move || t("tools.nec-line-length")}
                      </TableHeader>
                      <TableHeader scope="col" rowspan=2>
                        {move || t("tools.nec-line-vf")}
                      </TableHeader>
                      <TableHeader scope="col" rowspan=2>
                        {move || t("log.actions")}
                      </TableHeader>
                    </TableRow>
                    <TableRow>
                      <TableHeader scope="col">
                        {move || t("tools.nec-line-wire-a")}
                      </TableHeader>
                      <TableHeader scope="col">
                        {move || t("tools.nec-line-at-a")}
                      </TableHeader>
                      <TableHeader scope="col">
                        {move || t("tools.nec-line-wire-b")}
                      </TableHeader>
                      <TableHeader scope="col">
                        {move || t("tools.nec-line-at-b")}
                      </TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <For
                      each=move || lines.with(|rs| rs.iter().map(|r| r.id).collect::<Vec<_>>())
                      key=|id| *id
                      let:id
                    >
                      {
                        // 序号读信号（`For` 不重建已有行，删前面的行后它要跟着变）。
                        let idx = move || {
                          lines.with(|rs| rs.iter().position(|r| r.id == id).unwrap_or(0))
                        };
                        let label = move |base: String| format!("{base} {}", idx() + 1);
                        let set = move |f: fn(&mut LineRow) -> &mut String, v: String| {
                          lines.update(|rows| {
                            if let Some(r) = rows.iter_mut().find(|r| r.id == id) {
                              *f(r) = v;
                            }
                          });
                        };
                        let crossed = move || {
                          lines.with(|rs| {
                            rs.iter()
                              .find(|r| r.id == id)
                              .is_some_and(|r| r.z0.trim().parse::<f64>().is_ok_and(|z| z < 0.0))
                          })
                        };
                        view! {
                          <TableRow>
                            <TableCell>{move || idx() + 1}</TableCell>
                            {td_field!(id, set, wire_a, label, t("tools.nec-line-wire-a"), "w-14")}
                            {td_field!(id, set, at_a, label, t("tools.nec-line-at-a"), "w-16")}
                            {td_field!(id, set, wire_b, label, t("tools.nec-line-wire-b"), "w-14")}
                            {td_field!(id, set, at_b, label, t("tools.nec-line-at-b"), "w-16")}
                            <TableCell>
                              <div class="flex items-center gap-1">
                                <Input
                                  value=line_field(lines, id, |r| &r.z0)
                                  on_change=Callback::new(move |v: String| {
                                    set(|r| &mut r.z0, v)
                                  })
                                  aria_label=Signal::derive(move || {
                                    label(t("tools.nec-line-z0"))
                                  })
                                  class="md-input-sm w-20 text-right"
                                />
                                {move || {
                                  crossed()
                                    .then(|| {
                                      view! {
                                        <span class="md-label md-accent-label whitespace-nowrap">
                                          {move || t("tools.nec-line-crossed")}
                                        </span>
                                      }
                                    })
                                }}
                              </div>
                            </TableCell>
                            {td_field!(id, set, length_m, label, t("tools.nec-line-length"), "w-20")}
                            {td_field!(id, set, vf, label, t("tools.nec-line-vf"), "w-16")}
                            <TableCell>
                              <Button
                                variant=Variant::Ghost
                                size=Size::Sm
                                aria_label=Signal::derive(move || {
                                  format!("{} {}", t("log.delete"), idx() + 1)
                                })
                                on_click=Callback::new(move |_| {
                                  lines.update(|v| v.retain(|r| r.id != id))
                                })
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
            }
              .into_any()
          }}
          <details class="md-muted text-xs">
            <summary class="cursor-pointer">
              {move || t("tools.nec-lines-note-summary")}
            </summary>
            <p class="mt-1.5 leading-relaxed">{move || t("tools.nec-lines-note")}</p>
          </details>
        </div>
      </ModernPanel>
    }
      .into_any();
  }

  view! {
    <div class=crate::kit::card_class_with("space-y-2 p-4")>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-sm">{move || t("tools.nec-lines")}</span>
        <Button variant=Variant::Outline size=Size::Xs on_click=Callback::new(move |_| add(()))>
          {move || t("tools.nec-add-line")}
        </Button>
      </div>
      <p class=NOTE>{move || t("tools.nec-lines-note")}</p>

      {move || {
        let rows = lines.get();
        if rows.is_empty() {
          return view! { <p class=NOTE>{move || t("tools.nec-no-lines")}</p> }.into_any();
        }
        let count = tf("tools.nec-line-count", &[&rows.len().to_string()]);
        let body = rows
          .into_iter()
          .enumerate()
          .map(|(idx, row)| {
            let id = row.id;
            let set = move |f: fn(&mut LineRow) -> &mut String, v: String| {
              lines.update(|rows| {
                if let Some(r) = rows.iter_mut().find(|r| r.id == id) {
                  *f(r) = v;
                }
              });
            };
            // 注意：`t()` 的字面量必须写在**调用点**，走变量传进去静态扫描认不出来
            // （词条会被判成死条目，CI 直接红）。
            let label = move |base: String, idx: usize| {
              Signal::derive(move || format!("{base} {}", idx + 1))
            };
            view! {
              <tr>
                <td class=crate::kit::table_cell_class("")>{idx + 1}</td>
                {field(
                  label(t("tools.nec-line-wire-a"), idx),
                  line_value(&row, |r| &r.wire_a),
                  Callback::new(move |v: String| set(|r| &mut r.wire_a, v)),
                  "w-12",
                )}
                {field(
                  label(t("tools.nec-line-at-a"), idx),
                  line_value(&row, |r| &r.at_a),
                  Callback::new(move |v: String| set(|r| &mut r.at_a, v)),
                  "w-16",
                )}
                {field(
                  label(t("tools.nec-line-wire-b"), idx),
                  line_value(&row, |r| &r.wire_b),
                  Callback::new(move |v: String| set(|r| &mut r.wire_b, v)),
                  "w-12",
                )}
                {field(
                  label(t("tools.nec-line-at-b"), idx),
                  line_value(&row, |r| &r.at_b),
                  Callback::new(move |v: String| set(|r| &mut r.at_b, v)),
                  "w-16",
                )}
                {field(
                  label(t("tools.nec-line-z0"), idx),
                  line_value(&row, |r| &r.z0),
                  Callback::new(move |v: String| set(|r| &mut r.z0, v)),
                  "w-16",
                )}
                {field(
                  label(t("tools.nec-line-length"), idx),
                  line_value(&row, |r| &r.length_m),
                  Callback::new(move |v: String| set(|r| &mut r.length_m, v)),
                  "w-16",
                )}
                {field(
                  label(t("tools.nec-line-vf"), idx),
                  line_value(&row, |r| &r.vf),
                  Callback::new(move |v: String| set(|r| &mut r.vf, v)),
                  "w-14",
                )}
                <td class=crate::kit::table_cell_class("")>
                  <Button
                    variant=Variant::Outline
                    size=Size::IconSm
                    aria_label=Signal::derive(move || format!("{} {}", t("log.delete"), idx + 1))
                    on_click=Callback::new(move |_| lines.update(|v| v.retain(|r| r.id != id)))
                  >
                    "×"
                  </Button>
                </td>
              </tr>
            }
            .into_any()
          })
          .collect_view();
        view! {
          <div class="overflow-x-auto">
            <table data-slot="nec-lines" class="w-full min-w-[760px] border-collapse text-xs">
              <thead class="bg-inset">
                <tr>
                  <th class=crate::kit::table_cell_class("text-left")>"#"</th>
                  <th class=crate::kit::table_cell_class("text-left")>
                    {move || t("tools.nec-line-port-a")}
                  </th>
                  <th class=crate::kit::table_cell_class("text-left")>
                    {move || t("tools.nec-line-port-b")}
                  </th>
                  <th class=crate::kit::table_cell_class("text-left")>"Z0 (Ω)"</th>
                  <th class=crate::kit::table_cell_class("text-left")>
                    {move || t("tools.nec-line-length")}
                  </th>
                  <th class=crate::kit::table_cell_class("text-left")>
                    {move || t("tools.nec-line-vf")}
                  </th>
                  <th class=crate::kit::table_cell_class("text-left")>{move || t("log.actions")}</th>
                </tr>
              </thead>
              <tbody>{body}</tbody>
            </table>
          </div>
          <p class=NOTE>{count}</p>
        }
        .into_any()
      }}
    </div>
  }.into_any()
}
