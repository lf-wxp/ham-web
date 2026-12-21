//! APT 解码台：云图图标 + 原两行文案 + 扫读标记 + 唯一实心按钮。
//!
//! 按钮仍只链到 `/apt-decoder`，不在本页做上传；`LOCAL WAV → IMAGE` 只是文案的
//! 扫读重复，不是新能力。窄屏隐藏标记、按钮整宽 40px。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn AptDock() -> impl IntoView {
  view! {
    // 直接用 `<section>` 会落进页面章节骨架（08-motion.css 的 `md-sect` 编号与刻度线），
    // 这里用带区域语义的 `div` 保持解码台外观，读屏仍按 `region` 认它。
    <div class="md-ws-dock" role="region" aria-labelledby="md-ws-dock-title">
      <span class="md-ws-dock-ico" aria-hidden="true">
        <ModernIcon kind=MIcon::Cloud />
      </span>
      <div class="md-ws-dock-body">
        <h2 id="md-ws-dock-title" class="md-ws-dock-title">
          {move || t("radio.got-an-apt-recording")}
        </h2>
        <p>{move || t("radio.upload-a-wav-to")}</p>
      </div>
      <span class="md-ws-dock-flag md-mono">{move || t("knowledge.ws-dock-flag")}</span>
      <a class="md-ws-dock-btn" href="/apt-decoder">
        <span>{move || t("radio.open-the-apt-decoder")}</span>
        <span aria-hidden="true">"→"</span>
      </a>
    </div>
  }
}
