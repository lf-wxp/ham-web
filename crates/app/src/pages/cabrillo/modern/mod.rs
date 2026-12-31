//! 竞赛 Cabrillo 日志（现代风）：按设计板 `pg_cabrillo` 落成 S9「提交台」（SUBMISSION DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `竞赛提交 / CONTEST LOG` / 派生计数 /
//! 副标题 / 范围说明 → 右栏样例 QSO 行）→ 提交台索引（5 项锚点，吸顶、窄屏横滑）→
//! 生成器（400px 表单 + 输出屏：未生成是虚线骨架 + 三步 + 来源说明，已生成是文件名 /
//! 状态灯 / 3 格读数 / 带行号与行类型着色的文本）→（首帧后）文件剖面（4 张概念卡 +
//! 16 行头信息 + 11 列 QSO 行 + END + 记分带）→（首帧后）提交动线（4 步，只有第 1 步
//! 在本页）。页头、索引与生成器在首屏同步挂载；文件剖面与提交动线在首屏以下，
//! 各包一层 `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 条概念 / 4 条要点 / 16 行头信息 / 11 列 QSO 行 / 样例读数来自
//! `ham_web_core::cabrillo`，15 个竞赛、生成器与记分来自 `ham_web_core::contest`；
//! 生成器读本机通联日志里 `CONTEST_ID` 命中的记录，换竞赛清空输出；首帧是未生成，
//! 点「生成 Cabrillo」后才出现结果。页面没有搜索 / 筛选 / 上传 / 存储 / 请求；页尾
//! 「自测 3 题」与「相关主题 3 条」由路由外壳追加，设计板专用的版式 / 数据契约 /
//! 族级参考 / 页尾外壳面板、页头签名徽标与脚注说明不进产品页。

mod anatomy_panel;
mod concept_card;
mod empty_output;
mod flow_panel;
mod flow_step;
mod form;
mod generator;
mod generator_panel;
mod head;
mod head_side;
mod header_line;
mod header_lines;
mod index;
mod jump;
mod labels;
mod output_line;
mod output_panel;
mod page;
mod qso_col;
mod qso_columns;
mod qso_zone;
mod result_output;
mod score_band;
mod sheet;
#[cfg(test)]
mod tests;

use jump::{ANATOMY_ID, GENERATE_ID, HEADER_ID, QSO_ID, SCORE_ID, SUBMIT_ID};
pub(super) use page::ModernCabrilloPage;
