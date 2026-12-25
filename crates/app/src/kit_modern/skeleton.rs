//! 页面加载骨架（现代风）：题卡形状的灰块 + 微光扫过，替代像素风的加载窗体。
//!
//! 骨架的形状要贴近真实内容（标题行 + 题干 + 4 个选项），切换时视觉不会跳。
//! 顶部先播无线电加载动画（`ModernRadioLoading`），让等待态的主题与站内一致。

use leptos::prelude::*;

use super::radio_loading::ModernRadioLoading;

#[component]
pub fn ModernLoading(#[prop(into)] label: Signal<String>) -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-skel-page" role="status" aria-busy="true" aria-live="polite">
        <div class="md-skel-status">
          <ModernRadioLoading class="md-rl-sm" />
          <span class="md-label">{move || label.get()}</span>
        </div>
        <div class="md-skel md-skel-card" aria-hidden="true">
          <div class="md-skel md-skel-line" style="width: 34%; height: 14px"></div>
          <div class="md-skel md-skel-line" style="width: 82%; height: 18px"></div>
          <div class="md-skel md-skel-line" style="width: 68%; height: 18px"></div>
          <div class="md-skel-rows">
            {(0..4)
              .map(|_| view! { <div class="md-skel md-skel-option"></div> })
              .collect_view()}
          </div>
        </div>
      </div>
    </div>
  }
}
