//! DXCC 申请记录表的正文：表 + 导出 CSV + 说明。
//!
//! 像素风把它收在 [`super::apply_sheet::DxccApplySheet`] 的折叠触发器下面；现代风把触发器
//! 画在奖状面板的脚注行里，正文直接复用这里 —— 两套皮肤的表格与导出行为只写一遍。

use ham_web_core::award_apply::{ApplyRow, ApplyVia, to_csv};
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{localized_name, t};
use crate::ui::{
  Button, Size, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Variant,
};
use crate::util::download_text;

fn via_key(via: ApplyVia) -> &'static str {
  match via {
    ApplyVia::None => "log.via-none",
    ApplyVia::Card => "log.via-card",
    ApplyVia::Lotw => "log.via-lotw",
    ApplyVia::Eqsl => "log.via-eqsl",
    ApplyVia::Qrz => "log.via-qrz",
  }
}

#[component]
pub(crate) fn DxccApplyBody(
  /// 申请表的行（`LogStore::derived` 上的会话级缓存）。
  sheet: Memo<Vec<ApplyRow>>,
  /// 展开态由调用方持有（收起时不渲染整张表）。
  open: RwSignal<bool>,
  /// 正文容器的内距：像素风在卡片里是 `px-4 pb-4`，现代风的面板是 14px。
  #[prop(optional, into)]
  class: String,
) -> impl IntoView {
  // 导出在点击时才读缓存（借用、不克隆）：回调里没有响应式上下文，读 `untracked` 即可，
  // 点下去拿到的永远是当下那一份。
  let export = Callback::new(move |_| {
    sheet.with_untracked(|rows| {
      download_text("dxcc-apply.csv", &to_csv(rows), "text/csv;charset=utf-8");
    });
  });

  view! {
    // 外层容器常驻：`aria-controls` 指向的 id 在收起时也必须存在（否则是悬空 IDREF）。
    // 表格正文仍只在展开时渲染：一百多行的表格一直挂在 DOM 里既拖慢页面，
    // 也会让按文本定位的用例撞上隐藏的同名单元格。
    <div id="dxcc-apply-body">
      <Show when=move || open.get()>
        <div class=class.clone()>
        <p class="text-xs text-muted-foreground">{move || t("log.apply-sheet-desc")}</p>

        // 表格订阅 `sheet`：像素风里上层会在日志变化时把本组件整体重建，现代风的奖状面板
        // 不会 —— 展开状态下新增 / 删除一条通联，表格必须自己跟着变，否则与导出的 CSV 对不上。
        {move || {
          sheet.with(|rows| {
            if rows.is_empty() {
              return view! {
                <EmptyState plain=true title=Signal::derive(move || t("log.apply-sheet-empty")) />
              }
                .into_any();
            }
            let body = rows
              .iter()
              .map(|row| {
                let entity = localized_name(row.entity, row.entity_en);
                let callsign = row.callsign.clone();
                let date = row.date.clone();
                let band = row.band.clone();
                let mode = row.mode.clone();
                let via = t(via_key(row.via));
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                      {entity}
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono")>
                      {callsign}
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap tabular-nums")>
                      {date}
                    </TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{band}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{mode}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>
                      {via}
                    </TableCell>
                  </TableRow>
                }
              })
              .collect_view();
            view! {
              <div class="space-y-2">
                <div class="flex justify-end">
                  <Button variant=Variant::Outline size=Size::Sm on_click=export>
                    {move || t("log.export-csv")}
                  </Button>
                </div>
                <Table
                  class="min-w-[640px]"
                  density=crate::ui::TableDensity::Compact
                  aria_label=Signal::derive(|| t("log.apply-sheet-table"))
                  tabindex="0"
                  role="region"
                >
                  <TableHead>
                    <TableRow>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("contest.entity")}</TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.callsign")}</TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.date")}</TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.band")}</TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.mode")}</TableHeader>
                      <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.qsl-via")}</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>{body}</TableBody>
                </Table>
              </div>
            }
              .into_any()
          })
        }}
        </div>
      </Show>
    </div>
  }
}
