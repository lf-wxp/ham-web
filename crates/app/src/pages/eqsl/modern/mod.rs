//! 电子 QSL（现代风）：按设计板 `pg_eqsl` 落成 S9「确认链路台」（CONFIRMATION DESK）。
//!
//! 版式：页头（眉标 `OPERATING / QSL CONFIRMATION` / 30px 标题 / 副标题 / 范围说明 /
//! 四枚派生计数标签 `4 服务 · 6 步链路 · 5 字段 · 8 条说明`）→ 四格读数 → 01 服务分诊
//! （四行：编号 + 服务 + 类型 + 角色标签 + 说明）→ 02 六拍链路（3×2 步骤卡 + 两条边界
//! 标签）→ 03 Station 填单（七列中的 7fr 栏：5 行填单 + 复制按钮 + 未填全空态）+
//! 04 边界账本（5fr 栏：A 5 条 + B 3 条编号账本）。页头、四格读数与 01 在首屏同步挂载；
//! 02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 服务 + 6 步 + 5 条边界 + 3 条要点共 18 段原文来自 `ham_web_core::eqsl`，
//! 编号、角色标签、归属标签与字段来源由 core 元数据派生，中文原文经 `kt_tracked` 走知识库
//! 词典；Station Location 五字段由 `lotw_station_fields(active_station())` 现算，未填全时
//! 只给提示与 `/log` 入口。页面没有搜索 / 筛选 / 排序 / 请求；唯一交互是复制五项。
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名徽标与设计期脚注
//! 不进产品页；页尾自测与相关主题仍由路由外壳追加。

mod field_row;
mod head;
mod labels;
mod ledger_col;
mod ledger_item;
mod ledger_panel;
mod page;
mod readout;
mod service_row;
mod services_panel;
mod station_panel;
mod step_card;
mod steps_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernEqslPage;
