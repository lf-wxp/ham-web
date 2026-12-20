//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 308px 采样监看（三条迹线 + 奈奎斯特闸）。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），采样监看进
//! `actions`，范围说明经 `children` 落进共享网格；视觉取值由 `52-dsp.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::SamplingMonitor;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn DspHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    // 设计板：每组内「计数 + 空格 + <i>·</i>」，组间由 flex gap 6px 分开；组间的纯空白文本节点
    // 不参与 flex 排版（不占宽度），只让文本内容保持「10 概念 · 5 公式」可读、可定位。
    let mut counts: Vec<AnyView> = Vec::with_capacity(SUMMARY.len() * 2);
    for (index, (kind, count)) in SUMMARY.into_iter().enumerate() {
      if index > 0 {
        counts.push(view! { " " }.into_any());
      }
      let dot = (index + 1 < SUMMARY.len()).then(|| {
        view! {
          " "
          <i aria-hidden="true">"·"</i>
        }
      });
      counts.push(
        view! {
          <span>
            {move || count_text(kind, count)}
            {dot}
          </span>
        }
        .into_any(),
      );
    }
    view! {
      <span class="md-dsp-title-en">{move || t("knowledge.dsp-title-en")}</span>
      <span class="md-dsp-count md-mono">{counts}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-dsp-head-side">
        <SamplingMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.dsp-kicker")
      title=Signal::derive(move || t("knowledge.dsp-fundamentals"))
      subtitle=Signal::derive(move || t("knowledge.sampling-quantization-fft-filtering"))
      badge=badge
      actions=actions
    >
      <p class="md-dsp-scope">{move || t("knowledge.dsp-scope")}</p>
    </ModernPageHead>
  }
}
