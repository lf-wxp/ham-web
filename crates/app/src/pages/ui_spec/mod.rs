//! `/ui-spec`：UI 设计规范展示页（两套皮肤各有一份七板块规范）。
//!
//! 七个板块各占一个文件（一文件一组件），静态数据表集中在 `spec_data.rs` 里，
//! 那里面没有返回视图的函数。展示用的控件全部取 `crate::ui`，不在页面里重画一套。
//! 「通用组件」板块再用一层子标签对齐设计板的组件板：表单输入 / 选择器 / 表格布局 / 导航 / 只读展示 / 弹层反馈 / 状态矩阵，另留电台面板与占位状态。

mod action_gallery;
mod advanced_input_gallery;
mod button_gallery;
mod colors_section;
mod component_index;
mod components_section;
mod data_gallery;
mod display_gallery;
mod feedback_gallery;
mod form_gallery;
mod icons_section;
mod kit_overview;
mod layout_gallery;
mod matrix_gallery;
mod modern;
mod motion_section;
mod navigation_gallery;
mod overlay_gallery;
mod overview_section;
mod placeholder_gallery;
mod radio_gallery;
mod selection_gallery;
mod shell_gallery;
mod spec_data;
mod states_section;
mod typography_section;
mod ui_spec_page;

pub use ui_spec_page::UiSpecPage;
