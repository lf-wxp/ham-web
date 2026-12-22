//! 现代风分区台页面：页头 → 分区台（工具条 / 地图 + 读数 / 标尺）→ 常识与要点。
//!
//! 首帧挂载页头与分区台（地图自带加载态）；常识与要点在首屏以下，包一层 `Deferred`
//! 让出首帧，占位高度取三语各宽度实测下限（见 `docs/engineering/performance.md` §2）。

use ham_web_core::dxcc;
use ham_web_core::dxcc_map::decode_binary;
use ham_web_core::zone::centered_entity_count;
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use super::concepts_panel::ZnConcepts;
use super::console::ZnConsole;
use super::head::ZnHead;
use super::state::ZoneState;
use super::tips_panel::ZnTips;
use crate::components::common::Deferred;
use crate::data::{self, BinaryLoad, LoadState};

#[component]
pub(crate) fn ModernZoneMapPage() -> impl IntoView {
  let url_query = use_query_map();
  let is_cq = RwSignal::new(true);
  let query = RwSignal::new(url_query.with_untracked(|q| q.get("q")).unwrap_or_default());
  let hit = RwSignal::new(None::<u16>);
  let selected = RwSignal::new(None::<u8>);
  let ruler_focus = RwSignal::new(1u8);
  let set_selection = move |zone: Option<u8>| {
    selected.set(zone);
    ruler_focus.set(zone.unwrap_or(1));
  };
  let failed_query = RwSignal::new(None::<String>);
  let focus = RwSignal::new(None::<(f64, f64)>);
  let view_reset = RwSignal::new(0u32);
  let hover = RwSignal::new(None::<(f64, f64)>);
  let tip = RwSignal::new(None::<(u16, f64, f64)>);

  // 地图边界只加载一次：页头形状计数、工具条 foot、地图本体重用同一份状态。
  let BinaryLoad {
    state: load_state,
    retry,
  } = data::load_binary_with_retry("/dxcc-entities.bin", decode_binary);
  let shape_stats = Signal::derive(move || match load_state.get() {
    LoadState::Ready(shapes) => {
      let boundary = shapes.shapes.len();
      Some((boundary, centered_entity_count(boundary)))
    }
    LoadState::Loading | LoadState::Failed => None,
  });

  let locate = Callback::new(move |()| {
    let q = query.get_untracked().trim().to_owned();
    if q.is_empty() {
      failed_query.set(Some(q));
      hit.set(None);
      return;
    }
    match dxcc::lookup(&q).or_else(|| dxcc::entity_by_name(&q)) {
      Some(entity) => {
        failed_query.set(None);
        let cq = is_cq.get_untracked();
        set_selection(Some(if cq { entity.cq } else { entity.itu }));
        hit.set(Some(entity.dxcc));
        focus.set(Some((entity.lat, entity.lon)));
      }
      None => {
        // 旧结果不能冒充新结果：撤掉金色标记与徽标，保留已选分区；错误留在输入框下方。
        failed_query.set(Some(q));
        hit.set(None);
      }
    }
  });

  let clear = Callback::new(move |()| {
    query.set(String::new());
    failed_query.set(None);
    hit.set(None);
    set_selection(None);
    focus.set(None);
    view_reset.update(|count| *count += 1);
  });

  let set_query = Callback::new(move |value: String| {
    query.set(value);
    failed_query.set(None);
  });

  let set_mode = Callback::new(move |next_cq: bool| {
    if is_cq.get_untracked() == next_cq {
      return;
    }
    is_cq.set(next_cq);
    // 有定位实体就跟着它换到另一套分区；没有定位就清空选中（CQ 25 ≠ ITU 25）。
    if let Some(id) = hit.get_untracked()
      && let Some(entity) = dxcc::entity_by_dxcc(id)
    {
      set_selection(Some(if next_cq { entity.cq } else { entity.itu }));
      return;
    }
    set_selection(None);
  });

  let select_zone = Callback::new(move |zone: u8| {
    let cq = is_cq.get_untracked();
    if let Some(id) = hit.get_untracked()
      && let Some(entity) = dxcc::entity_by_dxcc(id)
    {
      let hit_zone = if cq { entity.cq } else { entity.itu };
      if hit_zone != zone {
        // 旧定位已经不在新分区里：撤掉金标并把视图拉回全图，避免新分区在屏外。
        hit.set(None);
        focus.set(None);
        view_reset.update(|count| *count += 1);
      }
    }
    set_selection(Some(zone));
  });

  let pick_region = Callback::new(move |key: String| {
    let Ok(id) = key.parse::<u16>() else {
      return;
    };
    let Some(entity) = dxcc::entity_by_dxcc(id) else {
      return;
    };
    let cq = is_cq.get_untracked();
    set_selection(Some(if cq { entity.cq } else { entity.itu }));
    hit.set(Some(entity.dxcc));
  });

  let focus_entity = Callback::new(move |id: u16| {
    let Some(entity) = dxcc::entity_by_dxcc(id) else {
      return;
    };
    let cq = is_cq.get_untracked();
    set_selection(Some(if cq { entity.cq } else { entity.itu }));
    hit.set(Some(entity.dxcc));
    focus.set(Some((entity.lat, entity.lon)));
  });

  // 带 ?q= 打开时自动定位一次（从呼号查询页跳转过来的联动）。
  if !query.get_untracked().trim().is_empty() {
    locate.run(());
  }

  let state = ZoneState {
    is_cq,
    selected,
    ruler_focus,
    hit,
    query,
    failed_query,
    focus,
    view_reset,
    hover,
    tip,
    load_state,
    retry,
    shape_stats,
    locate,
    clear,
    set_mode,
    set_query,
    select_zone,
    pick_region,
    focus_entity,
  };

  view! {
    <div class="md-root">
      <div class="md-page md-zn-page">
        <ZnHead state=state />
        <ZnConsole state=state />
        <Deferred min_height="22rem">
          <div class="md-zn-notes" id="md-zn-notes">
            <ZnConcepts />
            <ZnTips />
          </div>
        </Deferred>
      </div>
    </div>
  }
}
