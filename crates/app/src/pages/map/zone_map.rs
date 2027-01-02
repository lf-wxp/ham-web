//! 分区地图组件：加载 DXCC 边界并按 CQ / ITU 分区着色。
//!
//! 独立页 `/zone-map` 与「呼号查询」页共用本组件，避免各自重复写一遍
//! 「加载 `dxcc-entities.bin` + 组装 ZoneOverlay」的样板。

use std::collections::BTreeMap;

use ham_web_core::dxcc;
use ham_web_core::dxcc_map::decode_binary;
use ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX};
use leptos::prelude::*;

use super::{MapView, ZoneOverlay};
use crate::data::{self, LoadState};
use crate::i18n::{t, tf};

/// 分区地图：自带边界数据加载，按当前分区制式着色并高亮指定实体。
#[component]
pub fn ZoneMap(
  /// `true` 为 CQ 分区（1–40），`false` 为 ITU 分区（1–90）。
  #[prop(into)]
  is_cq: Signal<bool>,
  /// 需要高亮的实体（DXCC 编号）。
  #[prop(into)]
  highlight: Signal<Option<u16>>,
  /// 可选：外部定位 `(纬度, 经度)`。
  #[prop(optional, into)]
  focus: Signal<Option<(f64, f64)>>,
  /// 可选：点击某个实体（参数为 DXCC 编号字符串）。
  #[prop(optional)]
  on_region_click: Option<Callback<String>>,
) -> impl IntoView {
  // 实体名经 `kt_tracked` 翻译（英文 / 西语的地图 tooltip），与宿主页面共用同一份词典拉取。
  crate::data::use_knowledge_i18n();
  let load = data::load_binary("/dxcc-entities.bin", decode_binary);
  let shapes = data::ready_signal(load);

  let max_zone = Signal::derive(move || {
    if is_cq.get() {
      CQ_ZONE_MAX
    } else {
      ITU_ZONE_MAX
    }
  });
  // 全部实体（含无几何者）→ 分区号，供区域着色与中心点标记共用。`Memo`：平铺三份、每份读两次，
  // derive 每读一次就重建一遍 340 项的映射。
  let zone_of = Memo::new(move |_| {
    let cq = is_cq.get();
    dxcc::entities()
      .iter()
      .map(|e| (e.dxcc.to_string(), if cq { e.cq } else { e.itu }))
      .collect::<BTreeMap<String, u8>>()
  });
  let title_of = Callback::new(move |key: String| {
    let Ok(id) = key.parse::<u16>() else {
      return key;
    };
    let Some(e) = dxcc::entity_by_dxcc(id) else {
      return key;
    };
    let cq = is_cq.get_untracked();
    let zone = if cq { e.cq } else { e.itu };
    let label = if cq { t("common.cq") } else { t("common.itu") };
    tf(
      "radio.zone-with-entity",
      &[&crate::data::kt_tracked(e.name), &label, &zone.to_string()],
    )
  });
  let on_click = on_region_click.unwrap_or_else(|| Callback::new(|_: String| {}));

  view! {
    {move || match load.get() {
      LoadState::Loading => {
        view! {
          <div class="py-6">
            <crate::components::common::LoadingBlock
              tall=true
              label=Signal::derive(move || t("radio.loading-map-data"))
            />
          </div>
        }
        .into_any()
      }
      LoadState::Failed => {
        view! {
          <div class="py-12 text-center text-sm text-muted-foreground">
            {move || t("radio.failed-to-load-boundary")}
          </div>
        }
        .into_any()
      }
      LoadState::Ready(_) => {
        view! {
          <MapView
            aria_label=Signal::derive(move || t("radio.cq-itu-zone-map-with-hints"))
            focus=focus
          >
            <ZoneOverlay
              shapes=shapes
              zone_of=zone_of
              max_zone=max_zone
              highlight=highlight
              title_of=title_of
              on_click=on_click
            />
          </MapView>
        }
        .into_any()
      }
    }}
  }
}
