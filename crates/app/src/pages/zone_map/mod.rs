//! CQ / ITU 分区地图：两套皮肤共用 `ham_web_core::zone` 的实体 / 分区口径与
//! `public/dxcc-entities.bin` 的边界数据。
//!
//! 现代风按设计板 `pg_zone_map` 落成 S9「分区台」（`modern/`：页头总量 → 分区台
//! 工具条 / 地图 + 当前分区读数 / 40·90 格标尺 → 常识与要点）；像素风保留旧版
//! 三张卡（`pixel.rs`）。路由外壳追加的「相关主题」两套皮肤共用，本页没有自测。

mod modern;
mod pixel;

use leptos::prelude::*;

/// CQ / ITU 分区地图页。
#[component]
pub fn ZoneMapPage() -> impl IntoView {
  crate::util::set_title("radio.cq-itu-zone-map");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图经 `KnowledgePage` 挂词典；现代风自带页头，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernZoneMapPage /> }.into_any();
  }
  view! { <pixel::PixelZoneMapPage /> }.into_any()
}
