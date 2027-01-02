//! 现代风 `/callsign` 页面根：页头 → 读数带 → 01 解剖条 → 02 解码台 →
//! （有呼号时，首帧后）03 DX 判读 →（首帧后）04 参考台账 →（首帧后）05 分区地图
//! →（首帧后）06 五条用法。
//!
//! 页头与 01 / 02 在首屏同步挂载（02 里是查询输入与 12 项解析）；其余块各自包一层
//! `Deferred` 让出首帧，占位取下限（见 `docs/engineering/performance.md` §2）。
//! 输入与查询状态在本组件持有：`?call=` 预填查询框，01 用独立的 `BG4XYZ` 示例输入。

use ham_web_core::callsign::EXAMPLE_CALL;
use ham_web_core::dxcc::lookup;
use ham_web_core::logbook::StationInfo;
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use super::anatomy_panel::AnatomyPanel;
use super::atlas_panel::AtlasPanel;
use super::decode_panel::DecodePanel;
use super::dx_panel::DxPanel;
use super::head::ClsHead;
use super::map_panel::MapPanel;
use super::readouts::ClsReadouts;
use super::tips_panel::TipsPanel;
use crate::components::common::Deferred;
use crate::util::storage;

/// 03 DX 判读占位高度（rem）：仅在有呼号时出现。
const DX_PLACEHOLDER: &str = "21rem";
/// 04 参考台账占位高度（rem）。
const ATLAS_PLACEHOLDER: &str = "60rem";
/// 05 分区地图占位高度（rem）。
const MAP_PLACEHOLDER: &str = "26rem";
/// 06 五条用法占位高度（rem）。
const TIPS_PLACEHOLDER: &str = "15rem";

#[component]
pub(crate) fn ModernCallsignPage() -> impl IntoView {
  let query = use_query_map();
  let input = RwSignal::new(query.with_untracked(|q| q.get("call")).unwrap_or_default());
  // 01 结构解剖的示例输入：与查询框互不影响（默认 core 的示例呼号）。
  let example_input = RwSignal::new(EXAMPLE_CALL.to_owned());
  let home_grid = RwSignal::new(
    storage::get_json::<StationInfo>("station-info")
      .map(|station| station.gridsquare)
      .unwrap_or_default(),
  );
  // 05 分区地图：默认 CQ，高亮当前呼号所属实体。
  let is_cq = RwSignal::new(true);
  let zone_dxcc = Signal::derive(move || {
    let call = input.get().trim().to_ascii_uppercase();
    if call.is_empty() {
      return None;
    }
    lookup(&call).map(|entity| entity.dxcc)
  });
  // 只跟「有没有呼号」：03 DX 判读的存活不该随每个字符重建（重拉太阳数据、丢 NEC 结果）。
  let has_call = Memo::new(move |_| !input.get().trim().is_empty());

  view! {
    <div class="md-root">
      <div class="md-page md-cls-page">
        <ClsHead />
        <ClsReadouts />
        <AnatomyPanel input=example_input />
        <DecodePanel input=input home_grid=home_grid />
        {move || {
          has_call
            .get()
            .then(|| {
              view! {
                <Deferred min_height=DX_PLACEHOLDER>
                  <DxPanel
                    call=Signal::derive(move || input.get().trim().to_ascii_uppercase())
                    home_grid=Signal::derive(move || home_grid.get())
                  />
                </Deferred>
              }
            })
        }}
        <Deferred min_height=ATLAS_PLACEHOLDER>
          <AtlasPanel />
        </Deferred>
        <Deferred min_height=MAP_PLACEHOLDER>
          <MapPanel input=input is_cq=is_cq zone_dxcc=zone_dxcc />
        </Deferred>
        <Deferred min_height=TIPS_PLACEHOLDER>
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
