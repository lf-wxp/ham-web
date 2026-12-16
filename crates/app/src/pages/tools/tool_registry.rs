//! `/tools` 的计算器登记表：id → 标题词条 / 说明词条 / 主体视图。
//!
//! 原先是 `ToolSwitch` 里一个 65 臂的 `match`：漏加分支时编译器不会报错，页面只会静默出现一个空小节。
//! 改成一张表之后，「每个 `TOOL_NAV` 的 id 都有登记」可以由单测守住（见本文件的 `tests`）；
//! 新增计算器要同时改 `TOOL_NAV` / `TOOL_TIERS` / `TOOL_GROUPS` 与这里。
//!
//! Smith 圆图（[`SMITH_ID`]）多一行去 `/smith` 的链接，外壳是手写的，不在这张表里，由 `ToolSwitch` 单独处理。
//! 主体用 `fn() -> AnyView`（不带捕获的闭包）：表是 `const`，视图在小节挂载时才构造。

use leptos::prelude::*;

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
use super::soft_tnc::SoftTnc;
use super::station_link::StationLink;
use super::stub_match::StubMatch;
use super::swr_converter::SwrConverter;
use super::tone_squelch::ToneSquelch;
use super::toroid_winding::ToroidWinding;
use super::transformer_calculator::TransformerCalculator;
use super::trap::TrapTool;
use super::tx_line::TxLine;
use super::utc_clock::UtcClock;
use super::waveguide_calculator::WaveguideCalculator;
use super::wire_gauge::WireGauge;

/// Smith 圆图：手写外壳，不在 [`TOOLS`] 里。
pub(super) const SMITH_ID: &str = "smith";

/// 一个计算器的登记项。
pub(super) struct ToolEntry {
  pub id: &'static str,
  /// 小节标题词条 key（不一定等于 `TOOL_NAV` 里的目录标题）。
  pub title: &'static str,
  /// 小节说明词条 key。
  pub description: &'static str,
  /// 计算器主体。
  pub view: fn() -> AnyView,
}

/// 按 id 取登记项。
pub(super) fn entry_of(id: &str) -> Option<&'static ToolEntry> {
  TOOLS.iter().find(|entry| entry.id == id)
}

/// 工位标题词条 key（Smith 手写外壳也在这里统一；未知 id 原样返回，便于暴露漏登记）。
pub(super) fn title_key_of(id: &'static str) -> &'static str {
  if id == SMITH_ID {
    "tools.smith-chart"
  } else {
    entry_of(id).map_or(id, |entry| entry.title)
  }
}

/// 工位说明词条 key。
pub(super) fn description_key_of(id: &str) -> &'static str {
  if id == SMITH_ID {
    "tools.enter-a-complex-impedance"
  } else {
    entry_of(id).map_or("", |entry| entry.description)
  }
}

macro_rules! tool {
  ($id:literal, $title:literal, $desc:literal, $comp:ident) => {
    ToolEntry {
      id: $id,
      title: $title,
      description: $desc,
      view: || view! { <$comp /> }.into_any(),
    }
  };
}

pub(super) const TOOLS: &[ToolEntry] = &[
  tool!(
    "freq-wavelength",
    "tools.frequency-wavelength",
    "tools.300-f-mhz-approximate",
    FreqWavelength
  ),
  tool!(
    "dbm-power",
    "tools.dbm-power",
    "tools.0-dbm-1-mw",
    DbmConverter
  ),
  tool!(
    "decibel-gain",
    "tools.decibel-gain",
    "tools.power-ratio-db-10",
    DecibelGain
  ),
  tool!(
    "dbc",
    "tools.carrier-relative-dbc",
    "tools.dbc-description",
    CarrierDbc
  ),
  tool!(
    "ohms-law",
    "tools.ohm-s-law-power",
    "tools.u-i-r-p",
    OhmsLaw
  ),
  tool!(
    "cw-bandwidth",
    "tools.cw-required-bandwidth",
    "tools.bn-b-k-b",
    CwBandwidth
  ),
  tool!(
    "lc-resonance",
    "tools.lc-resonant-frequency",
    "tools.f-1-2-lc",
    LcResonance
  ),
  tool!(
    "reactance",
    "tools.capacitive-inductive-reactance",
    "tools.xc-1-2-fc",
    Reactance
  ),
  tool!(
    "antenna-length",
    "tools.antenna-length",
    "tools.half-wave-dipole-l",
    AntennaLength
  ),
  tool!(
    "antenna-matcher",
    "tools.antenna-matching-network",
    "tools.an-l-network-matches",
    AntennaMatcher
  ),
  tool!(
    "swr",
    "tools.swr-reflection-coefficient",
    "tools.swr-1-1-return",
    SwrConverter
  ),
  tool!(
    "cascade-gain",
    "tools.cascaded-gain",
    "tools.stage-gains-in-db",
    CascadeGain
  ),
  tool!(
    "resistor",
    "tools.resistors-in-series-parallel",
    "tools.series-r-r-parallel",
    ResistorParallel
  ),
  tool!(
    "freq-units",
    "tools.frequency-unit-conversion",
    "tools.1-mhz-1000-khz",
    FrequencyUnits
  ),
  tool!(
    "battery",
    "tools.battery-runtime-estimate",
    "tools.runtime-hours-capacity-mah",
    BatteryRuntime
  ),
  tool!(
    "off-grid",
    "tools.offgrid",
    "tools.offgrid-description",
    OffGrid
  ),
  tool!("dbm-dbuv", "tools.dbm-db-v", "tools.at-50-db-v", DbmDbuv),
  tool!(
    "feedline-loss",
    "tools.feedline-loss",
    "tools.total-loss-loss-per",
    FeedlineLoss
  ),
  tool!(
    "filter-design",
    "tools.filter-design",
    "tools.l-c-component-values",
    FilterDesign
  ),
  tool!(
    "callsign-lookup",
    "tools.callsign-lookup",
    "tools.identifies-the-dxcc-entity",
    CallsignLookup
  ),
  tool!(
    "distance-bearing",
    "tools.distance-bearing",
    "tools.enter-two-maidenhead-grids",
    DistanceBearing
  ),
  tool!(
    "propagation-muf",
    "tools.propagation-muf",
    "tools.estimates-fof2-single-hop",
    PropagationEstimator
  ),
  tool!(
    "doppler",
    "tools.satellite-doppler",
    "tools.estimates-the-doppler-shift",
    DopplerCalculator
  ),
  tool!(
    "fspl",
    "tools.free-space-path-loss",
    "tools.computes-the-free-space",
    FsplCalculator
  ),
  tool!(
    "fresnel-zone",
    "tools.fresnel-zone-and-line-of-sight",
    "tools.fresnel-zone-description",
    FresnelZone
  ),
  tool!(
    "path-profile",
    "tools.path-profile",
    "tools.path-profile-description",
    PathProfile
  ),
  tool!(
    "intermod",
    "tools.intermod-harmonics-image",
    "tools.intermod-description",
    IntermodCalculator
  ),
  tool!(
    "parabolic-dish",
    "tools.parabolic-dish",
    "tools.parabolic-dish-description",
    ParabolicDish
  ),
  tool!(
    "waveguide",
    "tools.waveguide",
    "tools.waveguide-description",
    WaveguideCalculator
  ),
  tool!(
    "rain-fade",
    "tools.rain-fade",
    "tools.rain-fade-description",
    RainFade
  ),
  tool!(
    "duty-power",
    "tools.duty-power",
    "tools.duty-power-description",
    DutyPower
  ),
  tool!(
    "ip3-cascade",
    "tools.ip3-cascade",
    "tools.ip3-cascade-description",
    Ip3Cascade
  ),
  tool!(
    "eirp",
    "tools.eirp-effective-radiated-power",
    "tools.transmit-power-antenna-gain",
    EirpCalculator
  ),
  tool!(
    "link-budget",
    "tools.link-budget",
    "tools.eirp-path-loss-receive",
    LinkBudgetCalculator
  ),
  tool!(
    "station-link",
    "tools.station-link",
    "tools.station-link-description",
    StationLink
  ),
  tool!(
    "external-noise",
    "tools.external-noise",
    "tools.external-noise-description",
    ExternalNoise
  ),
  tool!(
    "ground-wave",
    "tools.ground-wave",
    "tools.ground-wave-description",
    GroundWave
  ),
  tool!(
    "lora",
    "tools.lora",
    "tools.lora-description",
    LoraCalculator
  ),
  tool!(
    "radiogram",
    "tools.radiogram",
    "tools.radiogram-description",
    RadiogramGenerator
  ),
  tool!(
    "receiver-sensitivity",
    "tools.receiver-sensitivity",
    "tools.estimates-sensitivity-from-the",
    ReceiverSensitivity
  ),
  tool!(
    "noise-cascade",
    "tools.noise-figure-cascade",
    "tools.friis-formula-computes-the",
    NoiseCascade
  ),
  tool!(
    "gain-conversion",
    "tools.antenna-gain-conversion",
    "tools.quick-dbi-dbd-conversion",
    GainConversion
  ),
  tool!(
    "resistor-code",
    "tools.resistor-colour-code",
    "tools.4-band-resistor-first",
    ResistorColorCode
  ),
  tool!(
    "smd-resistor",
    "tools.smd-resistor-code",
    "tools.smd-resistor-code-description",
    SmdResistorCode
  ),
  tool!(
    "capacitor-code",
    "tools.capacitor-code",
    "tools.capacitor-code-description",
    CapacitorCode
  ),
  tool!(
    "contest-scorer",
    "tools.contest-scoring",
    "tools.quick-score-estimates-for",
    ContestScorer
  ),
  tool!(
    "coil-yagi",
    "tools.coil-yagi-calculator",
    "tools.air-core-coil-inductance",
    CoilYagiCalculator
  ),
  tool!(
    "attenuator",
    "tools.attenuator",
    "tools.attenuator-description",
    AttenuatorCalculator
  ),
  tool!(
    "transformer",
    "tools.transformer-impedance",
    "tools.compute-transformer-turns-ratio",
    TransformerCalculator
  ),
  tool!(
    "utc-clock",
    "tools.utc-time-heading",
    "tools.live-utc-zulu-clock",
    UtcClock
  ),
  tool!(
    "tx-line",
    "tools.transmission-line-impedance",
    "tools.characteristic-impedance-of-coax",
    TxLine
  ),
  tool!(
    "stub-match",
    "tools.stub-match",
    "tools.stub-match-description",
    StubMatch
  ),
  tool!(
    "atu-synth",
    "tools.atu-synth",
    "tools.atu-synth-description",
    AtuSynth
  ),
  tool!(
    "toroid-winding",
    "tools.toroid-winding",
    "tools.toroid-winding-description",
    ToroidWinding
  ),
  tool!(
    "common-mode-choke",
    "tools.common-mode-choke",
    "tools.common-mode-choke-description",
    CommonModeChoke
  ),
  tool!(
    "magnetic-loop",
    "tools.magloop",
    "tools.magloop-description",
    MagneticLoopTool
  ),
  tool!(
    "loading-coil",
    "tools.loading-coil",
    "tools.loading-coil-description",
    LoadingCoilTool
  ),
  tool!("trap", "tools.trap", "tools.trap-description", TrapTool),
  tool!(
    "wire-gauge",
    "tools.wire-gauge-and-voltage",
    "tools.estimate-dc-supply-wire",
    WireGauge
  ),
  tool!(
    "oscillator",
    "tools.crystal-oscillator",
    "tools.crystal-frequency-pulling-load",
    Oscillator
  ),
  tool!(
    "rf-exposure",
    "tools.rf-exposure-evaluation",
    "tools.estimate-power-density-and",
    RfExposure
  ),
  tool!(
    "tone-squelch",
    "tools.tone-squelch-and-repeater",
    "tools.repeater-offset-calculation-plus",
    ToneSquelch
  ),
  tool!(
    "aprs-codec",
    "tools.aprs-codec",
    "tools.encode-and-decode-uncompressed",
    AprsCodec
  ),
  tool!(
    "soft-tnc",
    "tools.soft-tnc",
    "tools.soft-tnc-description",
    SoftTnc
  ),
  tool!(
    "mode-encoder",
    "tools.digital-mode-encoding",
    "tools.text-to-morse-cw",
    ModeEncoder
  ),
];

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::super::tools_page::TOOL_NAV;
  use super::{SMITH_ID, TOOLS};

  #[test]
  fn every_nav_tool_is_registered_exactly_once() {
    let mut seen = HashSet::new();
    for entry in TOOLS {
      assert!(seen.insert(entry.id), "计算器 {} 登记了两次", entry.id);
      assert_ne!(entry.id, SMITH_ID, "Smith 圆图是手写外壳，不该进登记表");
    }
    seen.insert(SMITH_ID);
    let nav: HashSet<&str> = TOOL_NAV.iter().map(|(id, _)| *id).collect();
    assert_eq!(seen, nav, "登记表（加 Smith）必须与 TOOL_NAV 一一对应");
  }
}
