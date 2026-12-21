//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 两频段索引；右侧过境窗与示意注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，过境窗进右栏，
//! 范围说明与两频段索引作子节点；视觉取值由 `60-weather-sat.css` 收紧到设计板，共享网格
//! 页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::band_index::BandIndex;
use super::monitor::PassMonitor;
use super::scope_line::ScopeLine;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn WeatherHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <PassMonitor />
      <p class="md-ws-monitor-note">{move || t("knowledge.ws-monitor-note")}</p>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ws-count md-mono",
        side: "md-ws-head-side",
      }
      kicker=TextValue::i18n("knowledge.ws-kicker")
      title=Signal::derive(move || t("shell.weather-satellites"))
      subtitle=Signal::derive(move || t("radio.noaa-apt-meteor-lrpt"))
      suffix=InstrumentSuffix {
        class: "md-ws-title-en md-mono",
        text: Signal::derive(move || t("knowledge.ws-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <ScopeLine />
      <BandIndex />
    </ModernInstrumentHead>
  }
}
