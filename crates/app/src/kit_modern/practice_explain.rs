//! 练习页「解析卡」：设计板 `s9-explain` 的落地 —— 判分后从题卡下方升起的一张卡，
//! 描边取判分色（绿 / 红），头部一行「判对 / 信号清晰」或「判错 / 干扰信号」，
//! 下面是解析正文。设计板的卡上没有折叠、朗读与法规链接（那些是产品旧解析卡的特性），
//! 判分结论由这行标题承担，选项行尾另有 LOCK / QRM 文字标记。
//!
//! 「显示解析」开关只管正文：判分标题行是现代风练习页**唯一**的文字版判分结论
//! （卡内判分行已隐藏、行尾标记 `aria-hidden`），关掉解析也必须保留。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub fn ModernPracticeExplain(
  /// 当前题判分：`Some(true)` 判对、`Some(false)` 判错；`None` 不渲染。
  #[prop(into)]
  verdict: Signal<Option<bool>>,
  /// 解析正文（题目自带）。
  #[prop(into)]
  explanation: Signal<Option<String>>,
  /// 是否展示解析正文（练习设置里的「显示解析」）；标题行不受它影响。
  #[prop(into)]
  show_body: Signal<bool>,
) -> impl IntoView {
  let text = Memo::new(move |_| {
    explanation
      .get()
      .map(|s| s.trim().to_owned())
      .filter(|s| !s.is_empty())
  });
  view! {
    // live region 容器常驻、只换里面的内容：动态插入一个带 `role="status"` 的节点，
    // 读屏对它的播报并不可靠。空时 `empty:hidden`，不占 flex 列的间距。
    <div role="status" aria-live="polite" class="empty:hidden">
      {move || {
        verdict
          .get()
          .map(|ok| {
            let (head, class) = if ok {
              (t("learning.explain-right"), "md-expl md-expl-right")
            } else {
              (t("learning.explain-wrong"), "md-expl md-expl-wrong")
            };
            view! {
              // `tabindex="-1"`：提交后由页面把焦点交给它（提交按钮此时已置灰）。
              <section class=class tabindex="-1">
                <div class="md-expl-head">
                  <span class="md-label">{head}</span>
                </div>
                {move || {
                  show_body
                    .get()
                    .then(|| {
                      text.get().map(|body| view! { <p class="md-expl-note">{body}</p> })
                    })
                    .flatten()
                }}
              </section>
            }
          })
      }}
    </div>
  }
}
