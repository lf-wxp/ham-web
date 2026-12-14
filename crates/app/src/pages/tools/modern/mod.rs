//! 小工具页的现代风实现（设计板 `docs/design/modern/s9/src/pages/tools.js`）。
//!
//! 版式：页头 → 通栏工具索引（搜索 + 分组胶囊 + 五组对照表）→ 通栏四档面板
//! → 五段计算器 → C2 工作台入口。桌面端**没有左侧固定导航**；窄屏把目录收进
//! 右下角悬浮菜单的抽屉。
//!
//! 数据：工具总数 / 分组数量 / 档位数量 / 独立工具路由数全部从 `TOOL_NAV`、`TOOL_GROUPS`、
//! `TOOL_TIERS`、`TOOL_WORKBENCHES` 与注册表现算，页面不写死读数；计算器本身仍是
//! `crates/core` 的纯函数结果与用户输入。

mod filter;
mod filter_bar;
mod group_sections;
mod index_panel;
mod links;
mod overview_panel;
mod page;
mod tiers_panel;
mod workbenches;

pub(crate) use page::ModernToolsPage;
