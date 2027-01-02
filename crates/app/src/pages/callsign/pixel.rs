//! 像素风 `/callsign`：旧版「呼号解析 + 查询与 DX 判读 + 4 张参考表 + 规则 + 分区地图 + 用法」。
//!
//! 子组件留在 `pages/callsign/` 下的旧文件（`callsign_structure` 等），只给像素风用；
//! 现代风是 `modern/` 的 S9 呼号解剖台，两套皮肤不共享 DOM。

use ham_web_core::callsign::CALLSIGN_TIPS;
use ham_web_core::dxcc::lookup;
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use super::callsign_lookup::CallsignLookup;
use super::callsign_reference::CallsignReference;
use super::callsign_structure::CallsignStructure;
use crate::components::common::{BulletSection, KnowledgePage};
use crate::i18n::t;
use crate::pages::map::ZoneMap;
use crate::ui::{Chip, ChipGroup, card_title_class};

#[component]
pub(super) fn PixelCallsignPage() -> impl IntoView {
  let query = use_query_map();
  let input = RwSignal::new(query.with_untracked(|q| q.get("call")).unwrap_or_default());
  // 分区地图：默认 CQ，高亮当前呼号所属实体。
  let is_cq = RwSignal::new(true);
  let zone_dxcc = Signal::derive(move || {
    let call = input.get().trim().to_ascii_uppercase();
    if call.is_empty() {
      return None;
    }
    lookup(&call).map(|e| e.dxcc)
  });

  view! {
    <KnowledgePage
      title=move || t("tools.callsign-knowledge")
      subtitle=move || t("radio.callsign-knowledge-hub")
    >
      <CallsignStructure />
      <CallsignLookup input=input />
      <CallsignReference />

      <section class=crate::kit::card_class()>
        <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <h2 class=card_title_class("mr-auto")>{move || t("radio.zone-map-cq-itu")}</h2>
          <ChipGroup
            value=Signal::derive(move || (if is_cq.get() { "cq" } else { "itu" }).to_string())
            on_change=Callback::new(move |v: String| is_cq.set(v == "cq"))
            aria_label=Signal::derive(move || t("radio.zone-map-cq-itu"))
          >
            {
              let cq = view! { {move || t("common.cq-zone")} }.into_any();
              let itu = view! { {move || t("common.itu-zone")} }.into_any();
              view! {
                <Chip value="cq".to_string()>{cq}</Chip>
                <Chip value="itu".to_string()>{itu}</Chip>
              }
            }
          </ChipGroup>
        </div>
        <div class="p-4">
          <ZoneMap is_cq=is_cq highlight=zone_dxcc />
        </div>
        <p class="border-t px-4 py-3 text-xs text-muted-foreground">
          {move || t("radio.coloured-by-each-dxcc")}
          <a
            href=move || {
              let call = input.get().trim().to_ascii_uppercase();
              if call.is_empty() {
                "/zone-map".to_owned()
              } else {
                format!("/zone-map?q={}", js_sys::encode_uri_component(&call))
              }
            }
            class="ml-1 text-primary"
          >
            {move || t("radio.open-the-full-zone")}
          </a>
        </p>
      </section>

      <BulletSection title="radio.how-to-use" items=CALLSIGN_TIPS />
    </KnowledgePage>
  }
}
