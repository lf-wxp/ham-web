//! 练习页底部操作条（现代风）：设计板 `s9/src/pages/practice.js` 的内凹面板落地。
//!
//! 设计板的底栏是题卡下方的页内面板：上一题 / 下一题 ghost + `1 2 3 4` 数字键提示 +
//! 主色「提交答案」（带 TX 灯）。选择不算作答 —— 点主色按钮才判分（选项行尾亮
//! LOCK / QRM 标记、解析卡升起），换题或改选都回到未提交。
//! 不再有固定玻璃条、桌面两侧翻页圆钮与浮动「下一题」——它们属于旧版式。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Button, Size, Variant};

use super::{MIcon, ModernIcon};

#[component]
pub fn ModernPracticeBar(
  #[prop(into)] at_start: Signal<bool>,
  #[prop(into)] at_end: Signal<bool>,
  /// 已选好答案、还没提交：主色「提交答案」可点。
  #[prop(into)]
  can_submit: Signal<bool>,
  on_prev: Callback<()>,
  on_next: Callback<()>,
  on_submit: Callback<()>,
) -> impl IntoView {
  view! {
    <div class="md-practice-foot" role="region" aria-label=move || t("exam.bar-label")>
      <div class="md-practice-foot-row">
        <div class="md-practice-foot-nav">
          // 设计板：`.s9-btn--sm`（30px）ghost；上一题带 14px 左箭头且不带尾部箭头，
          // 下一题用设计板按钮默认的尾部 › 箭头。
          <Button
            variant=Variant::Ghost
            size=Size::Compact
            disabled=Signal::derive(move || at_start.get())
            on_click=Callback::new(move |_| on_prev.run(()))
          >
            <ModernIcon kind=MIcon::ArrowLeft class="size-3.5" />
            {move || t("exam.previous")}
          </Button>
          <Button
            variant=Variant::Ghost
            size=Size::Compact
            arrow=true
            disabled=Signal::derive(move || at_end.get())
            on_click=Callback::new(move |_| on_next.run(()))
          >
            {move || t("exam.next")}
          </Button>
        </div>
        <div class="md-practice-foot-keys" aria-hidden="true">
          <span class="md-kbd">"1"</span>
          <span class="md-kbd">"2"</span>
          <span class="md-kbd">"3"</span>
          <span class="md-kbd">"4"</span>
          <span class="md-practice-foot-note">{move || t("exam.keys-pick")}</span>
        </div>
        <Button
          variant=Variant::Default
          tx=true
          disabled=Signal::derive(move || !can_submit.get())
          on_click=Callback::new(move |_| on_submit.run(()))
        >
          {move || t("exam.submit-answer")}
        </Button>
      </div>
    </div>
  }
}
