//! 页头：眉标 `OPERATING / ANNUAL ALMANAC` + 标题 + 等宽后缀 `EVENT CALENDAR` +
//! 5 组派生计数（`10 场活动 · 2 类活动 · 7 个月有活动 · 7 场流星雨 · 6 个延伸入口`）+
//! 副标题 + 范围说明 + 读法四步 + 两枚站内动作；右栏是 360px 下一场闸门。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` / `SIG · LOG` /
//! `LOCAL REMINDER · 本地倒计时` / `NO FILTER · 无筛选`）与 `SCOPE` 标签按「设计期说明文字
//! 不进产品页」的口径不进产品，范围说明改写为读者语言保留。

use leptos::prelude::*;

use super::READPATH;
use super::gate::EvGate;
use super::labels::{
  event_count_text, follow_count_text, kind_count_text, meteor_count_text, month_count_text,
  scope_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn EvHead(today: (i32, u32, u32)) -> impl IntoView {
  let groups = vec![
    Signal::derive(event_count_text),
    Signal::derive(kind_count_text),
    Signal::derive(move || month_count_text(today)),
    Signal::derive(move || meteor_count_text(today)),
    Signal::derive(follow_count_text),
  ];
  let side = ViewFn::from(move || view! { <EvGate today=today /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ev-count md-mono",
        side: "md-ev-head-side",
      }
      kicker=TextValue::i18n("knowledge.ev-kicker")
      title=Signal::derive(move || t("knowledge.event-calendar"))
      subtitle=Signal::derive(move || t("knowledge.conventions-ham-fests-annual"))
      suffix=InstrumentSuffix {
        class: "md-ev-title-en md-mono",
        text: Signal::derive(move || t("knowledge.ev-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-ev-head-main">
        <p class="md-ev-scope">{move || scope_text()}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) label=TextValue::i18n("knowledge.aa-label-read") />
        <div class="md-ev-actions">
          <a class="md-ev-btn" href="/contest-calendar">
            {move || t("shell.contest-calendar")}
            <span aria-hidden="true">"→"</span>
          </a>
          <a class="md-ev-btn" href="/countdown">
            {move || t("contest.my-countdowns")}
            <span aria-hidden="true">"→"</span>
          </a>
        </div>
      </div>
    </ModernInstrumentHead>
  }
}
