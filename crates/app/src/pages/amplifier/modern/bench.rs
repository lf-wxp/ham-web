//! 末级功放台：三站链路 + 三问（放大多少 / 线性到哪 / 效率多高）+ 读图注。
//!
//! 链路只画 3 站（低功率 RF 输入 → 末级 PA → 天线），增益是末级的属性（C2），不虚增
//! 独立增益级；Q1 比例条、Q2 压缩曲线与交调柱、Q3 类别尺都只画相对关系，不标增益、
//! 瓦数、频率、效率百分比或测试条件。整块是 `role="group"` 语义分组，装饰图形
//! `aria-hidden`，读屏只读可见文字与语义名。

use leptos::prelude::*;

use super::chain::AmpChain;
use super::class_ladder::AmpClassLadder;
use super::comp_fig::AmpCompFig;
use super::gain_fig::AmpGainFig;
use super::imd_fig::AmpImdFig;
use crate::i18n::t;

#[component]
pub(super) fn AmpBench() -> impl IntoView {
  view! {
    <div class="md-amp-bench" role="group" aria-label=move || t("knowledge.amp-bench-aria")>
      <div class="md-amp-bench-head">
        <span>{move || t("knowledge.amp-bench-title")}</span>
        <span class="md-mono">{move || t("knowledge.dcm-fig-tag")}</span>
      </div>
      <div class="md-amp-bench-body">
        <AmpChain />
        <div class="md-amp-bench-q" data-tone="blue">
          <div class="md-amp-bench-q-head">
            <span class="md-amp-bench-q-no md-mono">"Q1"</span>
            <b>{move || t("knowledge.amp-q1-title")}</b>
            <span class="md-amp-bench-q-en md-mono">{move || t("knowledge.amp-q1-en")}</span>
          </div>
          <AmpGainFig />
          <p class="md-amp-bench-q-note">{move || t("knowledge.amp-q1-note")}</p>
        </div>
        <div class="md-amp-bench-q" data-tone="gold">
          <div class="md-amp-bench-q-head">
            <span class="md-amp-bench-q-no md-mono">"Q2"</span>
            <b>{move || t("knowledge.amp-q2-title")}</b>
            <span class="md-amp-bench-q-en md-mono">{move || t("knowledge.amp-q2-en")}</span>
          </div>
          <div class="md-amp-bench-pair">
            <div class="md-amp-probe">
              <span class="md-amp-probe-label">{move || t("knowledge.amp-probe-comp")}</span>
              <AmpCompFig />
            </div>
            <div class="md-amp-probe">
              <span class="md-amp-probe-label">{move || t("tools.intermod-kind-intermod")}</span>
              <AmpImdFig />
            </div>
          </div>
          <p class="md-amp-bench-q-note">{move || t("knowledge.amp-q2-note")}</p>
        </div>
        <div class="md-amp-bench-q" data-tone="green">
          <div class="md-amp-bench-q-head">
            <span class="md-amp-bench-q-no md-mono">"Q3"</span>
            <b>{move || t("knowledge.amp-q3-title")}</b>
            <span class="md-amp-bench-q-en md-mono">{move || t("knowledge.amp-q3-en")}</span>
          </div>
          <AmpClassLadder compact=true />
          <p class="md-amp-bench-q-note">{move || t("knowledge.amp-q3-note")}</p>
        </div>
      </div>
      <p class="md-amp-bench-note">{move || t("knowledge.amp-bench-note")}</p>
    </div>
  }
}
