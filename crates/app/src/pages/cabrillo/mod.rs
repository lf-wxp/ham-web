//! 竞赛 Cabrillo 日志（`/cabrillo`）：Cabrillo 格式速查与从本地通联日志生成 `.cbr`。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_cabrillo` 落成 S9「提交台」
//! （SUBMISSION DESK，`modern/`：页头 + 提交台索引 + 生成器（表单 + 输出屏）→
//! 文件剖面（4 概念 / 16 行头信息 / 11 列 QSO 行 / 记分）→ 提交动线）；
//! 像素风保留旧版「页头 + 格式结构 / 提交要点两张卡 + 生成器」（`pixel/`）。
//! 两套共用 `ham_web_core::cabrillo` 的概念 / 要点 / 头信息模板 / QSO 列 / 样例读数与
//! `ham_web_core::contest` 的 15 个竞赛与生成器；页面渲染 core 中文原文，译文词典在
//! 派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod page;
mod pixel;

pub use page::CabrilloPage;
