//! 训练台：左侧四路信道列 + 右侧单舞台；训练器首次选中才挂载，之后 `hidden` 切换，
//! 各自保留输入 / 选项 / 统计。桌面左列带读数与灯，≤720px 收成 4 格横条。

use ham_web_core::koch::max_level;
use leptos::prelude::*;

use crate::media::use_media_query;

use super::super::CARD_WPM;
use super::super::percent;
use super::callsign::MorseCallsign;
use super::decode::MorseDecode;
use super::koch::MorseKoch;
use super::send::MorseSend;
use super::store::{Store, use_store};
use super::{BENCH_ID, STAGE_IDS};
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::morse_settings::use_morse_settings;
use crate::ui::TextValue;

struct ChannelDef {
  no: &'static str,
  full_key: &'static str,
  short_key: &'static str,
}

const CHANNELS: [ChannelDef; 4] = [
  ChannelDef {
    no: "01",
    full_key: "morse.channel-koch-full",
    short_key: "morse.channel-koch-short",
  },
  ChannelDef {
    no: "02",
    full_key: "shell.callsign-copy",
    short_key: "log.callsign",
  },
  ChannelDef {
    no: "03",
    full_key: "morse.decoding-practice",
    short_key: "morse.channel-decode-short",
  },
  ChannelDef {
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

/// 方向键 / Home / End 在四格信道间移动（roving tabindex：只当前项在 Tab 序）。
fn move_channel_focus(ev: &web_sys::KeyboardEvent, index: usize) {
  use wasm_bindgen::JsCast;
  let key = ev.key();
  let target = match key.as_str() {
    "ArrowDown" | "ArrowRight" => Some((index + 1) % CHANNELS.len()),
    "ArrowUp" | "ArrowLeft" => Some((index + CHANNELS.len() - 1) % CHANNELS.len()),
    "Home" => Some(0),
    "End" => Some(CHANNELS.len() - 1),
    _ => None,
  };
  let Some(next) = target else {
    return;
  };
  ev.prevent_default();
  let Some(current) = ev
    .current_target()
    .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
  else {
    return;
  };
  let Some(list) = current.closest("[role='tablist']").ok().flatten() else {
    return;
  };
  let Ok(nodes) = list.query_selector_all("[role='tab']") else {
    return;
  };
  if let Some(node) = nodes.item(next as u32)
    && let Some(tab) = node.dyn_ref::<web_sys::HtmlElement>()
  {
    let _ = tab.focus();
    tab.click();
  }
}

#[component]
pub(super) fn MorseTrainerBench() -> impl IntoView {
  let active = RwSignal::new(0usize);
  // 与 TabsPanel 一致：外壳始终是 aria-controls 的目标，已打开的内容不再重建。
  let opened = |index: usize| {
    Memo::new(move |prev: Option<&bool>| prev.copied().unwrap_or(false) || active.get() == index)
  };
  let callsign = opened(1);
  let decode = opened(2);
  let send = opened(3);
  let settings = use_morse_settings();
  let store = use_store();
  // ≤720px 四路信道收成 4 格横条，方向键与 aria-orientation 随之改为横向。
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
      <div class="md-morse-bench-body">
        <div
          class="md-morse-channels"
          role="tablist"
          aria-label=move || t("morse.channel-tablist-aria")
          aria-orientation=move || if narrow.get() { "horizontal" } else { "vertical" }
        >
          {CHANNELS
            .into_iter()
            .enumerate()
            .map(move |(index, ch)| {
              let no = ch.no;
              let full_key = ch.full_key;
              let short_key = ch.short_key;
              let stage_id = STAGE_IDS[index];
              view! {
                <button
                  type="button"
                  role="tab"
                  class="md-morse-channel"
                  aria-controls=stage_id
                  aria-selected=move || (active.get() == index).to_string()
                  tabindex=move || if active.get() == index { "0" } else { "-1" }
                  data-on=move || if active.get() == index { "1" } else { "0" }
                  on:click=move |_| active.set(index)
                  on:keydown=move |ev: web_sys::KeyboardEvent| move_channel_focus(&ev, index)
                >
                  <span class="md-morse-channel-no md-mono" aria-hidden="true">{no}</span>
                  <span class="md-morse-channel-main">
                    <b>
                      <span class="md-morse-channel-full">{move || t(full_key)}</span>
                      <span class="md-morse-channel-short">{move || t(short_key)}</span>
                    </b>
                    <span>{move || channel_meta(store, index)}</span>
                  </span>
                  <i class="md-morse-channel-lamp" aria-hidden="true"></i>
                </button>
              }
            })
            .collect_view()}
          <div class="md-morse-channel-foot">
            <span class="md-label">{move || t("tools.deck-bench-title")}</span>
            <span class="md-mono">{move || tone_readout()}</span>
            <span class="md-morse-note">{move || t("morse.channel-foot-note")}</span>
          </div>
        </div>

        <div class="md-morse-stages">
          <div
            class="md-morse-stage"
            id=STAGE_IDS[0]
            role="tabpanel"
            aria-label=move || t("morse.channel-koch-full")
            hidden=move || active.get() != 0
          >
            <MorseKoch />
          </div>
          <div
            class="md-morse-stage"
            id=STAGE_IDS[1]
            role="tabpanel"
            aria-label=move || t("shell.callsign-copy")
            hidden=move || active.get() != 1
          >
            {move || callsign.get().then(|| view! { <MorseCallsign /> })}
          </div>
          <div
            class="md-morse-stage"
            id=STAGE_IDS[2]
            role="tabpanel"
            aria-label=move || t("morse.decoding-practice")
            hidden=move || active.get() != 2
          >
            {move || decode.get().then(|| view! {
              <MorseDecode active=Signal::derive(move || active.get() == 2) />
            })}
          </div>
          <div
            class="md-morse-stage"
            id=STAGE_IDS[3]
            role="tabpanel"
            aria-label=move || t("morse.sending-practice")
            hidden=move || active.get() != 3
          >
            {move || send.get().then(|| view! { <MorseSend /> })}
          </div>
        </div>
      </div>
    </ModernPanel>
  }
}
