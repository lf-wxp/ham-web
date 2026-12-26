//! 训练台：左侧四路信道列 + 右侧单舞台；训练器首次选中才挂载，之后 `hidden` 切换，
//! 各自保留输入 / 选项 / 统计。桌面左列带读数与灯，<720px 收成 4 格横条。

use ham_web_core::koch::max_level;
use leptos::prelude::*;

use super::super::CARD_WPM;
use super::super::percent;
use super::BENCH_ID;
use super::callsign::MorseCallsign;
use super::decode::MorseDecode;
use super::koch::MorseKoch;
use super::send::MorseSend;
use super::store::{Store, use_store};
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::media::use_media_query;
use crate::morse_settings::use_morse_settings;
use crate::ui::{Tabs, TabsList, TabsPanel, TabsTrigger, TextValue};

struct ChannelDef {
  value: &'static str,
  no: &'static str,
  full_key: &'static str,
  short_key: &'static str,
}

const CHANNELS: [ChannelDef; super::CHANNEL_COUNT] = [
  ChannelDef {
    value: "koch",
    no: "01",
    full_key: "morse.channel-koch-full",
    short_key: "morse.channel-koch-short",
  },
  ChannelDef {
    value: "callsign",
    no: "02",
    full_key: "shell.callsign-copy",
    short_key: "log.callsign",
  },
  ChannelDef {
    value: "decode",
    no: "03",
    full_key: "morse.decoding-practice",
    short_key: "morse.channel-decode-short",
  },
  ChannelDef {
    value: "send",
    no: "04",
    full_key: "morse.sending-practice",
    short_key: "morse.channel-send-short",
  },
];

fn channel_meta(store: Store, index: usize) -> String {
  match index {
    0 => {
      let p = store.koch.get();
      let rate = (p.level_rate().unwrap_or(0.0) * 100.0).round() as u32;
      tf(
        "morse.channel-koch-meta",
        &[
          &p.level.to_string(),
          &max_level().to_string(),
          &rate.to_string(),
        ],
      )
    }
    1 => {
      let s = store.runner.get();
      tf(
        "morse.channel-runner-meta",
        &[&s.best_score.to_string(), &s.top_wpm.to_string()],
      )
    }
    2 => {
      let s = store.decode.get();
      let total = s.correct + s.wrong;
      tf(
        "morse.channel-decode-meta",
        &[&percent(s.correct, total).to_string(), &total.to_string()],
      )
    }
    _ => {
      let s = store.send.get();
      let total = s.correct + s.wrong;
      tf(
        "morse.channel-send-meta",
        &[
          &percent(s.correct, total).to_string(),
          &store.send_streak.get().to_string(),
        ],
      )
    }
  }
}

#[component]
pub(super) fn MorseTrainerBench() -> impl IntoView {
  let active = RwSignal::new(CHANNELS[0].value.to_owned());
  let settings = use_morse_settings();
  let store = use_store();
  let narrow = use_media_query("(width < 720px)");

  let tone_readout = move || {
    let hz = settings.settings.get().tone_hz;
    format!("{hz} Hz · {} WPM", CARD_WPM.round() as i32)
  };

  view! {
    <ModernPanel
      id=BENCH_ID
      tabindex="-1"
      class="md-morse-bench"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.trainer-panel")
      meta=TextValue::i18n("morse.trainer-meta")
    >
      <Tabs
        class="md-morse-bench-body"
        value=active
        on_change=Callback::new(move |value| active.set(value))
      >
        <div class="md-morse-channels">
          <TabsList
            aria_label=TextValue::i18n("morse.channel-tablist-aria")
            attr:aria-orientation=move || if narrow.get() { "horizontal" } else { "vertical" }
          >
            {CHANNELS
              .into_iter()
              .enumerate()
              .map(move |(index, ch)| {
                view! {
                  <TabsTrigger value=ch.value class="md-morse-channel">
                    <span class="md-morse-channel-no md-mono" aria-hidden="true">{ch.no}</span>
                    <span class="md-morse-channel-main">
                      <b>
                        <span class="md-morse-channel-full">{move || t(ch.full_key)}</span>
                        <span class="md-morse-channel-short">{move || t(ch.short_key)}</span>
                      </b>
                      <span>{move || channel_meta(store, index)}</span>
                    </span>
                    <i class="md-morse-channel-lamp" aria-hidden="true"></i>
                  </TabsTrigger>
                }
              })
              .collect_view()}
          </TabsList>
          <div class="md-morse-channel-foot">
            <span class="md-label">{move || t("tools.deck-bench-title")}</span>
            <span class="md-mono">{move || tone_readout()}</span>
            <span class="md-morse-note">{move || t("morse.channel-foot-note")}</span>
          </div>
        </div>

        <div class="md-morse-stages">
          <TabsPanel value="koch" class="md-morse-stage">
            <MorseKoch />
          </TabsPanel>
          <TabsPanel value="callsign" class="md-morse-stage">
            <MorseCallsign />
          </TabsPanel>
          <TabsPanel value="decode" class="md-morse-stage">
            <MorseDecode active=Signal::derive(move || active.with(|v| v == "decode")) />
          </TabsPanel>
          <TabsPanel value="send" class="md-morse-stage">
            <MorseSend />
          </TabsPanel>
        </div>
      </Tabs>
    </ModernPanel>
  }
}
