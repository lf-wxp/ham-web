//! EME 月面反射（像素风）：保留旧版「计划器卡 + 核心概念 + 三列表格 + 操作要点」。
//!
//! 现代风按设计板 `eme` 落成 S9「地月地链路台」（`modern/`），两套视图共用
//! `ham_web_core::eme` / `eme_plan` 的原文与计算。

mod page;
mod planner;
mod window_list;

pub(super) use page::PixelEmePage;
