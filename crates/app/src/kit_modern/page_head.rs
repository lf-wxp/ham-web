//! 现代风的页面头部：标题 + 副标题 + 可选范围注 + 可选操作区 + 可选多行区。
//!
//! 与像素 `PageHeader` **结构同构**（现行规则见 `docs/ui/modern.md` 的「页头」一条）：
//! 三件套（标题 / 副标题 / 操作区）一个不少，另加一个多行子区（筛选条、工具条）。
//! 呈现按设计板 `s9-spread` 的页头行（**紧凑页头**）：26px 展示体标题 + 一行 12px 说明 +
//! 右侧操作区，没有 40px 大标题、没有标题上方的方块与下方的「一把尺」—— 全站所有页面
//! （迁移页与桥接页都走这里）统一这一种页头。
//!
//! `data-page-head` 是结构与 e2e 的定位契约；`md-article-head` 保留是为了让既有的
//! 页头间距与阅读签名等样式继续命中（一次迁移不重写两套钩子）。

use leptos::prelude::*;

use crate::ui::TextValue;

#[component]
pub fn ModernPageHead(
  #[prop(into)] title: Signal<String>,
  #[prop(into)] subtitle: Signal<String>,
  /// 标题上方的等宽眉标（设计板 `PRACTICE / BESTIARY`）。只有设计稿明确画出眉标的
  /// 页面才传；不传时页头高度与其它页面完全一致。
  #[prop(optional, into)]
  kicker: Option<TextValue>,
  /// 右侧操作区（搜索 / 筛选 / 新建）。与像素 `PageHeader` 的 `actions` 同义。
  #[prop(optional)]
  actions: Option<ViewFn>,
  /// 标题行下方的多行区（工具条、确认条），与像素 `PageHeader` 的 `children` 同义。
  #[prop(optional)]
  children: Option<Children>,
  /// 标题旁的徽标（设计板页头行的 `F.badge`，如错题集的「共 N 道错题」）。
  #[prop(optional, into)]
  badge: Option<ViewFn>,
  /// 副标题下的一行范围 / 口径注（设计板 HEAD 的「只保留最近一次」这类）。
  /// 与 `children` 的区别：它属于标题列，跟着副标题走，不与操作区抢占同一行。
  /// 空串不渲染（与其它文案属性同一约定），调用方可以无条件传入。
  #[prop(optional)]
  note: Option<TextValue>,
) -> impl IntoView {
  view! {
    <header data-page-head class="md-article-head md-page-head">
      <div class="md-page-head-row">
        <div class="md-page-head-copy">
          {kicker
            .map(|k| view! { <span class="md-label md-page-head-kicker">{move || k.get()}</span> })}
          <div class="md-page-head-title-row">
            <h1 class="md-article-title">{move || title.get()}</h1>
            {badge.map(|badge| view! { <div class="md-page-head-badge">{badge.run()}</div> })}
          </div>
          <p class="md-lede">{move || subtitle.get()}</p>
          {note
            .filter(|n| !n.is_empty())
            .map(|n| {
              view! { <p class="md-page-head-note">{move || n.get()}</p> }
            })}
        </div>
        {actions
          .map(|actions| view! { <div class="md-page-head-actions">{actions.run()}</div> })}
      </div>
      {children.map(|children| children())}
    </header>
  }
}
