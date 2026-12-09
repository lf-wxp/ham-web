//! 现代风 NEC 页面外壳：按设计板顺序铺开 页头 → 求解条 → A/B/C 三栏 → D 分析 → E 存档。
//!
//! A（建模 · 几何）与 C（建模 · 环境与工具）在桌面共占左 7 栏、上下排列；
//! B（结果 · 观察）占右 5 栏并跨两行，改动参数时结果始终在视野里。窄屏按
//! A → B → C 的阅读顺序单列堆叠（DOM 顺序即阅读顺序）。
//!
//! 首屏以下的重块（结果区、三维图、扫频、传输线、NVIS、方向表、存档）各自包
//! `Deferred`：求解与图表都在第一帧之后挂载，切页不卡在矩量法上。

use leptos::prelude::*;

use crate::components::common::{Deferred, PageHeader};
use crate::i18n::t;
use crate::kit_modern::{ModernSectionHead, ModernStateBadge};
use crate::ui::{Badge, BadgeTone};

use super::super::canvas::WireCanvas;
use super::super::design::DesignSection;
use super::super::design_archive::DesignArchiveSection;
use super::super::direction_table::DirectionTable;
use super::super::ground_material::GroundMaterialSection;
use super::super::import_export::ImportExportSection;
use super::super::lines::LinesSection;
use super::super::load_table::LoadTable;
use super::super::nec_page::NecWorkbench;
use super::super::nvis::NvisSection;
use super::super::pattern_3d::Pattern3d;
use super::super::sweep::SweepSection;
use super::super::wire_table::WireTable;
use super::labels::{state_label, state_tone};
use super::preset_panel::PresetPanel;
use super::result_panels::ModernResultPanels;
use super::status_bar::StatusBar;

/// 把主尺寸输入解析成米制值；解析不了就是 `None`（读数写 `—`，不拿默认值冒充用户的输入）。
fn len_value(text: &str) -> Option<f64> {
  text
    .trim()
    .parse::<f64>()
    .ok()
    .filter(|v| v.is_finite() && *v > 0.0)
}

#[component]
pub(in crate::pages::nec) fn ModernNecPage(wb: NecWorkbench) -> impl IntoView {
  let phase = wb.phase;
  let tone = Signal::derive(move || state_tone(phase.get()));
  let badge_label = Signal::derive(move || state_label(phase.get()));
  let len_m = Signal::derive(move || len_value(&wb.len_m.get()));

  // 页头右侧：路由标记 + 当前求解状态（与吸顶求解条同源，不维护第二份状态）。
  let head_actions = ViewFn::from(move || {
    view! {
      <div class="flex flex-wrap items-center gap-2">
        <Badge tone=BadgeTone::Accent>{move || t("tools.nec-tag-nec")}</Badge>
        <Badge>{move || t("tools.nec-tag-sig")}</Badge>
        <ModernStateBadge tone=tone label=badge_label />
      </div>
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page">
        <PageHeader
          title=Signal::derive(move || t("tools.nec-antenna-solver"))
          subtitle=Signal::derive(move || t("tools.nec-solves-wire-antennas"))
          actions=head_actions
        />

        <StatusBar wb=wb />

        <div class="flex flex-col gap-3.5 pt-3.5">
          {move || {
            let msg = wb.notice.get();
            (!msg.is_empty())
              .then(|| view! { <p class="md-muted text-xs" role="status">{msg}</p> })
          }}

          <div class="md-nec-bench">
            <div class="md-nec-left">
            <section data-nec-col="model" class="flex flex-col gap-3.5 min-w-0">
              <ModernSectionHead
                kicker=Signal::derive(move || t("tools.nec-sec-model-kicker"))
                title=Signal::derive(move || t("tools.nec-sec-model"))
                note=Signal::derive(move || t("tools.nec-sec-model-note"))
              />
              <PresetPanel wb=wb />
              <WireCanvas wires=wb.wires new_id=wb.new_id feed=wb.feed />
              <WireTable
                wires=wb.wires
                on_add=wb.add_wire
                on_remove=wb.remove_wire
                feed=wb.feed
              />
            </section>

            <section data-nec-col="env" class="flex flex-col gap-3.5 min-w-0">
              <ModernSectionHead
                kicker=Signal::derive(move || t("tools.nec-sec-env-kicker"))
                title=Signal::derive(move || t("tools.nec-sec-env"))
                note=Signal::derive(move || t("tools.nec-sec-env-note"))
              />
              <div class="md-cols-2">
                <LoadTable
                  loads=wb.loads
                  on_add=wb.add_load
                  on_remove=wb.remove_load
                />
                <GroundMaterialSection
                  ground_kind=wb.ground_kind
                  eps_r=wb.eps_r
                  sigma_ground=wb.sigma_ground
                  material=wb.material
                />
              </div>
              <Deferred>
                <LinesSection lines=wb.lines new_id=wb.new_id />
              </Deferred>
              <DesignSection
                freq_mhz=wb.freq_mhz
                wires=wb.wires
                feed=wb.feed
                row_factory=wb.row_factory
                radius_m=wb.radius_m
                ground_kind=wb.ground_kind
              />
              <ImportExportSection
                nec_text=wb.nec_text
                on_import=wb.do_import
                on_export=wb.do_export
              />
            </section>
            </div>

            <div class="md-nec-right">
            <section
              id="nec-readout"
              data-nec-col="read"
              class="flex flex-col gap-3.5 min-w-0"
            >
              <ModernSectionHead
                kicker=Signal::derive(move || t("tools.nec-sec-read-kicker"))
                title=Signal::derive(move || t("tools.nec-sec-read"))
                note=Signal::derive(move || t("tools.nec-sec-read-note"))
              />
              <Deferred>
                <ModernResultPanels
                  result=wb.result
                  freq_hz=wb.freq_hz
                  len_m=len_m
                  ground_kind=wb.ground_kind
                  phase=wb.phase
                />
              </Deferred>
              <Deferred>
                <Pattern3d result=wb.result phase=wb.phase />
              </Deferred>
            </section>

            </div>
          </div>

          <section class="flex flex-col gap-3.5 min-w-0" aria-label=move || t("tools.nec-sec-analysis")>
            <ModernSectionHead
              kicker=Signal::derive(move || t("tools.nec-sec-analysis-kicker"))
              title=Signal::derive(move || t("tools.nec-sec-analysis"))
              note=Signal::derive(move || t("tools.nec-sec-analysis-note"))
            />
            <div class="md-cols-7-5">
              <Deferred>
                <SweepSection
                  input=wb.settled_input
                  lines=Signal::derive(move || wb.settled_lines.get())
                />
              </Deferred>
              <Deferred>
                <NvisSection result=wb.result />
              </Deferred>
            </div>
            <Deferred>
              <DirectionTable result=wb.result />
            </Deferred>
          </section>

          <section class="flex flex-col gap-3.5 min-w-0" aria-label=move || t("tools.nec-sec-archive")>
            <ModernSectionHead
              kicker=Signal::derive(move || t("tools.nec-sec-archive-kicker"))
              title=Signal::derive(move || t("tools.nec-sec-archive"))
              note=Signal::derive(move || t("tools.nec-sec-archive-note"))
            />
            <Deferred>
              <DesignArchiveSection
                current=wb.active_input
                lines=wb.core_lines
                on_load=wb.load_design
              />
            </Deferred>
          </section>
        </div>
      </div>
    </div>
  }
}
