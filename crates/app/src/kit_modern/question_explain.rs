//! 题卡判分结果卡：设计板 `s9-explain` 的落地 —— 判分后从题卡下方升起的一张卡，
//! 描边取判分色（绿 / 红；没有作答时保持中性），头部一行「判对 / 判错 / 解析」，
//! 下面是解析正文。
//!
//! 全站做题页共用这一张卡（练习 / 考试 / 对战 / 每日挑战 / 闪卡 / 听题 / 错题重练），
//! 由 [`crate::components::question_card::QuestionCard`] 在判分可见后统一渲染；
//! 页面不再各自挂解析卡，也不各自决定「判分结论写在哪」。
//!
//! 「显示解析」开关只管正文：判分标题行是**唯一**的文字版判分结论（选项行尾的
//! LOCK / QRM 标记是 `aria-hidden` 的装饰），关掉解析也必须保留。

use leptos::prelude::*;

use crate::i18n::t;

use super::{MIcon, ModernIcon};

/// 判分结果卡（见模块注释）。
///
/// `collapsible` 打开时标题行是 `aria-expanded` 开关、正文默认折叠（闪卡先想后揭晓用）；
/// 默认保持展开，判分结论行与正文照旧可见。
#[component]
pub fn ModernQuestionExplain(
  /// 当前题判分：`Some(true)` 判对、`Some(false)` 判错；`None` 是「看答案 / 回顾」
  /// 这种没有作答的场景，只显示中性的解析标题。
  #[prop(into)]
  verdict: Signal<Option<bool>>,
  /// 解析正文（题目自带或题库当前版本）。
  #[prop(into)]
  explanation: Signal<Option<String>>,
  /// 是否展示解析正文（练习设置里的「显示解析」）；标题行不受它影响。
  #[prop(into)]
  show_body: Signal<bool>,
  /// 解析默认折叠（标题行变成带 `aria-controls` 的开关）。
  #[prop(optional)]
  collapsible: bool,
) -> impl IntoView {
  let text = Memo::new(move |_| {
    explanation
      .get()
      .map(|s| s.trim().to_owned())
      .filter(|s| !s.is_empty())
  });
  let open = RwSignal::new(false);
  let body_id = crate::util::unique_id("md-expl-body");
  view! {
    // live region 容器常驻、只换里面的内容：动态插入一个带 `role="status"` 的节点，
    // 读屏对它的播报并不可靠。空时 `empty:hidden`，不占父级 flex 列的间距。
    <div role="status" aria-live="polite" class="empty:hidden">
      {move || {
        let verdict = verdict.get();
        // 没有作答（回顾 / 闪卡）时这张卡只剩正文：没正文、或正文被关掉，就不渲染一个光秃秃的标题。
        // `show_body` 只在这种情形下由外层读；有判分时它只在内层读，开关解析不会让整张卡重建、动画重放。
        if verdict.is_none() && (text.with(Option::is_none) || !show_body.get()) {
          return ().into_any();
        }
        let (head, class) = match verdict {
          Some(true) => (t("learning.explain-right"), "md-expl md-expl-right"),
          Some(false) => (t("learning.explain-wrong"), "md-expl md-expl-wrong"),
          None => (t("learning.explanation"), "md-expl"),
        };
        if collapsible {
          let controls = body_id.clone();
          let target = body_id.clone();
          return view! {
            // `tabindex="-1"`：揭晓后焦点交给它（读屏顺势从答案头开始）。
            <section class=class tabindex="-1">
              <div class="md-expl-head">
                <button
                  type="button"
                  class="md-expl-toggle"
                  aria-expanded=move || open.get().to_string()
                  aria-controls=controls
                  on:click=move |_| open.update(|v| *v = !*v)
                >
                  <span class="md-label">{head}</span>
                  <ModernIcon kind=MIcon::ChevronRight class="md-expl-chev" />
                </button>
              </div>
              <p
                id=target
                class="md-expl-note"
                hidden=move || !open.get() || !show_body.get()
              >
                {move || text.get()}
              </p>
            </section>
          }
            .into_any();
        }
        view! {
          // `tabindex="-1"`：练习页提交后把焦点交给它（提交按钮此时已置灰）；其它页面不抢焦点。
          <section class=class tabindex="-1">
            <div class="md-expl-head">
              <span class="md-label">{head}</span>
            </div>
            {move || {
              show_body
                .get()
                .then(|| text.get())
                .flatten()
                .map(|body| view! { <p class="md-expl-note">{body}</p> })
            }}
          </section>
        }
          .into_any()
      }}
    </div>
  }
}
