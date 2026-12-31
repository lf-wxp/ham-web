//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明（含竞赛录入出口）；
//! 右栏是样例 QSO 行与读法注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `LOCAL · 本地日志`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_side::CbHeadSide;
use super::labels::counts_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CbHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <CbHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-cb-count md-mono",
        side: "md-cb-head-side",
      }
      kicker=TextValue::i18n("knowledge.cb-kicker")
      title=Signal::derive(move || t("shell.cabrillo-logs"))
      subtitle=Signal::derive(move || t("log.standard-format-scoring-submission"))
      suffix=InstrumentSuffix {
        class: "md-cb-title-en",
        text: Signal::derive(move || t("knowledge.cb-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(counts_text))
      side=side
    >
      <p class="md-cb-scope">
        {move || t("knowledge.cb-scope-lead")}
        " "
        <a class="md-link" href="/contest-log">{move || t("shell.contest-log")}</a>
        {move || t("knowledge.cb-scope-tail")}
      </p>
    </ModernInstrumentHead>
  }
}
