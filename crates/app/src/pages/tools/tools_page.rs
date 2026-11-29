use leptos::prelude::*;
use leptos_router::NavigateOptions;

use crate::components::common::{PageContainer, PageHeader, StickyPanel};
use crate::icons::IconKind;
use crate::ui::MobileNavDrawer;
use crate::util::{document, scroll_to_element, set_title};

use super::antenna_length::AntennaLength;
use super::antenna_matcher::AntennaMatcher;
use super::aprs_codec::AprsCodec;
use super::attenuator_calculator::AttenuatorCalculator;
use super::atu_synth::AtuSynth;
use super::battery_runtime::BatteryRuntime;
use super::callsign_lookup::CallsignLookup;
use super::capacitor_code::CapacitorCode;
use super::carrier_dbc::CarrierDbc;
use super::cascade_gain::CascadeGain;
use super::coil_yagi_calculator::CoilYagiCalculator;
use super::common_mode_choke::CommonModeChoke;
use super::contest_scorer::ContestScorer;
use super::cw_bandwidth::CwBandwidth;
use super::dbm_converter::DbmConverter;
use super::dbm_dbuv::DbmDbuv;
use super::decibel_gain::DecibelGain;
use super::distance_bearing::DistanceBearing;
use super::doppler_calculator::DopplerCalculator;
use super::duty_power::DutyPower;
use super::eirp_calculator::EirpCalculator;
use super::external_noise::ExternalNoise;
use super::feedline_loss::FeedlineLoss;
use super::filter_design::FilterDesign;
use super::freq_wavelength::FreqWavelength;
use super::frequency_units::FrequencyUnits;
use super::fresnel_zone::FresnelZone;
use super::fspl_calculator::FsplCalculator;
use super::gain_conversion::GainConversion;
use super::ground_wave::GroundWave;
use super::intermod_calculator::IntermodCalculator;
use super::ip3_cascade::Ip3Cascade;
use super::lc_resonance::LcResonance;
use super::link_budget_calculator::LinkBudgetCalculator;
use super::loading_coil::LoadingCoilTool;
use super::lora_calculator::LoraCalculator;
use super::magnetic_loop::MagneticLoopTool;
use super::mode_encoder::ModeEncoder;
use super::noise_cascade::NoiseCascade;
use super::off_grid::OffGrid;
use super::ohms_law::OhmsLaw;
use super::oscillator::Oscillator;
use super::parabolic_dish::ParabolicDish;
use super::path_profile::PathProfile;
use super::propagation_estimator::PropagationEstimator;
use super::radiogram_generator::RadiogramGenerator;
use super::rain_fade::RainFade;
use super::reactance::Reactance;
use super::receiver_sensitivity::ReceiverSensitivity;
use super::resistor_color_code::ResistorColorCode;
use super::resistor_parallel::ResistorParallel;
use super::rf_exposure::RfExposure;
use super::smd_resistor_code::SmdResistorCode;
use super::smith_chart::SmithChart;
use super::soft_tnc::SoftTnc;
use super::station_link::StationLink;
use super::stub_match::StubMatch;
use super::swr_converter::SwrConverter;
use super::tone_squelch::ToneSquelch;
use super::tool_body::ToolBody;
use super::tool_mount::ToolMount;
use super::tool_section::ToolSection;
use super::toroid_winding::ToroidWinding;
use super::transformer_calculator::TransformerCalculator;
use super::trap::TrapTool;
use super::tx_line::TxLine;
use super::utc_clock::UtcClock;
use super::waveguide_calculator::WaveguideCalculator;
use super::wire_gauge::WireGauge;
use crate::i18n::t;

/// 工具目录（锚点 id + 目录标题词条）。标题必须走 i18n：这里存的是**词条 key** 而不是文字，
/// 否则 en / es 界面会露中文（i18n 检查器扫不到 const 数据）。
const TOOL_NAV: &[(&str, &str)] = &[
  ("freq-wavelength", "tools.frequency-wavelength"),
  ("dbm-power", "tools.dbm-power"),
  ("decibel-gain", "tools.decibel-gain"),
  ("dbc", "tools.carrier-relative-dbc"),
  ("ohms-law", "tools.ohm-s-law"),
  ("cw-bandwidth", "tools.cw-required-bandwidth"),
  ("lc-resonance", "tools.lc-resonance"),
  ("reactance", "tools.capacitive-inductive-reactance"),
  ("antenna-length", "tools.antenna-length"),
  ("antenna-matcher", "tools.antenna-matching"),
  ("smith", "tools.smith-chart"),
  ("swr", "tools.swr"),
  ("cascade-gain", "tools.cascaded-gain"),
  ("resistor", "tools.resistors-in-series-parallel"),
  ("freq-units", "tools.frequency-units"),
  ("battery", "tools.battery-runtime"),
  ("off-grid", "tools.offgrid"),
  ("dbm-dbuv", "tools.dbm-db-v"),
  ("feedline-loss", "tools.feedline-loss"),
  ("filter-design", "tools.filter-design"),
  ("callsign-lookup", "tools.callsign-lookup"),
  ("distance-bearing", "tools.distance-bearing"),
  ("propagation-muf", "tools.propagation-muf"),
  ("doppler", "tools.satellite-doppler"),
  ("fspl", "tools.path-loss"),
  ("fresnel-zone", "tools.fresnel-zone"),
  ("path-profile", "tools.path-profile"),
  ("intermod", "tools.intermod"),
  ("parabolic-dish", "tools.parabolic-dish"),
  ("waveguide", "tools.waveguide"),
  ("rain-fade", "tools.rain-fade"),
  ("duty-power", "tools.duty-power"),
  ("ip3-cascade", "tools.ip3-cascade"),
  // 与正文章节标题同一条词条：目录里显示成完整标题（如「EIRP 有效辐射功率」）。
  ("eirp", "tools.eirp-effective-radiated-power"),
  ("link-budget", "tools.link-budget"),
  ("station-link", "tools.station-link"),
  ("external-noise", "tools.external-noise"),
  ("ground-wave", "tools.ground-wave"),
  ("lora", "tools.lora"),
  ("radiogram", "tools.radiogram"),
  ("receiver-sensitivity", "tools.receiver-sensitivity-toc"),
  ("noise-cascade", "tools.noise-cascade"),
  ("gain-conversion", "tools.gain-conversion"),
  ("resistor-code", "tools.resistor-colour-code"),
  ("smd-resistor", "tools.smd-resistor-code"),
  ("capacitor-code", "tools.capacitor-code"),
  ("contest-scorer", "tools.contest-scoring"),
  ("coil-yagi", "tools.coil-yagi-calculator"),
  ("attenuator", "tools.attenuator"),
  ("transformer", "tools.transformer-impedance"),
  ("utc-clock", "tools.utc-time-heading"),
  ("tx-line", "tools.transmission-line-impedance"),
  ("stub-match", "tools.stub-match"),
  ("atu-synth", "tools.atu-synth"),
  ("toroid-winding", "tools.toroid-winding"),
  ("common-mode-choke", "tools.common-mode-choke"),
  ("magnetic-loop", "tools.magloop"),
  ("loading-coil", "tools.loading-coil"),
  ("trap", "tools.trap"),
  ("wire-gauge", "tools.wire-gauge-and-voltage"),
  ("oscillator", "tools.crystal-oscillator"),
  ("rf-exposure", "tools.rf-exposure-evaluation"),
  ("tone-squelch", "tools.tone-squelch-and-repeater"),
  ("aprs-codec", "tools.aprs-codec"),
  ("soft-tnc", "tools.soft-tnc"),
  ("mode-encoder", "tools.digital-mode-encoding"),
];

/// 工具复杂度分档：只定版式契约，不排功能高低。
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum ToolTier {
  /// 单值 / 双值：1 个结果，≤4 个输入，无表、无图、无选择器。
  A,
  /// 多参数 / 多结果：结果 ≥2、结果表、≥5 个输入，或带选择器 / 多行文本。
  B,
  /// 图联动：输入驱动图表 / 示意图。
  C1,
  /// 独立工作台：多面板 / 画布编辑 / 指针拖拽；只用于独立路由。
  C2,
}

impl ToolTier {
  /// 索引里按这三档分组；C2 不在 `/tools` 内嵌，另见 [`TOOL_WORKBENCHES`]。
  const GROUPS: [Self; 3] = [Self::A, Self::B, Self::C1];

  const fn code(self) -> &'static str {
    match self {
      Self::A => "A",
      Self::B => "B",
      Self::C1 => "C1",
      Self::C2 => "C2",
    }
  }

  const fn label_key(self) -> &'static str {
    match self {
      Self::A => "tools.tier-a",
      Self::B => "tools.tier-b",
      Self::C1 => "tools.tier-c1",
      Self::C2 => "tools.tier-c2",
    }
  }
}

/// 66 个 `/tools` 小节的档位；与 [`TOOL_NAV`] 逐 id 对应，单测保证不重不漏。
///
/// 判定顺序 C2 → C1 → B → A，见 `docs/design/s9-console-data-todo.md` L6。
/// `/tools` 里没有 C2；C2 只列独立工作台路由。
const TOOL_TIERS: &[(&str, ToolTier)] = &[
  ("freq-wavelength", ToolTier::A),
  ("dbm-power", ToolTier::B),
  ("decibel-gain", ToolTier::B),
  ("dbc", ToolTier::A),
  ("ohms-law", ToolTier::A),
  ("cw-bandwidth", ToolTier::A),
  ("lc-resonance", ToolTier::A),
  ("reactance", ToolTier::A),
  ("antenna-length", ToolTier::A),
  ("antenna-matcher", ToolTier::A),
  ("smith", ToolTier::C1),
  ("swr", ToolTier::A),
  ("cascade-gain", ToolTier::A),
  ("resistor", ToolTier::A),
  ("freq-units", ToolTier::A),
  ("battery", ToolTier::A),
  ("off-grid", ToolTier::B),
  ("dbm-dbuv", ToolTier::A),
  ("feedline-loss", ToolTier::B),
  ("filter-design", ToolTier::B),
  ("callsign-lookup", ToolTier::A),
  ("distance-bearing", ToolTier::A),
  ("propagation-muf", ToolTier::A),
  ("doppler", ToolTier::A),
  ("fspl", ToolTier::A),
  ("fresnel-zone", ToolTier::B),
  ("path-profile", ToolTier::C1),
  ("intermod", ToolTier::B),
  ("parabolic-dish", ToolTier::B),
  ("waveguide", ToolTier::B),
  ("rain-fade", ToolTier::A),
  ("duty-power", ToolTier::B),
  ("ip3-cascade", ToolTier::B),
  ("eirp", ToolTier::A),
  ("link-budget", ToolTier::B),
  ("station-link", ToolTier::B),
  ("external-noise", ToolTier::B),
  ("ground-wave", ToolTier::B),
  ("lora", ToolTier::B),
  ("radiogram", ToolTier::B),
  ("receiver-sensitivity", ToolTier::A),
  ("noise-cascade", ToolTier::B),
  ("gain-conversion", ToolTier::A),
  ("resistor-code", ToolTier::A),
  ("smd-resistor", ToolTier::A),
  ("capacitor-code", ToolTier::A),
  ("contest-scorer", ToolTier::A),
  ("coil-yagi", ToolTier::A),
  ("attenuator", ToolTier::A),
  ("transformer", ToolTier::A),
  ("utc-clock", ToolTier::B),
  ("tx-line", ToolTier::B),
  ("stub-match", ToolTier::B),
  ("atu-synth", ToolTier::B),
  ("toroid-winding", ToolTier::B),
  ("common-mode-choke", ToolTier::B),
  ("magnetic-loop", ToolTier::B),
  ("loading-coil", ToolTier::A),
  ("trap", ToolTier::B),
  ("wire-gauge", ToolTier::B),
  ("oscillator", ToolTier::B),
  ("rf-exposure", ToolTier::A),
  ("tone-squelch", ToolTier::A),
  ("aprs-codec", ToolTier::A),
  ("soft-tnc", ToolTier::B),
  ("mode-encoder", ToolTier::B),
];

/// 独立工作台（C2）：多面板 / 画布编辑 / 指针拖拽，不做成 `/tools` 内嵌小节。
/// 只列已确认的路由；新工作台先在这里登记，再由索引链接过去。
const TOOL_WORKBENCHES: &[&str] = &["/nec", "/smith", "/waveform-lab", "/sdr-waterfall"];

fn tier_of(id: &str) -> Option<ToolTier> {
  TOOL_TIERS
    .iter()
    .find(|(key, _)| *key == id)
    .map(|(_, tier)| *tier)
}

/// 滚动到指定工具（让出吸顶页头，见 `util::scroll_to_element`）。
fn scroll_to(id: &str) {
  if let Some(el) = document().get_element_by_id(id) {
    scroll_to_element(&el);
    // 落点闪一下：46 个计算器长得一模一样，跳过去之后如果没有任何标记，
    // 用户会怀疑「到底跳到哪了」。属性只写给现代风的 `.md-panel`，像素页没有这条规则。
    let _ = el.set_attribute("data-flash", "true");
    let target = el.clone();
    set_timeout(
      move || {
        let _ = target.remove_attribute("data-flash");
      },
      std::time::Duration::from_millis(900),
    );
  }
}

/// 点目录跳到某个计算器：还有没挂上的就先全部挂上，下一帧按真实高度再滚
/// （否则落点按占位高度算，挂完之后目标已经被挤到别处）。
fn jump_to(mount: ToolMount, id: &'static str) {
  if mount.all_mounted() {
    scroll_to(id);
    return;
  }
  mount.mount_all();
  request_animation_frame(move || scroll_to(id));
}

#[component]
pub fn ToolsPage() -> impl IntoView {
  set_title("shell.calculators");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  // 计算器主体分批挂载（见 `tool_mount`）：首屏先出，其余每帧放行一批。
  let mount = ToolMount::provide(TOOL_NAV);
  mount.start();
  // 移动端工具导航抽屉的开关：选中工具后要主动收起。
  let nav_open = RwSignal::new(false);
  // 路由切换后不会自动跳到锚点（如外链 `/tools#parabolic-dish`），挂载后手动滚动
  let hash = leptos_router::hooks::use_location().hash;
  let navigate = leptos_router::hooks::use_navigate();
  Effect::new(move |_| {
    if let Some(id) = hash.get().strip_prefix('#').filter(|id| !id.is_empty()) {
      // 备份已独立成 `/backup`：旧书签与外链 `/tools#backup` 在这里转过去。
      // `replace` 不留历史记录，否则回退键会又被弹回 `/backup`。
      if id == "backup" {
        navigate(
          "/backup",
          NavigateOptions {
            replace: true,
            ..Default::default()
          },
        );
        return;
      }
      // 落点按真实高度算：先把还没挂上的计算器全部挂上（主体在这一帧里写进 DOM），下一帧再滚。
      mount.mount_all();
      let id = id.to_owned();
      request_animation_frame(move || scroll_to(&id));
    }
  });
  // 工具导航列表（桌面侧栏与移动端抽屉共用）。
  let tool_nav_items = move || {
    let tier_groups = ToolTier::GROUPS
      .into_iter()
      .map(|tier| {
        let items = TOOL_NAV
          .iter()
          .filter(|(id, _)| tier_of(id) == Some(tier))
          .map(|&(id, key)| {
            view! {
              <li>
                <button
                  type="button"
                  class="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  on:click=move |_| {
                    jump_to(mount, id);
                    nav_open.set(false);
                  }
                >
                  <span class="min-w-0 truncate">{move || crate::data::core_text_tracked(key)}</span>
                  <span class="ml-auto shrink-0 border px-1 text-xs tabular-nums">{tier.code()}</span>
                </button>
              </li>
            }
          })
          .collect_view();
        view! {
          <li>
            // 分组标题是 12px 小字：`foreground/60` 在浅色主题下只有 4.4:1，够不到 AA（axe 会红）。
            <div class="px-2.5 pt-2 pb-1 text-xs text-foreground/70">{move || t(tier.label_key())}</div>
            <ul>{items}</ul>
          </li>
        }
      })
      .collect_view();
    // 链接文案用注册表里的页面标题（走词典拉取），不直接显示原始路径：
    // `/nec`、`/waveform-lab` 这类路径读屏念出来不是名字，en/es 也翻不了。
    let workbenches = TOOL_WORKBENCHES
      .iter()
      .filter_map(|path| {
        ham_web_core::registry::MODULES
          .iter()
          .find(|m| m.path == *path)
          .map(|m| (*path, m.title))
      })
      .map(|(path, title)| {
        view! {
          <li>
            <a
              href=path
              class="block px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {move || crate::data::core_text_tracked(title)}
            </a>
          </li>
        }
      })
      .collect_view();
    view! {
      {tier_groups}
      <li>
        <div class="px-2.5 pt-2 pb-1 text-xs text-foreground/70">
          {move || t(ToolTier::C2.label_key())}
        </div>
        <ul>{workbenches}</ul>
      </li>
    }
  };
  // 计算器块：外壳与内容不变，只把外层容器抽出来，供两套视图共用。
  let sections = move || {
    // Smith 圆图这一节是手写外壳（多一行去 `/smith` 的链接），主体同样分批挂载。
    let smith_ready = mount.ready("smith");
    view! {
      <div class="space-y-6">
            <ToolSection id="freq-wavelength" title="tools.frequency-wavelength" description="tools.300-f-mhz-approximate"><FreqWavelength /></ToolSection>

            <ToolSection id="dbm-power" title="tools.dbm-power" description="tools.0-dbm-1-mw"><DbmConverter /></ToolSection>

            <ToolSection id="decibel-gain" title="tools.decibel-gain" description="tools.power-ratio-db-10"><DecibelGain /></ToolSection>

            <ToolSection id="dbc" title="tools.carrier-relative-dbc" description="tools.dbc-description"><CarrierDbc /></ToolSection>

            <ToolSection id="ohms-law" title="tools.ohm-s-law-power" description="tools.u-i-r-p"><OhmsLaw /></ToolSection>

            <ToolSection id="cw-bandwidth" title="tools.cw-required-bandwidth" description="tools.bn-b-k-b"><CwBandwidth /></ToolSection>

            <ToolSection id="lc-resonance" title="tools.lc-resonant-frequency" description="tools.f-1-2-lc"><LcResonance /></ToolSection>

            <ToolSection id="reactance" title="tools.capacitive-inductive-reactance" description="tools.xc-1-2-fc"><Reactance /></ToolSection>

            <ToolSection id="antenna-length" title="tools.antenna-length" description="tools.half-wave-dipole-l"><AntennaLength /></ToolSection>

            <ToolSection id="antenna-matcher" title="tools.antenna-matching-network" description="tools.an-l-network-matches"><AntennaMatcher /></ToolSection>

            <section
              id="smith"
              class=crate::kit::card_class_with("scroll-mt-24")
              aria-busy=move || (!smith_ready.get()).then_some("true")
            >
              <h2 class=crate::kit::card_title_class()>{move || t("tools.smith-chart")}</h2>
              <p class="px-4 pt-3 text-xs text-muted-foreground">{move || t("tools.enter-a-complex-impedance")}</p>
              <div class="p-4"><ToolBody ready=smith_ready><SmithChart /></ToolBody></div>
              <p class="px-4 pb-4 text-xs text-muted-foreground">
                {move || t("tools.for-drag-to-position")}
                <a href="/smith" class="ml-1 text-primary">
                  {move || t("tools.smith-chart-and-matching")}
                </a>
              </p>
            </section>

            <ToolSection id="swr" title="tools.swr-reflection-coefficient" description="tools.swr-1-1-return"><SwrConverter /></ToolSection>

            <ToolSection id="cascade-gain" title="tools.cascaded-gain" description="tools.stage-gains-in-db"><CascadeGain /></ToolSection>

            <ToolSection id="resistor" title="tools.resistors-in-series-parallel" description="tools.series-r-r-parallel"><ResistorParallel /></ToolSection>

            <ToolSection id="freq-units" title="tools.frequency-unit-conversion" description="tools.1-mhz-1000-khz"><FrequencyUnits /></ToolSection>

            <ToolSection id="battery" title="tools.battery-runtime-estimate" description="tools.runtime-hours-capacity-mah"><BatteryRuntime /></ToolSection>

            <ToolSection id="off-grid" title="tools.offgrid" description="tools.offgrid-description"><OffGrid /></ToolSection>

            <ToolSection id="dbm-dbuv" title="tools.dbm-db-v" description="tools.at-50-db-v"><DbmDbuv /></ToolSection>

            <ToolSection id="feedline-loss" title="tools.feedline-loss" description="tools.total-loss-loss-per"><FeedlineLoss /></ToolSection>

            <ToolSection id="filter-design" title="tools.filter-design" description="tools.l-c-component-values"><FilterDesign /></ToolSection>

            <ToolSection id="callsign-lookup" title="tools.callsign-lookup" description="tools.identifies-the-dxcc-entity"><CallsignLookup /></ToolSection>

            <ToolSection id="distance-bearing" title="tools.distance-bearing" description="tools.enter-two-maidenhead-grids"><DistanceBearing /></ToolSection>

            <ToolSection id="propagation-muf" title="tools.propagation-muf" description="tools.estimates-fof2-single-hop"><PropagationEstimator /></ToolSection>

            <ToolSection id="doppler" title="tools.satellite-doppler" description="tools.estimates-the-doppler-shift"><DopplerCalculator /></ToolSection>

            <ToolSection id="fspl" title="tools.free-space-path-loss" description="tools.computes-the-free-space"><FsplCalculator /></ToolSection>

            <ToolSection id="fresnel-zone" title="tools.fresnel-zone-and-line-of-sight" description="tools.fresnel-zone-description"><FresnelZone /></ToolSection>

            <ToolSection id="path-profile" title="tools.path-profile" description="tools.path-profile-description"><PathProfile /></ToolSection>

            <ToolSection id="intermod" title="tools.intermod-harmonics-image" description="tools.intermod-description"><IntermodCalculator /></ToolSection>

            <ToolSection id="parabolic-dish" title="tools.parabolic-dish" description="tools.parabolic-dish-description"><ParabolicDish /></ToolSection>

            <ToolSection id="waveguide" title="tools.waveguide" description="tools.waveguide-description"><WaveguideCalculator /></ToolSection>

            <ToolSection id="rain-fade" title="tools.rain-fade" description="tools.rain-fade-description"><RainFade /></ToolSection>

            <ToolSection id="duty-power" title="tools.duty-power" description="tools.duty-power-description"><DutyPower /></ToolSection>

            <ToolSection id="ip3-cascade" title="tools.ip3-cascade" description="tools.ip3-cascade-description"><Ip3Cascade /></ToolSection>

            <ToolSection id="eirp" title="tools.eirp-effective-radiated-power" description="tools.transmit-power-antenna-gain"><EirpCalculator /></ToolSection>

            <ToolSection id="link-budget" title="tools.link-budget" description="tools.eirp-path-loss-receive"><LinkBudgetCalculator /></ToolSection>

            <ToolSection id="station-link" title="tools.station-link" description="tools.station-link-description"><StationLink /></ToolSection>

            <ToolSection id="external-noise" title="tools.external-noise" description="tools.external-noise-description"><ExternalNoise /></ToolSection>

            <ToolSection id="ground-wave" title="tools.ground-wave" description="tools.ground-wave-description"><GroundWave /></ToolSection>

            <ToolSection id="lora" title="tools.lora" description="tools.lora-description"><LoraCalculator /></ToolSection>

            <ToolSection id="radiogram" title="tools.radiogram" description="tools.radiogram-description"><RadiogramGenerator /></ToolSection>

            <ToolSection id="receiver-sensitivity" title="tools.receiver-sensitivity" description="tools.estimates-sensitivity-from-the"><ReceiverSensitivity /></ToolSection>

            <ToolSection id="noise-cascade" title="tools.noise-figure-cascade" description="tools.friis-formula-computes-the"><NoiseCascade /></ToolSection>

            <ToolSection id="gain-conversion" title="tools.antenna-gain-conversion" description="tools.quick-dbi-dbd-conversion"><GainConversion /></ToolSection>

            <ToolSection id="resistor-code" title="tools.resistor-colour-code" description="tools.4-band-resistor-first"><ResistorColorCode /></ToolSection>

            <ToolSection id="smd-resistor" title="tools.smd-resistor-code" description="tools.smd-resistor-code-description"><SmdResistorCode /></ToolSection>

            <ToolSection id="capacitor-code" title="tools.capacitor-code" description="tools.capacitor-code-description"><CapacitorCode /></ToolSection>

            <ToolSection id="contest-scorer" title="tools.contest-scoring" description="tools.quick-score-estimates-for"><ContestScorer /></ToolSection>

            <ToolSection id="coil-yagi" title="tools.coil-yagi-calculator" description="tools.air-core-coil-inductance"><CoilYagiCalculator /></ToolSection>

            <ToolSection id="attenuator" title="tools.attenuator" description="tools.attenuator-description"><AttenuatorCalculator /></ToolSection>

            <ToolSection id="transformer" title="tools.transformer-impedance" description="tools.compute-transformer-turns-ratio"><TransformerCalculator /></ToolSection>

            <ToolSection id="utc-clock" title="tools.utc-time-heading" description="tools.live-utc-zulu-clock"><UtcClock /></ToolSection>

            <ToolSection id="tx-line" title="tools.transmission-line-impedance" description="tools.characteristic-impedance-of-coax"><TxLine /></ToolSection>

            <ToolSection id="stub-match" title="tools.stub-match" description="tools.stub-match-description"><StubMatch /></ToolSection>

            <ToolSection id="atu-synth" title="tools.atu-synth" description="tools.atu-synth-description"><AtuSynth /></ToolSection>

            <ToolSection id="toroid-winding" title="tools.toroid-winding" description="tools.toroid-winding-description"><ToroidWinding /></ToolSection>

            <ToolSection id="common-mode-choke" title="tools.common-mode-choke" description="tools.common-mode-choke-description"><CommonModeChoke /></ToolSection>

            <ToolSection id="magnetic-loop" title="tools.magloop" description="tools.magloop-description"><MagneticLoopTool /></ToolSection>

            <ToolSection id="loading-coil" title="tools.loading-coil" description="tools.loading-coil-description"><LoadingCoilTool /></ToolSection>

            <ToolSection id="trap" title="tools.trap" description="tools.trap-description"><TrapTool /></ToolSection>

            <ToolSection id="wire-gauge" title="tools.wire-gauge-and-voltage" description="tools.estimate-dc-supply-wire"><WireGauge /></ToolSection>

            <ToolSection id="oscillator" title="tools.crystal-oscillator" description="tools.crystal-frequency-pulling-load"><Oscillator /></ToolSection>

            <ToolSection id="rf-exposure" title="tools.rf-exposure-evaluation" description="tools.estimate-power-density-and"><RfExposure /></ToolSection>

            <ToolSection id="tone-squelch" title="tools.tone-squelch-and-repeater" description="tools.repeater-offset-calculation-plus"><ToneSquelch /></ToolSection>

            <ToolSection id="aprs-codec" title="tools.aprs-codec" description="tools.encode-and-decode-uncompressed"><AprsCodec /></ToolSection>

            <ToolSection id="soft-tnc" title="tools.soft-tnc" description="tools.soft-tnc-description"><SoftTnc /></ToolSection>

            <ToolSection id="mode-encoder" title="tools.digital-mode-encoding" description="tools.text-to-morse-cw"><ModeEncoder /></ToolSection>
      </div>
    }
  };
  // 现代风：文章页头 + 窄屏吸顶目录条 + 桌面固定索引 + 计算器面板。
  if crate::kit::is_modern_at_mount() {
    // 目录落点：滚到哪个计算器，目录里就亮哪一条。46 个块全是长面板，
    // 没有落点提示时用户永远不知道自己读到第几个。
    let spy =
      crate::kit_modern::motion::use_scroll_spy(TOOL_NAV.iter().map(|&(id, _)| id).collect());
    // 索引卡自己是滚动容器（60 条比一屏高）：高亮换到屏外那一条时，卡片要跟着滚过去。
    let index_ref = NodeRef::<leptos::html::Nav>::new();
    Effect::new(move |_| {
      let _ = spy.get();
      let Some(nav) = index_ref.get() else { return };
      // 等本轮 `data-spy` 属性写完再量位置。
      request_animation_frame(move || crate::kit_modern::motion::reveal_spy_in(&nav));
    });
    let modern_nav = move || {
      TOOL_NAV
        .iter()
        .map(|&(id, key)| {
          view! {
            <li>
              <button
                type="button"
                class="md-tool-link"
                data-spy=move || (spy.get() == Some(id)).to_string()
                on:click=move |_| jump_to(mount, id)
              >
                {move || crate::data::core_text_tracked(key)}
              </button>
            </li>
          }
        })
        .collect_view()
    };

    // 窄屏的同一份目录：抽屉里的行式列表（与题库分类、术语分类同一个抽屉）。
    // 选中项跟着滚动高亮走 —— 46 个块滚到第 30 个时，抽屉打开就该看见第 30 条。
    let modern_drawer_nav = move || {
      TOOL_NAV
        .iter()
        .map(|&(id, key)| {
          view! {
            <li>
              <button
                type="button"
                class="md-drawer-item"
                aria-pressed=move || (spy.get() == Some(id)).to_string()
                on:click=move |_| {
                  jump_to(mount, id);
                  nav_open.set(false);
                }
              >
                {move || crate::data::core_text_tracked(key)}
              </button>
            </li>
          }
        })
        .collect_view()
    };

    return view! {
      <div class="md-root">
        <div class="md-page">
          <crate::kit_modern::ModernPageHead
            title=Signal::derive(move || t("shell.calculators"))
            subtitle=Signal::derive(move || t("tools.frequency-wavelength-power-gain"))
          />

          // 窄屏：目录收进右下角悬浮按钮的抽屉（>=768 按钮隐藏，由左侧索引卡接管）。
          <crate::kit_modern::ModernMenuDrawer
            open=nav_open
            title=Signal::derive(move || t("tools.tool-catalogue"))
            button_label=Signal::derive(move || t("tools.tool-catalogue"))
          >
            <ul class="md-drawer-list">{modern_drawer_nav()}</ul>
          </crate::kit_modern::ModernMenuDrawer>

          <div class="md-tools-grid">
            <aside class="md-tools-aside">
              <nav node_ref=index_ref class="md-panel md-tools-index" aria-label=move || t("tools.tool-catalogue")>
                <p class="md-group-title">{move || t("tools.tool-navigation")}</p>
                <ul class="md-tool-list">{modern_nav()}</ul>
              </nav>
            </aside>
            <div class="min-w-0">{sections()}</div>
          </div>
        </div>
      </div>
    }
    .into_any();
  }

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.calculators")
        subtitle=move || t("tools.frequency-wavelength-power-gain")
      />

      <PageContainer class="space-y-0">
        <MobileNavDrawer
          open=nav_open
          title=Signal::derive(move || t("tools.tool-catalogue"))
          button_label=Signal::derive(move || t("tools.tool-catalogue"))
          icon=IconKind::SlidersHorizontal
          class="lg:hidden"
        >
          <ul class="space-y-0.5">{tool_nav_items()}</ul>
        </MobileNavDrawer>

        <div class="grid gap-6 lg:grid-cols-[14rem_1fr]">
          <aside class="hidden lg:block">
            <StickyPanel class=crate::kit::card_class_with("p-3")>
              <nav aria-label=move || t("tools.tool-catalogue")>
                <div class="mb-2 px-2 text-xs text-muted-foreground">{move || t("tools.tool-navigation")}</div>
                <ul class="max-h-[calc(100svh-var(--sticky-top)-70px)] space-y-0.5 overflow-y-auto overscroll-contain pr-1">
                  {tool_nav_items()}
                </ul>
              </nav>
            </StickyPanel>
          </aside>

          {sections()}
        </div>
      </PageContainer>
    </div>
  }
  .into_any()
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::{TOOL_NAV, TOOL_TIERS, TOOL_WORKBENCHES, ToolTier, tier_of};

  #[test]
  fn every_tool_has_exactly_one_tier() {
    let ids: HashSet<&str> = TOOL_NAV.iter().map(|(id, _)| *id).collect();
    assert_eq!(ids.len(), TOOL_NAV.len(), "TOOL_NAV 有重复 id");
    let mut tiered = HashSet::new();
    for (id, tier) in TOOL_TIERS {
      assert!(ids.contains(id), "档位表里有未知工具：{id}");
      assert!(tiered.insert(*id), "工具 {id} 被分了多档");
      assert_ne!(*tier, ToolTier::C2, "/tools 小节不可能是 C2：{id}");
    }
    assert_eq!(tiered.len(), ids.len(), "有工具没有分档");
    for (id, _) in TOOL_NAV {
      assert!(tier_of(id).is_some(), "tier_of 漏了 {id}");
    }
    let count = |t: ToolTier| TOOL_TIERS.iter().filter(|(_, x)| *x == t).count();
    assert_eq!(
      (count(ToolTier::A), count(ToolTier::B), count(ToolTier::C1)),
      (34, 30, 2)
    );
  }

  #[test]
  fn workbench_paths_are_registered_routes() {
    for path in TOOL_WORKBENCHES {
      assert!(
        ham_web_core::registry::MODULES
          .iter()
          .any(|m| m.path == *path),
        "C2 工作台路径未在注册表登记：{path}"
      );
    }
  }
}
