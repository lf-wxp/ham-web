//! 小工具页的现代风实现（设计板 `docs/design/modern/s9/src/pages/tools.js`）。
//!
//! 版式：页头台面读数 → 台面（300px 工位目录 + 单工位工作区）→ 工位全图 →
//! 档位图例 → 专用工作台。一次只挂当前工位，目录与全图共用筛选；窄屏目录收进
//! `ModernMenuDrawer` 抽屉。数据全部从 `TOOL_NAV` / `TOOL_GROUPS` / `TOOL_TIERS` /
//! `TOOL_WORKBENCHES`、注册表与 66 个计算器组件现算，页面不写死读数。

mod bench;
mod c2_links;
mod calculator_body;
mod deck;
mod deck_chips;
mod deck_group;
mod deck_row;
mod drawer_deck;
mod filter;
mod head;
mod map;
mod map_cell;
mod map_group;
mod page;
mod plate;
mod rigs;
mod state;
mod tier_card;
mod tier_legend;
mod tier_tag;
mod work_bay;
mod workbench;

pub(crate) use page::ModernToolsPage;
