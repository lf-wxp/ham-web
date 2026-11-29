//! DXCC 世界地图：按通联日志把世界地图着色为「未通联 / 已通联 / 已确认」choropleth。

use std::collections::BTreeSet;

use ham_web_core::dxcc_map::decode_binary;
use ham_web_core::log_stats::BAND_ORDER;
use leptos::prelude::*;
use leptos_router::NavigateOptions;
use leptos_router::hooks::use_navigate;

use crate::components::common::{Legend, PageContainer, PageHeader};
use crate::data::{self, LoadState};
use crate::i18n::{localized_name, t, tp};
use crate::pages::log::{StatsScopeSelect, scoped_log_entries, use_log_store, use_stats_scope};
use crate::pages::map::{DxccOverlay, MapView};
use crate::ui::{Button, Chip, ChipGroup, Size, Variant};
use crate::util::set_title;

#[component]
pub fn DxccMapPage() -> impl IntoView {
  set_title("radio.dxcc-world-map");

  let load = data::load_binary("/dxcc-entities.bin", decode_binary);
  let shapes = data::ready_signal(load);

  // 统计口径与日志页 / `/stats` 共用：选了某个台站，地图也只按那个台站的通联着色。
  let scope = use_stats_scope();
  let scoped = scoped_log_entries(scope);
  // 奖项进度取 store 上的会话级缓存（与上面的共享口径对应；日志页、统计页用的是同一份）。
  let progress = use_log_store().derived.awards;
  // 选中波段（None = 全部）；按波段切换着色与统计。
  let selected_band = RwSignal::new(None::<String>);
  let worked = Signal::derive(move || {
    let p = progress.get();
    match selected_band.get() {
      Some(b) => p
        .dxcc_by_band
        .get(&b)
        .map_or_else(BTreeSet::new, |x| x.worked.clone()),
      None => p.dxcc.worked.clone(),
    }
  });
  let confirmed = Signal::derive(move || {
    let p = progress.get();
    match selected_band.get() {
      Some(b) => p
        .dxcc_by_band
        .get(&b)
        .map_or_else(BTreeSet::new, |x| x.confirmed.clone()),
      None => p.dxcc.confirmed.clone(),
    }
  });
  // 日志里出现过的波段（按低频到高频排序），用于波段切换 chips。
  let bands = Memo::new(move |_| {
    let p = progress.get();
    let mut out: Vec<String> = BAND_ORDER
      .iter()
      .filter(|b| p.dxcc_by_band.contains_key(**b))
      .map(|b| (*b).to_owned())
      .collect();
    for b in p.dxcc_by_band.keys() {
      if !BAND_ORDER.contains(&b.as_str()) {
        out.push(b.clone());
      }
    }
    out
  });
  let total_entities = ham_web_core::dxcc::entities().len();

  // 点击实体 → 在地图下方展开详情；详情里的按钮再跳日志页按实体名过滤。
  let selected = RwSignal::new(None::<u16>);
  let navigate = use_navigate();
  let open_log = Callback::new(move |dxcc: u16| {
    if let Some(name) = ham_web_core::dxcc::entity_by_dxcc(dxcc).map(|e| e.name) {
      // 实体名含空格与 `&`（如 "St. Pierre & Miquelon"）：不编码会把查询串截成两个参数。
      let q = crate::util::encode_uri_component(name);
      navigate(&format!("/log?q={q}"), NavigateOptions::default());
    }
  });
  let on_entity_click = Callback::new(move |dxcc: u16| selected.set(Some(dxcc)));

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=Signal::derive(move || t("radio.dxcc-world-map"))
        subtitle=Signal::derive(move || t("radio.colored-by-your-log"))
        actions=ViewFn::from(move || {
          view! {
            <span class="border px-3 py-1 text-xs text-muted-foreground">
              {move || {
                tp(
                  "radio.worked-entities",
                  total_entities as u32,
                  &[&(progress.get().dxcc.worked.len()).to_string(), &total_entities.to_string()],
                )
              }}
            </span>
          }
        })
      />
      <PageContainer>
        <StatsScopeSelect scope=scope count=Signal::derive(move || scoped.with(Vec::len)) />
        // 统计条（跟随波段选择）
        <section class="grid grid-cols-3 gap-2">
          <div class=crate::kit::card_class_with("p-3 text-center")>
            <div class="text-xl tabular-nums">{move || worked.get().len()}</div>
            <div class="mt-0.5 text-xs text-muted-foreground">{move || t("log.worked")}</div>
          </div>
          <div class=crate::kit::card_class_with("p-3 text-center")>
            <div class="text-xl tabular-nums text-win-text">
              {move || confirmed.get().len()}
            </div>
            <div class="mt-0.5 text-xs text-muted-foreground">{move || t("log.confirmed")}</div>
          </div>
          <div class=crate::kit::card_class_with("p-3 text-center")>
            <div class="text-xl tabular-nums">
              {move || total_entities.saturating_sub(worked.get().len())}
            </div>
            <div class="mt-0.5 text-xs text-muted-foreground">{move || t("radio.not-worked-label")}</div>
          </div>
        </section>

        // 波段切换
        <ChipGroup
          value=Signal::derive(move || selected_band.get().unwrap_or_default())
          on_change=Callback::new(move |v: String| {
            selected_band.set(if v.is_empty() { None } else { Some(v) });
          })
          aria_label=Signal::derive(move || t("radio.band"))
        >
          <Chip value="".to_owned()>
            {view! { {move || t("exam.all")} }.into_any()}
          </Chip>
          {move || {
            bands
              .get()
              .into_iter()
              .map(|b| {
                let label = view! { {b.clone()} }.into_any();
                view! { <Chip value=b.clone()>{label}</Chip> }
              })
              .collect_view()
          }}
        </ChipGroup>

        // 地图
        <section class=crate::kit::card_pad_class()>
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
                  {move || t("radio.failed-to-load-dxcc")}
                </div>
              }
              .into_any()
            }
            LoadState::Ready(_) => {
              view! {
                <MapView>
                  <DxccOverlay shapes=shapes worked=worked confirmed=confirmed on_entity_click=on_entity_click />
                </MapView>
              }
              .into_any()
            }
          }}

          // 图例
          <div class="mt-3 space-y-1.5">
            <Legend
              items=vec![
                ("h-3 w-3 bg-win/70", "log.confirmed"),
                ("h-3 w-3 bg-primary/40", "log.worked"),
                ("h-3 w-3 border bg-foreground/5", "radio.not-worked-label"),
              ]
            />
            <div class="text-xs text-muted-foreground">{move || t("radio.scroll-pinch-to-zoom")}</div>
          </div>
          <p class="mt-2 text-xs text-muted-foreground">
            {move || t("radio.coloring-is-computed-from")}
          </p>
        </section>

        {move || {
          selected
            .get()
            .and_then(|dxcc| {
              let entity = ham_web_core::dxcc::entity_by_dxcc(dxcc)?;
              // 主名按界面语言取（中文界面中文名，en/es 界面英文名，与日志页 `localized_name`
              // 同一口径）；对侧拼写只在不同时作为次要名并排展示。
              let primary = localized_name(entity.name, entity.name_en);
              let secondary = (primary != entity.name_en).then_some(entity.name_en);
              let (worked, confirmed) = progress.with(|p| {
                (
                  p.dxcc.worked.contains(&dxcc),
                  p.dxcc.confirmed.contains(&dxcc),
                )
              });
              let bands: Vec<(String, bool)> = progress.with(|p| {
                BAND_ORDER
                  .iter()
                  .filter_map(|b| {
                    p.dxcc_by_band.get(*b).and_then(|x| {
                      x.worked
                        .contains(&dxcc)
                        .then(|| ((*b).to_owned(), x.confirmed.contains(&dxcc)))
                    })
                  })
                  .collect()
              });
              Some(view! {
                <section class=crate::kit::card_pad_class()>
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 class=crate::kit::card_title_class()>{move || t("radio.entity-detail")}</h2>
                      <p class="mt-1 text-sm">
                        {primary}
                        {secondary.map(|s| view! {
                          <span class="ml-2 text-xs text-muted-foreground">{s}</span>
                        })}
                      </p>
                    </div>
                    <div class="flex gap-2">
                      <Button
                        variant=Variant::Outline
                        size=Size::Sm
                        on_click=Callback::new(move |_| open_log.run(dxcc))
                      >
                        {move || t("radio.open-in-log")}
                      </Button>
                      <Button
                        variant=Variant::Ghost
                        size=Size::Sm
                        on_click=Callback::new(move |_| selected.set(None))
                      >
                        {move || t("log.close")}
                      </Button>
                    </div>
                  </div>
                  <dl class="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                    <div><dt class="text-xs text-muted-foreground">{move || t("radio.dxcc-id")}</dt><dd class="tabular-nums">{dxcc}</dd></div>
                    <div><dt class="text-xs text-muted-foreground">{move || t("radio.prefix")}</dt><dd>{entity.prefix}</dd></div>
                    <div><dt class="text-xs text-muted-foreground">{move || t("radio.continent")}</dt><dd>{entity.continent}</dd></div>
                    <div><dt class="text-xs text-muted-foreground">{move || t("radio.bands-worked")}</dt><dd class="tabular-nums">{bands.len()}</dd></div>
                    <div><dt class="text-xs text-muted-foreground">{move || t("log.confirmed")}</dt><dd>{if confirmed { "✓" } else { "—" }}</dd></div>
                  </dl>
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    {bands.into_iter().map(|(band, ok)| {
                      let label = if ok { format!("{band} · {}", t("log.confirmed")) } else { band };
                      view! { <span class="border px-2 py-0.5 text-xs">{label}</span> }
                    }).collect_view()}
                    {(!worked).then(|| view! { <span class="text-xs text-muted-foreground">{move || t("radio.not-worked-label")}</span> })}
                  </div>
                </section>
              })
            })
        }}
      </PageContainer>
    </div>
  }
}
