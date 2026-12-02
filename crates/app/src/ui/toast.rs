//! 全局 Toast：轻量操作反馈（成功 / 失败 / 信息），右下角弹出、自动消失。
//!
//! 页面里调 [`push`] 入队即可，不用自己管理开合与计时；队列播放（入场 → 定时退场 →
//! 动画播完出队）与 [`crate::achievements::AchievementToast`] 同一套。需要用户确认的
//! 失败仍走 [`crate::components::common::MessageDialog`]，Toast 只做「看一眼就够」的
//! 轻反馈（保存成功、已复制、导入完成这类）。

use std::cell::Cell;
use std::collections::VecDeque;
use std::time::Duration;

use ham_web_core::toast_queue::{ToastEntry, enqueue};
use leptos::portal::Portal;
use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::util::now_ms;

use super::led::{Led, LedState, LedTone};

/// Toast 类别（决定图标、强调色与停留时长）。定义与入队规则在 core（带单测）。
pub use ham_web_core::toast_queue::ToastKind;

/// 像素风里类别对应的（指示灯, 左侧色带, 形状字符）：灯的四个意思见 `docs/ui/pixel.md` §2 硬规则 15。
/// 形状字符是灯旁边的第二个通道（✓ / ✗ / i）：只靠灯色与色带，色觉异常的用户分不出成功与出错
/// （WCAG 1.4.1）。字符只是装饰（`aria-hidden`）—— 类别另由 `data-kind` 与正文说明。
const fn kind_accent(kind: ToastKind) -> (LedTone, &'static str, &'static str) {
  match kind {
    ToastKind::Success => (LedTone::Rx, "border-l-win", "✓"),
    ToastKind::Error => (LedTone::Tx, "border-l-destructive", "✗"),
    ToastKind::Info => (LedTone::Info, "border-l-primary", "i"),
  }
}

thread_local! {
  static QUEUE: ArcRwSignal<VecDeque<ToastEntry>> = ArcRwSignal::new(VecDeque::new());
  /// 队首是否正在播放退场动画。
  ///
  /// `push` 是个不在组件树里的自由函数，读不到 `ToastRoot` 里的 `leaving` 信号；入队规则
  /// 需要它（退场中的队首不接受合并），所以在 `ToastRoot` 改 `leaving` 时同步写一份到这里。
  /// 不需要响应式：它只在 `push` 的那一刻被读一次。
  static FRONT_LEAVING: Cell<bool> = const { Cell::new(false) };
}

/// 入队一条 Toast（同类别同文案会合并成 `×N`，规则见 `ham_web_core::toast_queue`）。
pub fn push(kind: ToastKind, text: impl Into<String>) {
  let text = text.into();
  let leaving = FRONT_LEAVING.with(Cell::get);
  QUEUE.with(|q| {
    q.update(|v| {
      static NEXT: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(1);
      enqueue(v, kind, text, leaving, || {
        NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
      });
    })
  });
}

/// 成功反馈。
pub fn push_success(text: impl Into<String>) {
  push(ToastKind::Success, text);
}

/// 失败反馈。
pub fn push_error(text: impl Into<String>) {
  push(ToastKind::Error, text);
}

/// 中性提示（计时预警、已自动保存这类「看一眼就够」但既不算成功也不算失败的信息）。
pub fn push_info(text: impl Into<String>) {
  push(ToastKind::Info, text);
}

/// 模态内公告读取当前播放的消息，避免 aria-modal 排除根部 live region。
pub(crate) fn current_message() -> String {
  QUEUE.with(|q| q.with(|v| v.front().map_or_else(String::new, |m| m.text.clone())))
}

/// 悬停 / 聚焦离开后的**最短**停留：用户已经把视线放上去读了，不能一松手就消失。
///
/// 上限取「暂停时算出的剩余时间」而不是固定值 —— 一条 8s 的错误提示被鼠标扫过 0.5s 就
/// 只剩 2s，等于悬停反而缩短了它的寿命（WCAG 2.2.1 要的是「给够时间读完」）。
const TOAST_RESUME_MS: u64 = 2000;

/// `focusout` 之后焦点是否还留在这张 Toast 里（`related_target` 是下一个获得焦点的元素）。
fn focus_stays_inside(e: &web_sys::FocusEvent) -> bool {
  let root = e
    .current_target()
    .and_then(|t| t.dyn_into::<web_sys::Node>().ok());
  let next = e
    .related_target()
    .and_then(|t| t.dyn_into::<web_sys::Node>().ok());
  match (root, next) {
    (Some(root), Some(next)) => root.contains(Some(&next)),
    _ => false,
  }
}

/// 全局 Toast 挂载点：挂在 App 根部，逐条展示、自动消失、可手动关闭。
#[component]
pub fn ToastRoot() -> impl IntoView {
  // `ArcRwSignal` 是 `Clone` 而非 `Copy`，被多个 `move` 闭包捕获时要显式 clone。
  let pending = QUEUE.with(|s| s.clone());
  let front = Memo::new({
    let pending = pending.clone();
    move |_| pending.with(|q| q.front().cloned())
  });
  let leaving = RwSignal::new(false);
  // 同时写一份给 `push` 看（它读不到这个信号），见 `FRONT_LEAVING`。
  let set_leaving = move |v: bool| {
    leaving.set(v);
    FRONT_LEAVING.with(|c| c.set(v));
  };
  let timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);
  // 本轮计时的总时长与起算时刻：暂停时要靠它们算出「还剩多少」，恢复时接着这个剩余量走。
  let armed_ms: StoredValue<u64> = StoredValue::new(0);
  let armed_at: StoredValue<i64> = StoredValue::new(0);
  let left_ms: StoredValue<u64> = StoredValue::new(0);
  // 暂停来源分开记（鼠标 / 焦点）：只有两个都离开才算恢复，否则焦点还在 Toast 里、
  // 鼠标划出去一下就把倒计时重新挂上了。
  let hovered: StoredValue<bool> = StoredValue::new(false);
  let focused: StoredValue<bool> = StoredValue::new(false);
  let paused = move || hovered.get_value() || focused.get_value();
  // 退场动画播完后的「弹出队首」定时器：与 `timer` 一样需要能在队列变化时取消，
  // 否则退场期间新消息到达、`Effect` 重置 `leaving` 后，这个已排队的 pop 仍会提前出队。
  let pop_timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);

  let pop = {
    let pending = pending.clone();
    move || {
      pending.update(|v| {
        if !v.is_empty() {
          v.remove(0);
        }
      });
    }
  };

  // 触发退场：先置 leaving 播放退出动画，动画播完再 pop。加守卫避免退出期间重复触发。
  let dismiss = {
    let pop = pop.clone();
    move || {
      if !leaving.get_untracked() {
        set_leaving(true);
        let h = set_timeout_with_handle(
          pop.clone(),
          Duration::from_millis(crate::presence::exit_ms(crate::presence::ExitSpeed::Normal)),
        )
        .ok();
        pop_timer.set_value(h);
      }
    }
  };

  // 「N 毫秒后退场」的计时器：先清掉旧的再挂新的，悬停暂停 / 离开续时共用这一处。
  let arm = {
    let dismiss = dismiss.clone();
    move |ms: u64| {
      if let Some(h) = timer.get_value() {
        h.clear();
      }
      armed_ms.set_value(ms);
      armed_at.set_value(now_ms());
      left_ms.set_value(ms);
      let h = set_timeout_with_handle(dismiss.clone(), Duration::from_millis(ms)).ok();
      timer.set_value(h);
    }
  };
  // 悬停 / 聚焦期间暂停计时（WCAG 2.2.1：限时内容要能让用户有足够时间读完）；
  // 已经在退场的不理会，免得把正在消失的提示又拉回来。
  let pause = move |hover: bool| {
    let was_paused = paused();
    if hover {
      hovered.set_value(true);
    } else {
      focused.set_value(true);
    }
    if was_paused || leaving.get_untracked() {
      return;
    }
    if let Some(h) = timer.get_value() {
      h.clear();
    }
    let elapsed = (now_ms() - armed_at.get_value()).max(0) as u64;
    left_ms.set_value(armed_ms.get_value().saturating_sub(elapsed));
  };
  let resume = {
    let arm = arm.clone();
    move |hover: bool| {
      if hover {
        hovered.set_value(false);
      } else {
        focused.set_value(false);
      }
      if paused() || leaving.get_untracked() {
        return;
      }
      arm(left_ms.get_value().max(TOAST_RESUME_MS));
    }
  };

  // 只在「队首换成另一条」时重置计时：同一条消息被合并（`count` 变大）不该延长它的寿命，
  // 否则用户每多点一次，已经看到的那条就多留几秒。
  let front_id = Memo::new(move |_| front.get().map(|m| m.id));
  Effect::new({
    let arm = arm.clone();
    move |prev: Option<Option<u64>>| {
      let id = front_id.get();
      if prev == Some(id) {
        return id;
      }
      // 队首变化（新消息入场或旧消息出队）时重置退场态，让下一条从入场态重新开始；
      // 暂停来源也要清掉 —— 节点是换了一条新消息，上一条的悬停 / 焦点状态对它不成立。
      set_leaving(false);
      hovered.set_value(false);
      focused.set_value(false);
      if let Some(h) = timer.get_value() {
        h.clear();
      }
      if let Some(h) = pop_timer.get_value() {
        h.clear();
      }
      if let Some(hold) = front.with(|f| f.as_ref().map(|m| m.kind.display_ms())) {
        arm(hold);
      }
      id
    }
  });

  on_cleanup(move || {
    FRONT_LEAVING.with(|c| c.set(false));
    if let Some(Some(h)) = timer.try_get_value() {
      h.clear();
    }
    if let Some(Some(h)) = pop_timer.try_get_value() {
      h.clear();
    }
  });

  move || {
    // `dismiss` 捕获了非 `Copy` 的 `pending`，本身也不再 `Copy`；外层闭包是 `FnMut`，
    // 每次渲染都要重新 clone 一份交给事件处理器。
    let dismiss = dismiss.clone();
    let resume = resume.clone();
    front.get().map(|m| {
      let (lamp, band, glyph) = kind_accent(m.kind);
      // 现代风：三态卡片（类别色左轨 + 圆环图标 + 停留时长），与设计板 `s9-sf-toast` 一致。
      let modern = crate::kit::is_modern_at_mount();
      let kind_key = match m.kind {
        ToastKind::Success => "success",
        ToastKind::Error => "error",
        ToastKind::Info => "info",
      };

      view! {
        <Portal>
        <div
          role="status"
          aria-live="polite"
          data-slot="toast"
          data-toast-id=m.id.to_string()
          data-leaving=move || leaving.get().to_string()
          on:mouseenter=move |_| pause(true)
          on:focusin=move |_| pause(false)
          on:mouseleave={let resume = resume.clone(); move |_| resume(true)}
          // `focusout` 会在 Toast 内部换焦点时也冒泡（唯一的子控件是关闭按钮）：只在焦点
          // 真的离开这张 Toast 时才恢复计时。
          on:focusout={
            let resume = resume.clone();
            move |e: web_sys::FocusEvent| {
              if !focus_stays_inside(&e) {
                resume(false);
              }
            }
          }
          data-kind=kind_key
          class=if modern {
            // `z-[80]`（= `--md-z-top`）：要盖过 `ui::Dialog` / `.md-palette-backdrop`（70），否则在弹层里
            // 触发的提示会被弹层压在下面。
            "md-toast fixed bottom-20 right-[18px] z-[80] flex w-auto max-w-[320px] items-center lg:bottom-[18px]".to_owned()
          } else {
            format!(
              "motion-toast pxl-popover fixed bottom-20 right-4 z-[var(--z-top)] flex w-72 items-center gap-3 border-l-4 p-3 xl:bottom-4 {band}"
            )
          }
        >
          // 像素风是「电报条」：类型由同色指示灯 + 形状字符表达（成功绿 ✓、出错红 ✗、提示蓝 i），不画图标。
          {if modern {
            let mark = match m.kind {
              ToastKind::Success => {
                view! { <Icon kind=IconKind::Check class="md-toast-icon" /> }.into_any()
              }
              ToastKind::Error => {
                view! { <Icon kind=IconKind::X class="md-toast-icon" /> }.into_any()
              }
              ToastKind::Info => {
                view! { <span class="md-toast-mark-glyph">"i"</span> }.into_any()
              }
            };
            view! { <span class="md-toast-mark" aria-hidden="true">{mark}</span> }.into_any()
          } else {
            view! {
              <span class="flex shrink-0 items-center gap-1.5">
                <Led tone=lamp state=LedState::On />
                <span class="pxl-label w-3 text-center text-xs" aria-hidden="true">{glyph}</span>
              </span>
            }
              .into_any()
          }}
          // 正文单独挂 `data-slot`：像素风在它前面还有一枚装饰字符（`aria-hidden`），
          // 断言文案的一方要取正文节点，别把装饰算进 textContent。
          <div
            class=if modern {
              "md-toast-text min-w-0 flex-1"
            } else {
              "min-w-0 flex-1 text-sm"
            }
            data-slot="toast-text"
          >
            {m.text.clone()}
            // 合并次数两套皮肤都跟在正文后面、常显：现代风右侧的停留时长在悬停 / 触屏上会让位给
            // 关闭键（`opacity: 0`），把 `×N` 塞进去的话触屏上永远看不到合并了几条。
            {(m.count > 1)
              .then(|| {
                view! {
                  <span class=if modern {
                    "md-toast-count"
                  } else {
                    "ml-1 tabular-nums text-muted-foreground"
                  }>{format!("×{}", m.count)}</span>
                }
              })}
          </div>
          {modern
            .then(|| {
              let ms = m.kind.display_ms();
              let dwell = format!("{:.1}s", ms as f64 / 1000.0);
              view! { <span class="md-toast-dwell">{dwell}</span> }
            })}
          <button
            type="button"
            class=if modern {
              "md-toast-close"
            } else {
              "opacity-60 transition-opacity hover:opacity-100"
            }
            aria-label=t("learning.dismiss")
            on:click={let dismiss = dismiss.clone(); move |_| dismiss()}
          >
            <Icon kind=IconKind::X class="size-6" />
          </button>
        </div>
        </Portal>
      }
      .into_any()
    })
  }
}
