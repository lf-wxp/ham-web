//! 调谐台（Command Palette）：`⌘K` / `Ctrl K` 唤起的**路由跳转**。
//!
//! 为什么在导航之外还要有它：现代风的顶栏只留得下 6 个一级入口，剩下的 170+ 页面
//! 靠层层菜单找，是最「上一代」的交互。这里把全站路由当频率刻度：键入几个字直接调台。
//!
//! 与站内搜索的分工：顶栏搜索按钮与 `/` 打开的是 `components/search_dialog.rs`（搜内容：
//! 题库 / 术语 / 工具 / 日志 / 页面），这里只按页面标题跳转 —— 两者都不再抢对方的键。
//!
//! 键盘优先：↑↓ 选择、Enter 跳转、Esc 退出；鼠标与触屏同样可用。

use ham_web_core::registry;
use leptos::ev;
use leptos::prelude::*;
use leptos_router::hooks::use_navigate;
use send_wrapper::SendWrapper;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf};

use super::ModernCommand;

/// 调谐台里的一条「频道」。
#[derive(Clone, Copy, PartialEq, Eq)]
struct Channel {
  title: &'static str,
  href: &'static str,
  /// 保留模块本身：图标推断要按 title + group 走。
  module: &'static registry::Module,
}

fn channels() -> Vec<Channel> {
  let mut out: Vec<Channel> = Vec::new();
  for m in registry::MODULES {
    out.push(Channel {
      title: m.title,
      href: m.nav_href(),
      module: m,
    });
  }
  out
}

/// 分组在菜单里的先后（考试中心 → 知识库 → 工具，与目录面板同一套顺序）。
///
/// `registry::MODULES` 是按「页面归属」登记的，分组顺序是交错的；不排序直接切段，
/// 同一组会碎成好几段、段标题重复出现（实测「闯关 / 闯关 / 练题 / 模拟考 / 练题…」）。
/// `None`（不在导航里的 5 条）排最后。
fn group_rank(group: Option<&str>) -> usize {
  let Some(g) = group else {
    return usize::MAX;
  };
  if let Some(i) = registry::EXAM_GROUPS.iter().position(|x| *x == g) {
    return i;
  }
  if let Some(i) = registry::KNOWLEDGE_GROUPS.iter().position(|x| *x == g) {
    return registry::EXAM_GROUPS.len() + i;
  }
  if let Some(i) = registry::TOOL_GROUPS.iter().position(|x| *x == g) {
    return registry::EXAM_GROUPS.len() + registry::KNOWLEDGE_GROUPS.len() + i;
  }
  usize::MAX
}

/// 改过名的页面：曾用名（原文或当前语言的译文）也算命中，老用户输入旧名还能找到。
fn former_matches(href: &str, q: &str) -> bool {
  registry::former_title(href).is_some_and(|old| {
    old.to_lowercase().contains(q) || core_text_tracked(old).to_lowercase().contains(q)
  })
}

/// 游戏化页面的**白话别名**（见 `docs/ui/modern.md` §4.4）。
///
/// `/map`（通联路线）与 `/bestiary`（干扰图鉴）用的是世界观语言：对老用户是好记的，
/// 对「想找错题复习」的人则完全不可检索 —— 调谐台是全站唯一的「按概念找页面」入口，
/// 这里补一个功能名，显示在标题后面，并参与输入过滤。
fn page_alias(href: &str) -> Option<&'static str> {
  match href {
    "/map" => Some("shell.page-alias-map"),
    "/bestiary" => Some("shell.page-alias-bestiary"),
    _ => None,
  }
}

/// 关键词查询的匹配质量分档：0 标题命中（中文原文或当前界面语言的译文）→ 1 白话别名 / 曾用名命中 →
/// 2 路由命中 → 3 其余。
///
/// 译文也算「标题命中」：英文 / 西语界面里用户看到并输入的就是译文，若只比中文原文，
/// 这两种语言下的标题命中会全部掉到最后一档，排序等于失效。
///
/// 只在 `query` 非空时参与排序（空查询按分组排，见 `results`）。分档内部仍保持
/// `registry` 顺序，所以同档平局不会因为排序而抖动。
fn match_rank(ch: &Channel, q: &str) -> usize {
  if ch.title.to_lowercase().contains(q) || core_text_tracked(ch.title).to_lowercase().contains(q) {
    0
  } else if page_alias(ch.href).is_some_and(|k| t(k).to_lowercase().contains(q))
    || former_matches(ch.href, q)
  {
    1
  } else if ch.href.contains(q) {
    2
  } else {
    3
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn group_rank_puts_ungrouped_last() {
    assert_eq!(group_rank(None), usize::MAX);
    let first = registry::EXAM_GROUPS[0];
    assert_eq!(group_rank(Some(first)), 0);
  }
}

#[component]
pub fn ModernPalette(
  open: RwSignal<bool>,
  /// 是否注册全局 ⌘K / Ctrl+K。规范页内的样张关掉，避免和外壳的调谐台抢同一个键。
  #[prop(default = true)]
  hotkey: bool,
) -> impl IntoView {
  let query = RwSignal::new(String::new());
  let cursor = RwSignal::new(0usize);
  let navigate = use_navigate();
  let all = StoredValue::new(channels());

  // 全局快捷键：⌘K / Ctrl+K 开合。`/` 留给站内搜索（见模块注释），这里不再抢。
  let handle = hotkey.then(|| {
    window_event_listener(ev::keydown, move |e| {
      let meta = e.meta_key() || e.ctrl_key();
      // 认物理键位 `KeyK`：非拉丁键盘布局（俄语、希腊语……）下 `key` 不是 "k"。
      // 按住不放会连发 keydown，不处理 `repeat`，否则调谐台会一开一合地闪。
      if meta && !e.repeat() && (e.code() == "KeyK" || e.key().eq_ignore_ascii_case("k")) {
        e.prevent_default();
        open.update(|v| *v = !*v);
        query.set(String::new());
        cursor.set(0);
      }
    })
  });
  let handle = SendWrapper::new(handle);
  on_cleanup(move || {
    if let Some(h) = handle.take() {
      h.remove();
    }
  });

  let results = Memo::new(move |_| {
    let q = query.get().trim().to_lowercase();
    all.with_value(|list| {
      let mut hits = list
        .iter()
        // 同时匹配中文原文与当前界面语言的译文：英文 / 西语界面里用户看到的是译文，
        // 只匹配原文的话输入 "Glossary" 什么都搜不到。译文在 Memo 内取，切语言会重算。
        .filter(|c| {
          registry::route_matches(&q, c.href, c.title, &core_text_tracked(c.title))
            // 别名也要能搜到：用户想找「错题复习」，不会知道那页叫「干扰图鉴」。
            || page_alias(c.href).is_some_and(|k| t(k).to_lowercase().contains(&q))
            || former_matches(c.href, &q)
        })
        .copied()
        .collect::<Vec<_>>();
      // 排序而不是只切段：`registry::MODULES` 的分组是交错的，不排序时同一组会碎成几段、
      // 段标题重复。`sort_by_key` 稳定，组内保持 registry 的顺序。
      //
      // 有关键词时**先按匹配质量再按分组**：只按分组排会让 `group: None` 的页面（`/achievements`
      // 这类）恒排最后，随后被 `truncate(40)` 裁掉 —— 而搜名字时它们恰恰是最该命中的。
      if q.is_empty() {
        hits.sort_by_key(|c| group_rank(c.module.group));
      } else {
        // `match_rank` 要做小写化与译文查表，用缓存键让每条只算一次，而不是每次比较都算。
        hits.sort_by_cached_key(|c| (match_rank(c, &q), group_rank(c.module.group)));
      }
      // 设计板命令面板的路线结果上限是 8 条（`S9.commandQuery` 的 `limit`）：
      // 调谐台是「键入几个字直接调台」，不是可滚动的全站目录。全站目录在「更多」面板里。
      hits.truncate(8);
      hits
    })
  });

  // ↑↓ 移动选中项时把它滚进列表可视区（最多 40 项，超出面板高度后选中项会跑到视野外）。
  // 只在列表容器内部改 `scroll_top`，页面不跟着动，见 `popover::scroll_into_view_local`。
  Effect::new(move |_| {
    let len = results.with(Vec::len);
    if len == 0 {
      return;
    }
    // 结果变少时 `cursor` 可能停在下标之外（除了 `on:input` 没有别处重置它）。
    // 与 `aria-activedescendant` 取同一个 `min(len - 1)`，两边不能指向不同的项。
    let index = cursor.get().min(len - 1);
    request_animation_frame(move || {
      if let Some(list) = crate::util::document().get_element_by_id("md-palette-list") {
        crate::ui::popover::scroll_into_view_local(&list, &format!("#md-palette-item-{index}"));
      }
    });
  });

  // `Callback`（Copy）：要进多个 `on:click` 闭包，普通闭包会被第一个 move 掉。
  let go = Callback::new(move |href: String| {
    // 先关面板、再换页，**不套 View Transition**。
    //
    // 曾经是 `with_view_transition(navigate)`（想给「跳页」加一次共享元素过渡），结果是
    // 点下去之后整页冻住数秒：VT 在动画开始前要先拍一张「旧状态」快照，而那一刻面板还开着，
    // 快照要把整屏弹层（`backdrop-filter: blur(26px)` + 181 行结果 + 全屏遮罩）一起光栅化。
    // 实测（同一台机器，点选后到新页面首帧）：套 VT ≈ 4.0 s，去掉 VT 21–74 ms。
    // 这与 `docs/ui/interaction.md` 的硬约束 1（高频操作禁用 VT）一致 —— 换页只保留
    // `#route-content` 的淡入，退出动效归 `presence`，一个表面只有一条动效源。
    open.set(false);
    query.set(String::new());
    navigate(&href, Default::default());
  });

  view! {
    // 与全站搜索共用同一个命令面板壳（设计板 `F.commandDialog`）。
    <ModernCommand
      open=open
      source="routes"
      label=Signal::derive(move || t("shell.palette-title"))
      glyph="⌖"
      placeholder=Signal::derive(move || t("shell.palette-placeholder"))
      input_aria=Signal::derive(move || t("shell.palette-title"))
      keycap="⌘K"
      controls="md-palette-list"
      combobox=true
      expanded=Signal::derive(move || results.with(|r| !r.is_empty()))
      value=query
      on_input=Callback::new(move |v: String| {
        query.set(v);
        cursor.set(0);
      })
      active_descendant=Signal::derive(move || {
        let len = results.with(Vec::len);
        (len > 0).then(|| format!("md-palette-item-{}", cursor.get().min(len - 1)))
      })
      on_keydown=Callback::new(move |e: web_sys::KeyboardEvent| {
        let len = results.with(Vec::len);
        match e.key().as_str() {
          "ArrowDown" => {
            e.prevent_default();
            cursor.update(|c| *c = if len == 0 { 0 } else { (*c + 1) % len });
          }
          "ArrowUp" => {
            e.prevent_default();
            cursor.update(|c| *c = if len == 0 { 0 } else { (*c + len - 1) % len });
          }
          // 输入法组词中的 Enter 是「上屏」，不是「跳转」。
          "Enter" if !e.is_composing() && e.key_code() != 229 => {
            if let Some(ch) = results.with(|r| r.get(cursor.get()).copied()) {
              go.run(ch.href.to_owned());
            }
          }
          _ => {}
        }
      })
      scanning=Signal::derive(move || !query.with(|q| q.trim().is_empty()))
      footer_note=Signal::derive(move || {
        // 始终报全站路由总数：结果列表已 `truncate(8)`，报它的条数会把「8 条」当成全站大小。
        tf("shell.palette-foot", &[&registry::MODULES.len().to_string()])
      })
      state_label=Signal::derive(move || {
        if query.with(|q| q.trim().is_empty()) { "IDLE" } else { "SCANNING" }
      })
    >
      // 空结果提示放在 listbox 外面：listbox 只允许包含 option。
      {move || {
        results
          .with(Vec::is_empty)
          .then(|| {
            view! {
              <p class="md-palette-empty" role="status">
                {move || t("exam.no-matches")}
              </p>
            }
          })
      }}
      <div
        class="md-palette-list"
        id="md-palette-list"
        role="listbox"
        aria-label=move || t("shell.palette-title")
        hidden=move || results.with(Vec::is_empty)
      >
        {move || {
          // 调谐台只做「路由跳转」：一条结果一行，分组只作为右侧标签出现。
          results
            .get()
            .into_iter()
            .enumerate()
            .map(|(i, ch)| {
              let active = move || cursor.get() == i;
              let lit = {
                // 用 `get()` 而不是 `get_untracked()`：查询变化但结果集不变时
                // （如「abc」→「abd」都无命中），信号格强度也要跟着重算。
                let q = query.get().trim().to_lowercase();
                if q.is_empty() {
                  // 空查询时信号格是装饰：设计板按 searchIndex 的强度做 5/4/3 的错落。
                  5 - (i % 3)
                } else if ch.title.to_lowercase().contains(&q)
                  || core_text_tracked(ch.title).to_lowercase().contains(&q)
                {
                  5
                } else if ch.href.contains(&q) {
                  4
                } else {
                  2
                }
              };
              view! {
                <button
                  type="button"
                  class="md-palette-item"
                  id=format!("md-palette-item-{i}")
                  role="option"
                  aria-selected=move || active().to_string()
                  data-active=move || active().to_string()
                  on:click=move |_| go.run(ch.href.to_owned())
                >
                  <span class="md-palette-bars" aria-hidden="true">
                    {(0..5).map(|j| view! { <i data-on=(j < lit).to_string()></i> }).collect_view()}
                  </span>
                  <span class="md-palette-main">
                    <span class="md-palette-title">{core_text_tracked(ch.title)}</span>
                    <span class="md-palette-href">{ch.href}</span>
                  </span>
                  {page_alias(ch.href)
                    .map(|k| view! { <span class="md-palette-alias">{move || t(k)}</span> })}
                  {ch
                    .module
                    .group
                    .map(|g| view! { <span class="md-palette-tag">{move || t(g)}</span> })}
                </button>
              }
            })
            .collect_view()
        }}
      </div>
    </ModernCommand>
  }
}
