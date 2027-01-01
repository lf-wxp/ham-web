//! ARQ 示意图：四块数据块（含一块校验出错）+ 回环箭头 + 双向速率尺 + 脚注。
//!
//! `role="img"` + 完整读屏名；红块带文字标签 `ERR`，颜色不单独承载语义；图只表示方向，
//! 不写 kbps、档位或阈值。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn WinlinkArqDiagram() -> impl IntoView {
  view! {
    <div
      class="md-wlk-diagram"
      data-kind="arq"
      role="img"
      aria-label=Signal::derive(move || t("knowledge.wlk-arq-aria"))
    >
      <div class="md-wlk-blocks">
        <span class="md-wlk-blk">"DATA"</span>
        <span class="md-wlk-blk">"DATA"</span>
        <span class="md-wlk-blk" data-err="1">"ERR"</span>
        <span class="md-wlk-blk">"DATA"</span>
      </div>
      <div class="md-wlk-loop">
        <i aria-hidden="true"></i>
        <span>{move || t("knowledge.wlk-arq-loop")}</span>
      </div>
      <div class="md-wlk-rate">
        <span>{move || t("knowledge.wlk-arq-rate-low")}</span>
        <i class="md-wlk-rate-track" aria-hidden="true">
          <b></b>
        </i>
        <span>{move || t("knowledge.wlk-arq-rate-high")}</span>
      </div>
      <p class="md-wlk-diagram-note">{move || t("knowledge.wlk-arq-note")}</p>
    </div>
  }
}
