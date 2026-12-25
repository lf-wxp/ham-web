//! 基础 UI 组件：像素风（Pixel Art）控件库。外观由 `style/pixel/controls.css` 的 `px-*` 类提供，
//! 组件 API 沿用 shadcn/ui 的 props 约定（`variant` / `size` / 受控 `value` + `on_change`）。
//!
//! 本目录是**全站表单控件的唯一来源**：页面里不应再直接写 `<input>` / `<select>` /
//! `<textarea>` / `<input type="range">` 等原生元素，统一用这里的组件，颜色、圆角、
//! 间距、字体与 hover / focus / disabled / error 状态反馈才能始终一致。
//!
//! > **写代码前先读 `docs/ui/pixel.md`**：那是使用规范（决策表「要什么用哪个」、
//! > prop 约定、无障碍与多语言要求、常见坑、验收清单）；本文件与 `src/ui/README.md`
//! > 是组件清单与示例。改动本目录时也要同步更新那两份文档。
//!
//! # 组件清单
//!
//! | 组件 | 替代的原生写法 | 说明 |
//! |---|---|---|
//! | [`Button`] | `<button class=button_class(…)>` | [`button_class`] 的组件化封装 |
//! | [`ButtonLink`] | `<a href class=button_class(…)>`（跳转用） | 元素仍是链接（中键新开 / 右键复制地址），外观同 [`Button`] |
//! | [`BarMeter`] | 手写的 `md-bar-track` + `md-bar-fill` / `h-2 bg-muted` + `style=width` | 横向**度量**细条（占比、热度、通过率）；完成度用 [`Progress`] |
//! | [`Badge`] | `<span>` 小号状态标签 | 只读徽标（`REG` / `S9 PASS` 这类），不参与筛选 |
//! | [`Input`] | `<input>`（text / search / password / email / tel / url；日期与时间见下两行） | 支持前缀、后缀、一键清除、回车回调 |
//! | [`NumberField`] | `<input type="number">` | 数值录入 + 可选加减步进；负数 / 要保留半截输入时用 `kind=NumberKind::Decimal` |
//! | [`Textarea`] | `<textarea>` | 支持随内容自动增高 |
//! | [`Select`] + [`SelectItem`] / [`SelectGroup`] | `<select>`（选项需富文本展示时） | 弹层式单选，对应 Radix Select（选项带徽章 / 两行文字时用，目前只有题库版本选择器）。**全站唯一的下拉引擎**（键盘 / 焦点 / ARIA / 箭头动画都在这里） |
//! | [`SimpleSelect`] | `<select>`（选项固定的筛选器） | `Select` 的数据式封装（传 `Vec` 或 `Signal<Vec<SelectOption>>`），自己没有交互逻辑；选项只是文字时用它（语言切换也是） |
//! | [`DatePicker`] | `<input type="date">` | 弹层日历，样式同 [`Select`] |
//! | [`TimePicker`] | `<input type="time">` | 弹层双列（时 / 分），样式同 [`Select`] |
//! | [`Checkbox`] | `<input type="checkbox">`（表单项） | 对应 Radix Checkbox |
//! | [`Switch`] | `<input type="checkbox">`（切换即生效的设置） | 对应 Radix Switch |
//! | [`RadioGroup`] + [`RadioGroupItem`] | `<input type="radio">` | 对应 Radix RadioGroup |
//! | [`Slider`] | `<input type="range">` | 轨道 / 滑块自绘，进度用 CSS 变量 |
//! | [`Knob`] | `<input type="range">`（面板上的调谐量：音调 / 音量 / 增益） | 像素风是旋钮（`role="slider"`），现代风渲染同参数的 [`Slider`] |
//! | [`ChipGroup`] + [`Chip`] | 手写的分段选择胶囊 | 互斥选择，比 [`RadioGroup`] 紧凑，适合工具条 |
//! | [`ChipToggle`] | 手写的筛选 chip 开关 | `aria-pressed` 语义，允许一个都不选 |
//! | [`ChipTag`] | 手写的可关闭标签 | 已选中的筛选项 / 关键词，右侧带删除键（根元素是 `<span>`，按钮不能套按钮） |
//! | [`Directory`] + [`DirectoryGroup`] / [`DirectoryItem`] / [`DirectorySubItem`] | 手写的侧栏 / 抽屉目录行 | 可展开分组 + 色点 + 计数 + 当前项。侧栏、窄屏抽屉、工具目录都用这一族，不再另写列表按钮 |
//! | [`Tabs`] + [`TabsList`] / [`TabsTrigger`] / [`TabsPanel`] | 手写 `role="tablist"` + `if` 藏显面板 | **视图切换**（下面换一块）；筛选用 [`ChipGroup`] |
//! | [`FileInput`] | 隐藏 `<input type="file">` + 触发按钮 | 按钮外观走 [`button_class`] |
//! | [`FileDropZone`] | 手写的 `<label for>` + 隐藏 input 拖放区 | 整块可点击、可拖放（上传解码类页面用） |
//! | [`FileRow`] | 手写的上传文件行 | 文件名 / 大小 / 进度 / 状态（上传中、完成、失败可重试），进度与状态由调用方给出 |
//! | [`Field`] | 手写的 `label + 控件 + 提示` 排版 | 标签 / 说明 / 错误文案统一 |
//! | [`Label`] | `<label>` | 单独使用时（如 Checkbox 旁） |
//! | [`Dialog`] / [`Sheet`] 及配套 | — | 模态与抽屉 |
//! | [`Popover`] | 手写的触发器 + 浮层 | 轻量浮层（说明 / 快捷操作），不依赖 [`Select`] 的选项引擎；开合与外观复用 [`popover`] 基座 |
//! | [`Progress`] | — | 进度条 |
//! | [`Separator`] | `<hr>` | 分割线 |
//! | [`Stat`] | — | 统计卡片 |
//!
//! # 通用约定
//!
//! - **受控值**：所有输入组件都是受控的 —— `value` 只读、`on_change` 只写。这样调用方
//!   可以在 `on_change` 里做校验 / 格式化后决定是否回写。
//! - **尺寸**：输入类用 [`ControlSize`]（`Sm` / `Default` / `Lg`），按钮用 [`Size`]。
//! - **错误态**：`invalid` 为真时输出 `aria-invalid="true"`，由 Tailwind 的
//!   `aria-invalid:` 变体切换到 `destructive` 描边；常态不输出该属性。
//! - **类名覆盖**：`class` 会经 [`cn`] 与默认类名合并，后写胜出，可安全覆盖 `w-*`、`h-*` 等。
//! - **无障碍**：无可见标签时务必传 `aria_label`。
//! - **文件组织**：一个组件一个文件（整个仓库都这样，业务组件也一样）；一族多组件
//!   （`Dialog` + 它的部件、`RadioGroup` + `RadioGroupItem`、`ChipGroup` + `Chip` +
//!   `ChipToggle`）用文件夹模块 —— `mod.rs` 只放模块文档 + `mod` 声明 + `pub use`，
//!   共享的样式 token / context 放 `shared.rs`。
//!   文件名不能与父目录同名（`chip/chip.rs` 会被 Rust 拒绝，用 `chip_item.rs`）。
//!
//! # 使用示例
//!
//! ```text
//! use leptos::prelude::*;
//! use crate::ui::{ControlSize, Field, Input, InputType, SimpleSelect, NumberField, SelectOption};
//!
//! let kw = RwSignal::new(String::new());
//! let band = RwSignal::new(String::new());
//! let count = RwSignal::new(String::from("32"));
//!
//! view! {
//!   <Field label="搜索题目" r#for="kw">
//!     <Input
//!       id="kw"
//!       value=kw
//!       on_change=Callback::new(move |v| kw.set(v))
//!       kind=InputType::Search
//!       size=ControlSize::Sm
//!       clearable=true
//!       placeholder="输入题干关键词"
//!     />
//!   </Field>
//!
//!   <SimpleSelect
//!     value=band
//!     on_change=Callback::new(move |v| band.set(v))
//!     options=vec![
//!       SelectOption::new("20m", "20 米"),
//!       SelectOption::new("40m", "40 米"),
//!     ]
//!     placeholder="全部波段"
//!     size=ControlSize::Sm
//!     aria_label="波段筛选"
//!   />
//!
//!   <NumberField value=count on_change=Callback::new(move |v| count.set(v)) min=0.0 max=300.0 step=1.0 />
//! }
//! ```
//!
//! 更完整的对照表与迁移步骤见 `src/ui/README.md`。

mod badge;
mod bar_meter;
mod button;
mod button_decor;
mod button_link;
mod checkbox;
mod chip;
mod close_button;
mod confirm;
mod control;
mod date_picker;
mod dialog;
mod directory;
mod field;
mod file_drop_zone;
mod file_input;
mod file_row;
mod input;
pub(crate) mod intl;
mod knob;
mod label;
mod led;
mod mobile_nav_drawer;
mod number_field;
mod pagination;
pub(crate) mod popover;
mod popover_component;
mod progress;
mod radio;
mod readout;
mod scrollbar;
mod select;
mod separator;
mod simple_select;
mod slider;
mod stat;
mod switch;
mod table;
mod tabs;
mod textarea;
mod time_picker;
mod toast;
mod tooltip;

pub use badge::{Badge, BadgeTone};
pub use bar_meter::{BarMeter, BarSize};
pub use button::{Button, ButtonKind};
pub use button_link::ButtonLink;
pub use checkbox::Checkbox;
pub use chip::{Chip, ChipGroup, ChipTag, ChipToggle};
pub use close_button::CloseButton;
pub use confirm::{ConfirmRoot, ConfirmTone, confirm};
pub use control::{ControlSize, TextValue, control_class};
pub use date_picker::DatePicker;
pub use dialog::{
  Dialog, DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Sheet,
};
pub use directory::{Directory, DirectoryGroup, DirectoryItem, DirectorySubItem};
pub use field::{Field, ValidateOn};
pub use file_drop_zone::FileDropZone;
pub use file_input::FileInput;
pub use file_row::{FileRow, FileRowState};
pub use input::{Input, InputType};
pub use knob::Knob;
pub use label::Label;
pub use led::{Led, LedState, LedTone};
pub use mobile_nav_drawer::MobileNavDrawer;
pub use number_field::{NumberField, NumberKind};
pub use pagination::Pagination;
pub use popover_component::Popover;
pub use progress::{Progress, ProgressTone};
pub use radio::{RadioGroup, RadioGroupItem};
pub use readout::{Readout, ReadoutTone};
pub use scrollbar::ScrollBar;
pub(crate) use scrollbar::bottom_inset;
pub use select::{Select, SelectGroup, SelectItem};
pub use separator::Separator;
pub use simple_select::{SelectOption, SimpleSelect};
pub use slider::Slider;
pub use stat::Stat;
pub use switch::Switch;
pub use table::{
  ScrollRegion, SortOrder, Table, TableBody, TableCell, TableDensity, TableEmpty, TableHead,
  TableHeader, TableReflow, TableRow,
};
pub use tabs::{Tabs, TabsList, TabsPanel, TabsTrigger};
pub use textarea::Textarea;
pub use time_picker::TimePicker;
pub use toast::{ToastKind, ToastRoot, push, push_error, push_info, push_success};
pub use tooltip::Tooltip;
pub(crate) use tooltip::setup_tooltip_popup;

use crate::cn::cn;

/// 按钮样式。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Variant {
  #[default]
  Default,
  Destructive,
  Outline,
  Secondary,
  Ghost,
  /// 文字按钮：透明底、无边框与投影，悬停只换文字色（句内「编辑 / 删除」这类）。
  /// 要悬停变红就在调用点补 `class="hover:text-hp-text"`（工具类优先级更高）。
  Text,
}

/// 按钮尺寸。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Size {
  #[default]
  Default,
  Sm,
  /// 紧凑 `h-6`（24px）：表格行内 / 工具条上的**纯文本**小按钮。
  /// 图标按钮走 [`Size::IconSm`] —— 24px 的图标会撑满这个高度。
  Xs,
  /// 大号 `h-12`：落地页主操作（首页 Hero 的三个入口）。更大的字号与内边距
  /// 让它在版面里明显是「主角」；表单与工具栏里不要用。（全站零圆角，这里不再提「更大的圆角」。）
  Lg,
  /// 图标按钮 `size-10`（40px）。
  Icon,
  /// 小图标按钮 `size-6`（24px）：像素图标是 24px 网格，1:1 正好撑满。
  IconSm,
  /// 更小的图标按钮（现代风 24×24）：仪表条这类紧凑位置的图标键（如练习顶栏的收藏）。
  /// 24 是 WCAG 2.5.8 的触控下限，不要再往下收。像素风的图标是 24px 网格，
  /// 与 `IconSm` 同档（再小会裁掉点阵边缘）。
  IconXs,
  /// 设计板的小按钮档（30px / 12px 字）：练习底栏的 ghost 翻页、SCAN 这类紧凑操作。
  /// 像素风的按钮网格是 4px 的倍数，30 不在网格上 —— 走 32px 的 `h-8` 档。
  Compact,
}

// 外观全部在 `style/pixel/controls.css` 的 `.pxl-btn*`：凸起 → 悬停上浮 2px → 按下沉 2px。
// 这里只拼类名，不再写一长串工具类 —— 手感涉及位移、阴影、内高光同时变化，放在 CSS 里才不会漏。
// 图标尺寸：像素图标是 24px 网格，`size-6` 是 1:1，其余尺寸会有轻微抗锯齿（见 surfaces.css）。
const BUTTON_BASE: &str = "pxl-btn [&_svg:not([class*='size-'])]:size-6";

/// 生成按钮类名。
///
/// 悬停上浮 2px（投影拉长，不再用 `brightness()` 提亮），按下下沉 2px、投影消失、
/// 内高光翻转成内阴影；
/// 禁用态是抖动网点遮罩而不是半透明。
pub fn button_class(variant: Variant, size: Size, extra: &str) -> String {
  // 现代风：按钮换成 `md-btn` 体系。高度/内距/字号取控件 token，与输入框、下拉同高
  // （原来 `.pxl-btn` 是 32 高、`.md-btn` 是 40 高，同一行里会一大一小）。
  if crate::kit::is_modern_at_mount() {
    let v = match variant {
      Variant::Default => "md-btn-accent",
      Variant::Destructive => "md-btn-danger",
      Variant::Outline => "md-btn-line",
      Variant::Secondary => "md-btn-quiet",
      Variant::Ghost => "md-btn-ghost",
      Variant::Text => "md-btn-text",
    };
    let s = match size {
      Size::Default => "",
      Size::Sm => "md-btn-sm",
      Size::Xs => "md-btn-xs",
      Size::Lg => "md-btn-lg",
      Size::Icon => "md-btn-icon",
      Size::IconSm => "md-btn-icon md-btn-xs",
      Size::IconXs => "md-btn-icon md-btn-2xs",
      Size::Compact => "md-btn-compact",
    };
    return cn(&["md-btn", v, s, extra]);
  }
  let v = match variant {
    Variant::Default => "pxl-btn-primary",
    Variant::Destructive => "pxl-btn-destructive",
    Variant::Outline => "pxl-btn-outline",
    Variant::Secondary => "pxl-btn-secondary",
    Variant::Ghost => "pxl-btn-ghost",
    Variant::Text => "pxl-btn-text",
  };
  // 高度取 4px 的倍数；按钮文字是 12px 点阵，上下留白按 4px 网格算。
  let s = match size {
    Size::Default => "h-10 px-4 has-[>svg]:px-3",
    Size::Sm => "h-8 gap-1.5 px-3 has-[>svg]:px-2",
    // `pxl-btn-tight`：粗指针（触屏）下由 `controls.css` 抬到 32px —— 24px 只是
    // WCAG 2.5.8 的下限，手机上点不准（见 `docs/ui/pixel.md` §2 规则 2）。
    Size::Xs => "pxl-btn-tight h-6 gap-1 px-2 text-xs",
    Size::Lg => "h-12 px-6 text-base has-[>svg]:px-4",
    Size::Icon => "size-10 px-0",
    Size::IconSm => "pxl-btn-tight size-6 px-0",
    // 像素图标是 24px 网格，没有比 `IconSm` 更小的一档：与它同尺寸。
    Size::IconXs => "pxl-btn-tight size-6 px-0",
    // 像素按钮在 4px 网格上，30 不在网格里：与 `Sm` 同为 32px。
    Size::Compact => "h-8 gap-1.5 px-3",
  };
  cn(&[BUTTON_BASE, v, s, extra])
}

/// 徽标样式。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum BadgeVariant {
  #[default]
  Default,
  Secondary,
  Outline,
}

/// 徽标皮肤：现代风 `md-badge`（1px 描边胶囊），像素风 `pxl-badge`（墨框 + 硬投影）。
#[must_use]
pub fn badge_skin() -> &'static str {
  if crate::kit::is_modern_at_mount() {
    "md-badge"
  } else {
    "pxl-badge"
  }
}

/// 生成徽标类名。
pub fn badge_class(variant: BadgeVariant, extra: &str) -> String {
  // 旧三档名字只做转发：颜色只在 `badge_classes` 里写一次。
  let tone = match variant {
    BadgeVariant::Default => badge::BadgeTone::Accent,
    BadgeVariant::Secondary => badge::BadgeTone::Blue,
    BadgeVariant::Outline => badge::BadgeTone::Neutral,
  };
  badge_classes(tone, extra)
}

/// 徽标类名的唯一映射。组件 [`Badge`] 与 `badge_class` / `kit::tag_class` 都走这里。
pub fn badge_classes(tone: badge::BadgeTone, extra: &str) -> String {
  let tone_class = if crate::kit::is_modern_at_mount() {
    match tone {
      badge::BadgeTone::Neutral => "",
      badge::BadgeTone::Accent => "md-badge-accent",
      badge::BadgeTone::Blue => "md-badge-blue",
      badge::BadgeTone::Green => "md-badge-green",
      badge::BadgeTone::Danger => "md-badge-danger",
      badge::BadgeTone::Warn => "md-badge-warn",
    }
  } else {
    match tone {
      badge::BadgeTone::Neutral => {
        "bg-card text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground"
      }
      badge::BadgeTone::Accent => "bg-primary text-primary-foreground",
      badge::BadgeTone::Blue => "bg-secondary text-secondary-foreground",
      badge::BadgeTone::Green => "border-win-text text-win-text",
      badge::BadgeTone::Danger => "border-hp-text text-hp-text",
      badge::BadgeTone::Warn => "border-gold-text text-gold-text",
    }
  };
  cn(&[
    badge_skin(),
    "[&>svg]:size-4 [&>svg]:pointer-events-none",
    tone_class,
    extra,
  ])
}

/// 卡片容器类名：像素「窗口面板」。
///
/// 描边 / 内高光 / 硬偏移投影在 `.pxl-window`。存量手写的 `rounded-xl border bg-card` 卡片
/// 靠 `style/pixel/surfaces.css` 的兜底规则统一加粗描边，两条路径视觉一致。
pub fn card_class(extra: &str) -> String {
  if crate::kit::is_modern_at_mount() {
    return cn(&["md-panel flex flex-col gap-6 py-6 mb-[24px]", extra]);
  }
  cn(&["pxl-window flex flex-col gap-6 py-6 mb-[24px]", extra])
}

/// 平卡（L1）：只有 2px 墨框，没有投影与内高光。
///
/// 全站卡片分三级，**一页里只让「当前任务块」用 L2**（`card_class` / `pxl-window`），
/// 其余次要块用平卡 —— 368 处手写卡片、29 处窗口时，所有块同重量会让页面没有落点。
/// 目录这类「一眼要看」的单块才升到 L2；成排的统计格（`Stat`）是平卡：四五个并排的窗口同样没有落点。
pub fn flat_card_class(extra: &str) -> String {
  if crate::kit::is_modern_at_mount() {
    return cn(&["md-panel flex flex-col gap-6 py-6 mb-[24px]", extra]);
  }
  cn(&[
    "pxl-card border bg-card flex flex-col gap-6 py-6 mb-[24px]",
    extra,
  ])
}

/// 卡片头部类名。
pub const CARD_HEADER: &str = "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6";

/// 卡片标题类名。
///
/// 走 `pxl-label`（Silkscreen + 18px）而不是 `pxl-title` + `text-sm`：点阵字体没有粗体，
/// 12px 的标题会比 18px 的正文还小，卡片就只剩「一片平字」。`pxl-title`（Press Start 2P）
/// 留给页级标题与大号读数，区段标题统一用 label 体。
pub fn card_title_class(extra: &str) -> String {
  if crate::kit::is_modern_at_mount() {
    return cn(&["md-card-title", extra]);
  }
  cn(&["pxl-label text-base leading-none", extra])
}

/// 卡片内容类名。
pub fn card_content_class(extra: &str) -> String {
  cn(&["px-6", extra])
}

/// 表单标签类名。
pub fn label_class(extra: &str) -> String {
  cn(&[
    "flex items-center gap-2 text-sm leading-none select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
    extra,
  ])
}
