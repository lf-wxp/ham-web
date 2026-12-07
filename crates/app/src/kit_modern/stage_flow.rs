//! 关卡带：一排按顺序解锁的站点（设计板 `F.flow` / `.s9-flow`）。
//!
//! 与旧的竖向关卡列表（`.md-stage-*`）是两种排法：关卡带把**顺序**画成一横行，
//! 站牌右缘有一枚指向下一站的小箭头，当前站用行动色描边，未解锁站虚线置灰。
//! 数字是站序（`01`），名称是短名（「法规」），第三行是「题量 · 信号格」。
//!
//! 零件只接收纯值（`StageFlowItem`），不读业务状态；调用方用 `Memo` 派生整组行，
//! 换题库 / 换语言时整组重建。站点数固定为一屏十几站，`collect_view` 足够 ——
//! 它不是需要分批补齐的长列表。
//!
//! 复用场景：通联路线的关卡带；任何「按顺序解锁 + 当前站高亮」的关卡 / 章节条。

use leptos::prelude::*;

use super::ModernSignalBars;
use crate::ui::TextValue;

/// 关卡带上一站的状态。**链接与状态绑在一起**：能点的站一定有地址，
/// 未解锁的站根本没有地址可填 —— 不存在「可挑战却没链接」这种矛盾组合，组件里也就不用兜底。
#[derive(Debug, Clone, PartialEq)]
pub enum StageFlowState {
  /// 前置站未通关：虚线置灰，不可点。
  Locked,
  /// 当前可挑战：行动色描边。
  Open {
    /// 进入这一站的地址。
    href: String,
  },
  /// 已通关。
  Cleared {
    /// 进入这一站的地址（可重复挑战）。
    href: String,
    /// 点亮的信号格数。
    lit: u8,
    /// 读屏用的完整说法（「3 / 3 格信号」）。
    label: String,
  },
}

/// 关卡带的一站（纯值，`PartialEq` 供调用方的 `Memo` 比较）。
#[derive(Debug, Clone, PartialEq)]
pub struct StageFlowItem {
  /// 站序（从 1 开始，显示为两位）。
  pub number: usize,
  /// 站名（已翻译的短名）。
  pub name: String,
  pub state: StageFlowState,
  /// 状态文案（已通关 / 可挑战 / 未解锁）。
  pub state_text: String,
  /// 「168 道题」这类第三行读数。
  pub meta: String,
}

/// 关卡带：`<ol>` + 每站一枚可点站牌。
#[component]
pub fn ModernStageFlow(
  /// 整组站；调用方保证顺序即解锁顺序。
  #[prop(into)]
  items: Signal<Vec<StageFlowItem>>,
  /// 路线名（`<ol>` 的无障碍名）。
  #[prop(into)]
  aria_label: Signal<String>,
) -> impl IntoView {
  view! {
    <ol class="md-stage-flow" aria-label=move || aria_label.get()>
      {move || {
        items
          .get()
          .into_iter()
          .map(|item| {
            let StageFlowItem { number, name, state, state_text, meta } = item;
            let (state_attr, href, stars) = match state {
              StageFlowState::Locked => ("locked", None, None),
              StageFlowState::Open { href } => ("open", Some(href), None),
              StageFlowState::Cleared { href, lit, label } => {
                ("cleared", Some(href), Some((lit, label)))
              }
            };
            let step = view! {
              <span class="md-stage-flow-label">{format!("{number:02} {name}")}</span>
              <span class="md-stage-flow-state">{state_text}</span>
              <span class="md-stage-flow-meta">
                {meta}
                {stars
                  .map(|(lit, label)| {
                    view! {
                      " · "
                      <ModernSignalBars lit=Signal::stored(lit) label=TextValue::from(label) />
                    }
                  })}
              </span>
            };
            // 未解锁是原生 disabled 按钮（不进焦点链、读屏念「不可用」），其余是真链接。
            let Some(href) = href else {
              return view! {
                <li>
                  <button
                    type="button"
                    class="md-stage-flow-step"
                    data-state=state_attr
                    disabled
                  >
                    {step}
                  </button>
                </li>
              }
              .into_any();
            };
            view! {
              <li>
                <a
                  class="md-stage-flow-step"
                  data-state=state_attr
                  href=href
                  aria-current=(state_attr == "open").then_some("step")
                >
                  {step}
                </a>
              </li>
            }
            .into_any()
          })
          .collect_view()
      }}
    </ol>
  }
}
