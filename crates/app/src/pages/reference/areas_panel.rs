//! 呼叫分区面板（设计板 `CALL AREAS`）：分区胶囊 + 中国地图 + 十块分区矩阵。
//!
//! 地图与矩阵共用同一个选区：点地图上的省份、点胶囊、点矩阵块都只是在改同一个分区号；
//! 再点一次已选中的分区（或点「全部」）＝取消，回到「全部同色」。
//! 矩阵的色相与地图同源（`call_area_color`），三处（胶囊色点 / 地图省份 / 矩阵块）一致。

use ham_web_core::reference::{CALL_AREAS, call_area_color};
use leptos::prelude::*;

use super::area_cells::AreaCells;
use crate::components::call_area_map::CallAreaMap;
use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::ui::{Chip, ChipGroup};

#[component]
pub(super) fn AreasPanel(
  #[prop(into)] selected: Signal<Option<String>>,
  #[prop(into)] on_select: Callback<String>,
) -> impl IntoView {
  let areas = CALL_AREAS.len();
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-areas-panel"))
      meta=ViewFn::from(move || {
        tf("exam.reference-areas-meta", &[&areas.to_string()])
      })
    >
      <div class="flex flex-col gap-3 p-3.5">
        <ChipGroup
          value=Signal::derive(move || selected.get().unwrap_or_default())
          on_change=on_select
          aria_label=Signal::derive(move || t("exam.call-area-map"))
        >
          // 空串 = 清空选区（与调用方的约定一致），默认就停在「全部」。
          <Chip value=String::new()>{move || t("exam.all")}</Chip>
          // `allow_deselect` 必须有：面板底部的说明与设计板都承诺「再点一次已选中的分区＝取消」，
          // 而 `Chip` 默认对已选中项吞掉 click。地图与矩阵走 `on_select` 直连，能切换；
          // 少了这个 prop，胶囊会变成三个入口里唯一不能取消的那一个。
          {CALL_AREAS
            .iter()
            .map(|area| {
              let color = call_area_color(area.digit);
              view! {
                <Chip value=area.digit.to_owned() allow_deselect=true>
                  <span class="md-area-dot" style=format!("background: {color}")></span>
                  <span class="md-mono">{area.digit}</span>
                </Chip>
              }
            })
            .collect_view()}
        </ChipGroup>
        <CallAreaMap selected=selected on_select=on_select />
        <AreaCells selected=selected on_select=on_select />
        <p class="md-muted md-sm">{move || t("exam.reference-areas-note")}</p>
      </div>
    </SectionCard>
  }
}
