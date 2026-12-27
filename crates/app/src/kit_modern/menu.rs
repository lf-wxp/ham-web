//! 全站目录（「更多」面板）：把 `registry` 里的**全部页面**按分组铺出来，并带即时过滤。
//!
//! 之前的面板只有 9 个手写入口，170+ 页面根本摸不到；现在直接渲染 registry：
//! 新增页面只要登记进 registry，就自动出现在这里（和调谐台同一份数据源）。

use crate::components::common::EmptyState;
use crate::ui::{Button, CloseButton, Sheet, Size, Variant};
use ham_web_core::registry::{self, EXAM_GROUPS, KNOWLEDGE_GROUPS, Module, TOOL_GROUPS};
use leptos::prelude::*;
use leptos_router::NavigateOptions;
use leptos_router::hooks::{use_location, use_navigate};

use crate::after_paint::{after_next_paint, is_plain_click};
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};

use super::menu_item::menu_item;
use crate::presence::use_presence;

/// 入口按块挂载，每块的个数：手机上面板首屏大约放得下这么多。
///
/// 一口气挂 180 个入口（每个一枚 SVG 图标 + 一条译文）在中端手机上要近百毫秒，
/// 面板要等它们全部建完才出第一帧。现在打开时只挂第一块，其余在面板滑入的过程中
/// 每帧补一块（`after_paint::each_frame`）。关闭时整块卸载 —— 「关了就不在 DOM 里」是
/// 现有用例与焦点管理的约定，所以没有做成常驻。
const CHUNK: usize = 24;

/// 「站点直链」段的显式白名单。
///
/// 不扫 `group.is_none()`：那里面还躺着 `/battle`，而抗干扰只能带 `?stage=` / `?mode=revenge`
/// 进入（见 registry 里的注释），无参数点进去只会落在空状态。
/// 也不列 `/`：顶栏站标与窄屏 dock 的「首页」已经承担返回首页的入口
/// （与 `nav.rs` 链接行不列首页同一口径），目录里再列一次只是重复。
const DIRECT_LINKS: [&str; 3] = ["/license.html", "/achievements", "/backup"];

/// 全站目录（「更多」面板）。
///
/// **不再兼职「跳转页面」**：面板自带的搜索框已经按页名 / 路由 / 译文过滤整份目录
/// （`sections` 那个 Memo），触屏用户要「找某页」直接在这里输入 —— 再放一颗跳调谐台的
/// chip 是把同一件事做两遍，还多一层弹层切换（加过一版又撤掉，见 `docs/ui/modern.md` §4.4）。
/// 调谐台（⌘K）仍留给键盘用户：不用开面板、↑↓ 选、键入标题 / 路由命中的前 8 条。
#[component]
pub fn ModernMenu(open: RwSignal<bool>, palette_open: RwSignal<bool>) -> impl IntoView {
  let presence = use_presence(open);
  let query = RwSignal::new(String::new());
  let route_location = use_location();
  // 点目录里的链接：先收起面板，等这一帧画出来再导航（见 `after_paint`）。
  //
  // 不这样做的话，新页面同步渲染的那几百毫秒里面板一动不动，看起来像「点了没反应」。
  // 导航开始后主线程会被新页面占住，抽屉的退场动画跟着停在某一帧上 —— 所以退场曲线
  // 必须是「先快后慢」（`kit.css` 的 `.md-sheet[data-state="closed"]`）：第一帧就降到很淡，
  // 被冻住的也只是一层残影，而不是新旧两张页面半透明地叠在一起。
  // 不等退场播完再导航：那样新页面会整整晚 `--md-dur`，实测「可读」反而比原来晚 100–200ms。
  let navigate = use_navigate();
  let follow = Callback::new(move |(ev, href): (web_sys::MouseEvent, &'static str)| {
    open.set(false);
    if !is_plain_click(&ev) {
      return;
    }
    ev.prevent_default();
    let navigate = navigate.clone();
    after_next_paint(move || navigate(href, NavigateOptions::default()));
  });

  let sections = Memo::new(move |_| {
    let q = query.get().trim().to_lowercase();
    let mut out: Vec<(&'static str, Vec<&'static Module>)> = Vec::new();
    // 路径 / 中文标题 / 当前语言译文任一命中（判断只在 core 写一次，调谐台共用）。
    let matches = |m: &&'static Module| {
      registry::route_matches(&q, m.nav_href(), m.title, &core_text_tracked(m.title))
    };
    for groups in [EXAM_GROUPS, KNOWLEDGE_GROUPS, TOOL_GROUPS] {
      for group in groups {
        let items: Vec<&'static Module> = registry::in_group(group)
          .into_iter()
          .filter(matches)
          .collect();
        if !items.is_empty() {
          out.push((group, items));
        }
      }
    }
    let direct: Vec<&'static Module> = registry::MODULES
      .iter()
      .filter(|m| DIRECT_LINKS.contains(&m.path))
      .filter(matches)
      .collect();
    if !direct.is_empty() {
      out.push(("shell.direct-links", direct));
    }
    out
  });

  // 已放行的块数（见 [`CHUNK`]）。每次打开从 1 开始：关闭时归位，下次打开的第一帧只建第一块。
  let chunk_limit = RwSignal::new(1usize);
  // 当前目录一共几块（过滤后会变），由渲染时写入。
  let chunk_total = StoredValue::new(0usize);
  // 补齐循环的代际号：每起一个新循环加一，旧循环在下一帧发现代号变了就自行结束。
  // 不靠「有没有循环在跑」的布尔值：循环的结束条件（关闭、补齐、被顶替）散在好几处，
  // 代际号只有一个判断，也不会出现两个循环各补各的。
  let fill_gen = StoredValue::new(0u64);
  let start_fill = move || {
    let Some(mine) = fill_gen.try_update_value(|g| {
      *g += 1;
      *g
    }) else {
      return;
    };
    crate::after_paint::each_frame(move || {
      // 被更新的循环顶替、面板在补齐途中被关掉、或组件被卸载：停下。
      if fill_gen.try_get_value() != Some(mine) || !open.try_get_untracked().unwrap_or(false) {
        return false;
      }
      let (Some(current), Some(total)) =
        (chunk_limit.try_get_untracked(), chunk_total.try_get_value())
      else {
        return false;
      };
      if current >= total {
        return false;
      }
      chunk_limit.set(current + 1);
      current + 1 < total
    });
  };
  // 依赖「在不在 DOM 里」与「开没开」两个量：退场动画（约 210ms）里重新打开时，
  // `visible` 一直是真、只有 `open` 在变，只盯 `visible` 就不会重新起循环，补到一半的目录会停在半截。
  Effect::new(move |prev: Option<(bool, bool)>| {
    let visible = presence.visible.get();
    let is_open = open.get();
    if !visible {
      chunk_limit.set(1);
    } else if is_open && prev.is_none_or(|(was_visible, was_open)| !(was_visible && was_open)) {
      start_fill();
    }
    (visible, is_open)
  });

  view! {
    <Sheet
      open=open
      anchored=true
      aria_label=Signal::derive(move || t("shell.main-navigation"))
      panel_class="md-menu-panel"
      show_close=false
    >
      <div class="md-menu-head">
        <span class="md-menu-title">{move || t("shell.all-routes-title")}</span>
        <span class="md-menu-meta">
          {move || {
            // 计数与目录实际列出的条目一致：`/` 与 `/battle` 不进目录，不算在内。
            let hidden = registry::MODULES
              .iter()
              .filter(|m| m.group.is_none() && !DIRECT_LINKS.contains(&m.path))
              .count();
            let total = registry::MODULES.len() - hidden;
            let groups = EXAM_GROUPS.len() + KNOWLEDGE_GROUPS.len() + TOOL_GROUPS.len();
            let direct = DIRECT_LINKS.len();
            tf(
              "shell.routes-meta",
              &[&total.to_string(), &groups.to_string(), &direct.to_string()],
            )
          }}
        </span>
        <div class="md-menu-search">
          // 刻意的例外：目录的筛选框是「命令面板同款」的裸输入 ——
          // 外面这层 `.md-menu-search` 就是字段本身（描边 / 内距 / 焦点环），
          // 再包 `md-input-wrap` 会多一层盒模型（登记在 `docs/ui/pixel.md` §10）。
          <input
            class="md-menu-input"
            type="search"
            placeholder=move || t("shell.filter-routes")
            aria-label=move || t("shell.filter-routes")
            prop:value=move || query.get()
            on:input=move |e| query.set(event_target_value(&e))
          />
        </div>
        <button
          type="button"
          class="md-key md-menu-key"
          aria-label=move || format!("{} ⌘K", t("shell.open-palette"))
          on:click=move |_| {
            open.set(false);
            palette_open.set(true);
          }
        >
          "⌘K"
        </button>
        <CloseButton
          class="md-menu-close"
          label=Signal::derive(move || t("shell.close-routes"))
          on_click=Callback::new(move |()| open.set(false))
        />
      </div>

      <div class="md-sheet-body md-menu-body">
        {move || {
          let list = sections.get();
          if list.is_empty() {
            chunk_total.set_value(0);
            return view! {
              <EmptyState title=Signal::derive(move || t("exam.no-matches")) plain=true />
            }
              .into_any();
          }
          // 全局块序号：跨板块连续编号，第 k 块在 `chunk_limit > k` 时才建。
          let mut next_chunk = 0usize;
          let view = list
            .into_iter()
            .map(|(label, items)| {
              let count = items.len();
              let chunks = items
                .chunks(CHUNK)
                .map(|chunk| {
                  let k = next_chunk;
                  next_chunk += 1;
                  // `Memo`：每放行一块，只有刚跨过门槛的那一块会重建，已建好的不动。
                  let ready = Memo::new(move |_| chunk_limit.get() > k);
                  let chunk = chunk.to_vec();
                  move || {
                    ready.get().then(|| {
                      chunk.iter().map(|&m| menu_item(m, follow, route_location.pathname.get() == m.nav_href())).collect_view()
                    })
                  }
                })
                .collect_view();
              view! {
                <section class="md-menu-section">
                  <p class="md-group-title">
                    {move || t(label)}
                    <span class="md-menu-count">{format!("{count:02}")}</span>
                  </p>
                  <div class="md-menu-grid">{chunks}</div>
                </section>
              }
            })
            .collect_view()
            .into_any();
          chunk_total.set_value(next_chunk);
          // 目录变长（过滤框清空）而已放行的块数不够时，之前的补齐循环早就结束了，要再起一个；
          // 否则清空过滤框之后只剩前几块，要关了重开才补全。
          if chunk_limit.get_untracked() < next_chunk && open.get_untracked() {
            start_fill();
          }
          // 分栏容器必须是 `.md-menu-body` 里的一层**不被限高**的包装：
          // 把 `columns` 直接写在滚动容器上，内容一超高就会横向长出新列（设计板 §4.7）。
          view! { <div class="md-menu-cols">{view}</div> }.into_any()
        }}
      </div>

      <div class="md-menu-foot">
        <span class="md-menu-note">{move || t("shell.more-foot-note")}</span>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          on_click=Callback::new(move |_| {
            open.set(false);
            palette_open.set(true);
          })
        >
          {move || t("shell.open-palette")}
        </Button>
      </div>
    </Sheet>
  }
}
