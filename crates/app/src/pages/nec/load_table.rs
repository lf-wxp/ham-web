//! 集总负载（`LD` 卡）表：在导线的指定位置串入 R / L / C。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::{Button, ControlSize, Field, Input, Size, Variant};

use super::LoadRow;

/// 负载表。空表时显示一句提示，避免「什么都没有」被当成加载失败。
#[component]
pub(super) fn LoadTable(
  loads: RwSignal<Vec<LoadRow>>,
  on_add: Callback<(), ()>,
  on_remove: Callback<usize, ()>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let cell_class = if modern {
    "md-input-sm w-20 text-right"
  } else {
    "w-full"
  };
  // 表格单元：一个受控输入框，按键值定位要改的行，避免整表重建（保住光标）。
  macro_rules! cell {
    ($rows:expr, $id:expr, $field:ident, $label:expr) => {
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
          size=ControlSize::Sm
          aria_label=Signal::derive(move || $label)
          class=cell_class
        />
      }
    };
  }

  if crate::kit::is_modern_at_mount() {
    let add = Callback::new(move |()| on_add.run(()));
    // 空态 / 有行只在「从 0 变 1 / 从 1 变 0」时切换。用 `Memo<bool>` 而不是在视图里
    // `loads.get().is_empty()`：后者每敲一个字符都会重建整块（连同 Field 的触碰回调），
    // 正在编辑的输入随后失焦就会访问已释放的回调（wasm 直接 panic）。
    let empty = Memo::new(move |_| loads.with(Vec::is_empty));
    return view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-loads"))
        meta=Signal::derive(move || {
          crate::i18n::tf(
            "tools.nec-load-count",
            &[&loads.with(Vec::len).to_string()],
          )
        })
        actions=ViewFn::from(move || {
          view! {
            <Button variant=Variant::Outline size=Size::Sm on_click=add>
              {move || t("tools.nec-add-load")}
            </Button>
          }
        })
      >
        <div class="flex flex-col gap-2.5">
          {move || {
            if empty.get() {
              return view! {
                <div class="md-empty-note flex-col items-start">
                  <span class="md-label">{move || t("tools.nec-no-load-label")}</span>
                  <strong class="text-sm">{move || t("tools.nec-no-load-title")}</strong>
                  <p class="md-muted text-xs">{move || t("tools.nec-load-empty-note")}</p>
                  <Button
                    variant=Variant::Outline
                    size=Size::Sm
                    on_click=Callback::new(move |_| on_add.run(()))
                  >
                    {move || t("tools.nec-add-load")}
                  </Button>
                </div>
              }
                .into_any();
            }
            view! {
              <div data-slot="nec-loads" class="flex flex-col gap-2">
                <For each=move || loads.with(|rs| rs.iter().map(|r| r.id).collect::<Vec<_>>()) key=|id| *id let:id>
                  {
                    // 行号要跟着增删变：`For` 按 id 键控、不会重建已有行，所以序号必须是
                    // 读信号的闭包，只在 aria-label 等用到的地方订阅；不能在行体里订阅整张表 ——
                    // 那会重建这一行，把正在执行的输入回调一起释放（wasm 里直接 panic）。
                    let idx = move || {
                      loads.with(|rs| rs.iter().position(|r| r.id == id).unwrap_or(0))
                    };
                    let label = move |f: String| format!("{f} {}", idx() + 1);
                    let wire_id = crate::util::unique_id("nec-load-wire");
                    let at_id = crate::util::unique_id("nec-load-at");
                    let r_id = crate::util::unique_id("nec-load-r");
                    let l_id = crate::util::unique_id("nec-load-l");
                    let c_id = crate::util::unique_id("nec-load-c");
                    let value = move |field: fn(&LoadRow) -> String| {
                      Signal::derive(move || {
                        loads.with(|rs| {
                          rs.iter()
                            .find(|r| r.id == id)
                            .map_or_else(String::new, &field)
                        })
                      })
                    };
                    view! {
                      <div class="md-tile flex flex-col gap-2">
                        <div class="flex flex-wrap items-end gap-2">
                          <Field
                            label=Signal::derive(move || t("tools.nec-load-wire-short"))
                            r#for=wire_id.clone()
                          >
                            <Input
                              id=wire_id
                              value=value(|r| r.wire.clone())
                              on_change=Callback::new(move |v: String| {
                                loads.update(|rs| {
                                  if let Some(r) = rs.iter_mut().find(|r| r.id == id) {
                                    r.wire = v;
                                  }
                                });
                              })
                              aria_label=Signal::derive(move || label(t("tools.nec-load-wire-index")))
                              class="md-input-sm w-16 text-right"
                            />
                          </Field>
                          <Field
                            label=Signal::derive(move || t("tools.nec-load-pos-short"))
                            r#for=at_id.clone()
                          >
                            <Input
                              id=at_id
                              value=value(|r| r.at.clone())
                              on_change=Callback::new(move |v: String| {
                                loads.update(|rs| {
                                  if let Some(r) = rs.iter_mut().find(|r| r.id == id) {
                                    r.at = v;
                                  }
                                });
                              })
                              aria_label=Signal::derive(move || label(t("tools.nec-load-position")))
                              class="md-input-sm w-20 text-right"
                            />
                          </Field>
                          <Button
                            variant=Variant::Ghost
                            size=Size::Sm
                            class="ms-auto"
                            aria_label=Signal::derive(move || {
                              format!("{} {}", t("log.delete"), idx() + 1)
                            })
                            on_click=Callback::new(move |_| on_remove.run(id))
                          >
                            "×"
                          </Button>
                        </div>
                        <div class="grid grid-cols-3 gap-2">
                          <Field label="R (Ω)" r#for=r_id.clone()>
                            <Input
                              id=r_id
                              value=value(|r| r.r_ohm.clone())
                              on_change=Callback::new(move |v: String| {
                                loads.update(|rs| {
                                  if let Some(r) = rs.iter_mut().find(|r| r.id == id) {
                                    r.r_ohm = v;
                                  }
                                });
                              })
                              aria_label=Signal::derive(move || label(t("tools.nec-load-r")))
                              class="md-input-sm w-full text-right"
                            />
                          </Field>
                          <Field label="L (µH)" r#for=l_id.clone()>
                            <Input
                              id=l_id
                              value=value(|r| r.l_uh.clone())
                              on_change=Callback::new(move |v: String| {
                                loads.update(|rs| {
                                  if let Some(r) = rs.iter_mut().find(|r| r.id == id) {
                                    r.l_uh = v;
                                  }
                                });
                              })
                              aria_label=Signal::derive(move || label(t("tools.nec-load-l")))
                              class="md-input-sm w-full text-right"
                            />
                          </Field>
                          <Field label="C (pF)" r#for=c_id.clone()>
                            <Input
                              id=c_id
                              value=value(|r| r.c_pf.clone())
                              on_change=Callback::new(move |v: String| {
                                loads.update(|rs| {
                                  if let Some(r) = rs.iter_mut().find(|r| r.id == id) {
                                    r.c_pf = v;
                                  }
                                });
                              })
                              aria_label=Signal::derive(move || label(t("tools.nec-load-c")))
                              class="md-input-sm w-full text-right"
                            />
                          </Field>
                        </div>
                      </div>
                    }
                  }
                </For>
              </div>
            }
              .into_any()
          }}
          <p class="md-muted text-xs">{move || t("tools.nec-load-note")}</p>
        </div>
      </ModernPanel>
    }
      .into_any();
  }

  view! {
    <div class=crate::kit::card_class_with("overflow-x-auto")>
      <div class="flex items-center justify-between border-b px-4 py-3">
        <span class="text-sm">{move || t("tools.nec-loads")}</span>
        <Button
          variant=Variant::Outline
          size=Size::Xs
          on_click=Callback::new(move |_| on_add.run(()))
        >
          {move || t("tools.nec-add-load")}
        </Button>
      </div>
      {move || {
        if loads.get().is_empty() {
          view! {
            <p class="px-4 py-3 text-xs text-muted-foreground">
              {move || t("tools.nec-no-loads")}
            </p>
          }
          .into_any()
        } else {
          view! {
            <table data-slot="nec-loads" class="w-full border-collapse text-xs">
              <thead class="bg-inset">
                <tr>
                  <th class="border px-2 py-1 text-left">{move || t("tools.nec-load-wire-index")}</th>
                  <th class="border px-2 py-1 text-left">{move || t("tools.nec-load-position")}</th>
                  <th class="border px-2 py-1 text-left">"R (Ω)"</th>
                  <th class="border px-2 py-1 text-left">"L (µH)"</th>
                  <th class="border px-2 py-1 text-left">"C (pF)"</th>
                  <th class="border px-2 py-1 text-left">{move || t("log.actions")}</th>
                </tr>
              </thead>
              <tbody>
                <For each=move || loads.get() key=|r| r.id let:row>
                  {
                    let id = row.id;
                    let idx = move || {
                      loads.with(|rs| rs.iter().position(|r| r.id == id).unwrap_or(0))
                    };
                    let label = move |f: String| format!("{f} {}", idx() + 1);
                    view! {
                      <tr>
                        <td class="border p-1">{cell!(loads, id, wire, label(t("tools.nec-load-wire-index")))}</td>
                        <td class="border p-1">{cell!(loads, id, at, label(t("tools.nec-load-position")))}</td>
                        <td class="border p-1">{cell!(loads, id, r_ohm, label(t("tools.nec-load-r")))}</td>
                        <td class="border p-1">{cell!(loads, id, l_uh, label(t("tools.nec-load-l")))}</td>
                        <td class="border p-1">{cell!(loads, id, c_pf, label(t("tools.nec-load-c")))}</td>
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
          }
          .into_any()
        }
      }}
    </div>
  }.into_any()
}
