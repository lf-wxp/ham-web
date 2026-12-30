//! 卫星通联操作（现代风）：按设计板 `pg_sat_operation` 落成 S9「过境通联台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `SAT OPERATION` + 5 组派生计数
//! `6 步 · 5 条 · 4 条 · 4 条 · 30 段文字` / 副标题「FM 中继与线性转发器的完整 QSO 流程」/
//! 导语 / 四拍读法索引 / `SCOPE` 范围说明 + 360px 过境窗：AOS → TCA → LOS 弧线 + 4 段相位条）
//! → 航前条（唯一外链 `/satellites`）→ 5 项读数 → 01 FM 卫星通联步骤（相位条 + 6 张步骤卡）
//! → 02 线性转发器 · 边带倒置（镜像条 + 2 模式卡 + 3 规则卡）→ 03 多普勒补偿（方向屏 +
//! 4 张要点卡）→ 04 通联格式与礼仪（2 × 2 纪律卡）。
//!
//! 数据口径：6 步 × 2 + 5 倒置 × 2 + 4 多普勒 + 4 礼仪 = 30 段原文来自
//! `ham_web_core::sat_operation`，相位、编号、摘词、色相与短标签由 core 元数据派生，
//! 不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，
//! 唯一链接是航前条的 `/satellites`；页尾没有自测 / 相关主题（外壳未登记）；设计板专用的
//! 状态 / 版式 / 数据契约 / 改版 / 族级参考 / 页尾面板、页头签名徽标与脚注说明不进产品页。

mod chips;
mod doppler_card;
mod doppler_panel;
mod doppler_scope;
mod doppler_svg;
mod etiquette_card;
mod etiquette_panel;
mod glyph;
mod head;
mod invert_panel;
mod labels;
mod mirror_figure;
mod mirror_svg;
mod mode_card;
mod page;
mod pass_card;
mod pass_svg;
mod phase_bar;
mod preflight;
mod readout;
mod rule_card;
mod step_card;
mod steps_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernSatOperationPage;
