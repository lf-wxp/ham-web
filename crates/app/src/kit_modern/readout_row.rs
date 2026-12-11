//! 读数行（设计板 `.s9-nec-glance` / `.s9-nec-readouts`）：一排「标签 / 数值 / 单位」格。
//!
//! 数值与单位分开两格，窄屏只会在格与格之间换行，不会把「43 − j4.2」与「Ω」拆到两行；
//! 每格左侧一条细竖线把同一把尺子上的刻度分开（第一格没有）。
//!
//! 两种形态：
//! - 默认（面板读数）：格与格之间有竖线，用于「馈电与匹配 / 效率与损耗」这类面板；
//! - `plain`（图表标注）：去掉竖线与内距、上方一条分隔线，用于方向图下方的角度读数条。
//!
//! 列数由 `cols` / `narrow_cols` 决定（内联成 CSS 变量）：求解条的 6 格在 <720 变 3 格，
//! 面板的 2 格保持 2 格；不按档位各写一条类名。
//!
//! 读数带（`band`）另有轻重档 `emphasis`（主 40px / 次 24px）与每格的 `extra` 插槽
//! （正确率量条、空态说明）—— 报告页的「3 主 + 3 次」就是两排带 + 两种档位。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 一格读数的语气：读数本身也是状态的一部分（「已消除」绿、「可排查」橙）。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ReadoutCellTone {
  #[default]
  Normal,
  /// 行动 / 需要注意的读数（橙字）。
  Accent,
  /// 已完成的读数（绿字）。
  Green,
}

impl ReadoutCellTone {
  /// `data-tone` 的取值；默认档不输出属性（CSS 只认 `accent` / `green`）。
  const fn attr(self) -> Option<&'static str> {
    match self {
      Self::Normal => None,
      Self::Accent => Some("accent"),
      Self::Green => Some("green"),
    }
  }
}

/// 读数带里一格的轻重档：报告 / 看板的主读数 40px，主读数之后的存量读数 24px；
/// 不传时沿用读数行的默认字号。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ReadoutEmphasis {
  #[default]
  Default,
  /// 主读数：报告 / 看板第一眼里要读到的三个数（40px 等宽）。
  Primary,
  /// 次读数：主读数之后的存量读数（24px 等宽）。
  Secondary,
}

impl ReadoutEmphasis {
  /// `data-emphasis` 的取值；默认档不输出属性（CSS 只认 `primary` / `secondary`）。
  const fn attr(self) -> Option<&'static str> {
    match self {
      Self::Default => None,
      Self::Primary => Some("primary"),
      Self::Secondary => Some("secondary"),
    }
  }
}

/// 一格读数。
#[derive(Clone)]
pub struct ReadoutItem {
  pub label: TextValue,
  pub value: TextValue,
  pub unit: TextValue,
  /// 峰值所在的格：数值转行动色（设计板 `.is-peak`）。
  pub peak: bool,
  /// 读数语气（默认中性；`peak` 与 `Accent` 同色，二选一即可）。
  pub tone: ReadoutCellTone,
  /// 稳定钩子（`data-kpi`）：e2e 按读数定位，不依赖标签文案或父节点文本。
  pub kpi: Option<String>,
  /// 数值下方的附加内容（量条 / 刻度 / 一句空态说明）：正确率这类
  /// 「文字是主通道、图形是辅助」的读数把图形放这里，与数值同格。
  /// `ViewFn` 每次渲染执行一次，不是缓存：要跟随数据变化的内容在里面自己读信号。
  pub extra: Option<ViewFn>,
}

impl ReadoutItem {
  /// 建一格读数（标签 / 数值 / 单位都接受静态串或信号）。
  pub fn new(
    label: impl Into<TextValue>,
    value: impl Into<TextValue>,
    unit: impl Into<TextValue>,
  ) -> Self {
    Self {
      label: label.into(),
      value: value.into(),
      unit: unit.into(),
      peak: false,
      tone: ReadoutCellTone::Normal,
      kpi: None,
      extra: None,
    }
  }

  /// 给这一格挂稳定钩子（`data-kpi="answered"`）。
  #[must_use]
  pub fn kpi(mut self, key: &str) -> Self {
    self.kpi = Some(key.to_owned());
    self
  }

  /// 数值下方补一段附加内容（量条 / 刻度 / 空态说明）。
  #[must_use]
  pub fn extra(mut self, extra: ViewFn) -> Self {
    self.extra = Some(extra);
    self
  }

  /// 按条件标成峰值格。
  #[must_use]
  pub const fn peak_if(mut self, peak: bool) -> Self {
    self.peak = peak;
    self
  }

  /// 设置读数语气。
  #[must_use]
  pub const fn tone(mut self, tone: ReadoutCellTone) -> Self {
    self.tone = tone;
    self
  }
}

/// 一排读数格。
#[component]
pub fn ModernReadoutRow(
  items: Vec<ReadoutItem>,
  /// 宽屏列数（默认 2）。
  #[prop(optional)]
  cols: Option<usize>,
  /// 窄屏（<720）列数；不传沿用 `cols`。
  #[prop(optional)]
  narrow_cols: Option<usize>,
  /// 图表标注形态：无竖线 / 无内距 / 上方一条分隔线。
  #[prop(optional)]
  plain: bool,
  /// 面板读数形态（设计板 `.s9-ds-readout`）：每格 2px 行动色左轨 + 内凹底色。
  /// 求解条用默认（细竖线、无底色）；方向图下的角度读数用 `plain`。
  #[prop(optional)]
  plate: bool,
  /// 密集档（求解条）：数值 15–16px，给 3 列窄屏留出余量；面板读数仍用 17px。
  #[prop(optional)]
  dense: bool,
  /// 大号面板读数（设计板 `F.readout` 的 `size: 26`）：数值 26px 等宽，
  /// 用于「一眼看清规模」的仪表盘读数（图鉴的活跃 / 已消除 / 可排查）。
  #[prop(optional)]
  large: bool,
  /// 等权读数带（设计板 `.s9-weekly-kpi`）：格间不留空隙，只靠 1px 竖线分格，
  /// 整条读数带上下各一条分隔线。与 `large` 一起用时数值取 34px（窄屏 28px）。
  #[prop(optional)]
  band: bool,
  /// 窄屏时最后一格跨满整行：`narrow_cols = 2` 的 5 格读数带排成 2 + 2 + 1。
  #[prop(optional)]
  span_last: bool,
  /// 读数带的轻重档：`Primary` 40px（报告主读数）、`Secondary` 24px（存量读数）。
  /// 只在 `band` 下生效；其它形态保持各自既有字号。
  #[prop(optional)]
  emphasis: ReadoutEmphasis,
) -> impl IntoView {
  let cols = cols.unwrap_or(2).max(1);
  let narrow = narrow_cols.unwrap_or(cols).max(1);
  view! {
    <div
      class="md-readout-row"
      data-plain=plain.to_string()
      data-dense=dense.to_string()
      data-large=large.then_some("true")
      data-band=band.then_some("true")
      data-emphasis=emphasis.attr()
      data-span-last=span_last.then_some("true")
      data-cols=cols.to_string()
      data-narrow-cols=narrow.to_string()
      data-plate=plate.to_string()
      style=format!("--cols:{cols};--narrow-cols:{narrow}")
    >
      {items
        .into_iter()
        .map(|item| {
          let ReadoutItem {
            label,
            value,
            unit,
            peak,
            tone,
            kpi,
            extra,
          } = item;
          view! {
            <div
              class="md-readout-row-cell"
              data-peak=peak.then_some("true")
              data-tone=tone.attr()
              data-kpi=kpi
            >
              <span class="md-label">{move || label.get()}</span>
              <span class="md-readout-row-main">
                <span class="md-readout-row-value" data-readout-value>
                  {move || value.get()}
                </span>
                <i class="md-readout-row-unit">{move || unit.get()}</i>
              </span>
              {extra.map(|extra| view! { <div class="md-readout-row-extra">{extra.run()}</div> })}
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
