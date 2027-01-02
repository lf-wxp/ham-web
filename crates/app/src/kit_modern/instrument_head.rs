//! 仪器页页头（设计板页头行的仪器版）：眉标 + 30px 标题 + 等宽后缀 + 派生计数 +
//! 副标题 + 范围说明 + 右侧监看 / 读数。
//!
//! 全站 76 张现代风仪器页（模拟模式 / 业余电视 / 多国题库对照 / CW 操作 / 数字通信原理 /
//! 数字信号处理基础 / 数字语音组网 / FT8 / GNU Radio / 操作证权限 / LoRa / 数字模式 /
//! 调制理论 / 现代数字模式 / 摩尔斯 / 字母解释法 / 法规原文库 / RTTY / SDR /
//! APRS 自动位置报告系统 / 慢扫描电视 / 气象卫星接收 / Packet Radio 分组无线电 /
//! 常用频率 / 传播与电离层 / 频率协调 / CQ / ITU 分区地图 / 国际信标网络 / 特殊传播方式 /
//! 流星散射 / 极光通信 / EME 月面反射 / 传播预测 / WSPR 弱信号传播报告 /
//! 频谱波段划分表 / 波段规划 / 天线型式 / 天线阵列与相控阵 / 天线极化 /
//! 天线匹配与馈线 / 巴伦与不平衡变压器 / 天线 DIY / 实用天线专题 / 天线补充专题 /
//! 天线架设 / 天线农场规划 / 天线调试 / 天线理论 / 天线建模 / NVIS 近垂直入射天波 /
//! 电子电路基础 / 滤波器与双工器 / 线材与连接器 / 天线分析仪与史密斯圆图 / VNA 矢量网络分析仪 /
//! 测量实验室 / 测量仪表 / 电源与电池 / 电源供应 / 收发信机 / 接收机关键指标 / 设备评测文章 / 设备评测与选购 / 功率放大器 / 微波通信 / 车载 / 移动电台 / 通联实务 / 卫星通联操作 / 国内业余卫星与 409 MHz 对讲机 /
//! QRP 低功率操作 / 应急通信 EmComm / Winlink 无线邮件 / 电子 QSL / QSL 卡片设计速查 / 无线电测向 ARDF / 户外便携操作 / 中继台建设与维护）的页头只有
//! 三处差异：等宽后缀（有或无）、计数区形态（分组词块 / 单段读数 / 省略）与右栏监看。
//! 这里把这层同构页头收成一个组件，调用方只交数据与右栏节点；视觉仍由各页 CSS 的
//! `md-*-title-en` / `md-*-count` / `md-*-head-side` / `md-*-scope` 类名与
//! `09-page-head.css` 的网格页头规则控制，DOM 与直接用 `ModernPageHead` 写时逐节点一致。
//!
//! 与 [`ModernPageHead`] 的关系：它是全站页头（标题 / 副标题 / 操作区 / 多行区）；本组件是
//! 仪器页的固定排版（`ModernPageHead` + `badge` 插槽里的「后缀 + 计数」+ 右栏容器 +
//! 范围说明子节点）。普通页面继续用 `ModernPageHead`。

use leptos::prelude::*;

use super::ModernCountSpans;
use super::page_head::ModernPageHead;
use crate::ui::TextValue;

/// 仪器页页头始终存在的两处页面专属类名（由各页 CSS 与 e2e 选择器钉住）。
#[derive(Clone, Copy)]
pub struct InstrumentHeadClasses {
  /// 计数区类名（如 `md-sdr-count md-mono`）。
  pub count: &'static str,
  /// 右栏容器类名（如 `md-sdr-head-side`）。
  pub side: &'static str,
}

/// 标题旁的等宽后缀（英文副名 / 码位 / 类名），自带类名。
#[derive(Clone, Copy)]
pub struct InstrumentSuffix {
  /// 后缀的页面专属类名（如 `md-sdr-title-en`，带 `md-mono` 的页面一并写入）。
  pub class: &'static str,
  /// 后缀文本信号（随语言重算）。
  pub text: Signal<String>,
}

/// 页头计数区的三种形态。
#[derive(Clone)]
pub enum InstrumentCounts {
  /// 分组词块：每组「计数 + 分隔点」，由 [`ModernCountSpans`] 生成（如 `5 概念 · 5 软件 · 4 在线`）。
  Groups(Vec<Signal<String>>),
  /// 单段读数：整句由一个信号给出（如 `26 个字母 · 26 个拼读词 · 听辨 4 选 1`）。
  Summary(Signal<String>),
  /// 不显示计数行：计数已由右栏面板承接（如国际信标网络的「轮询结构」）。
  None,
}

/// 仪器页页头：`ModernPageHead` + 等宽后缀 + 派生计数 + 右栏容器 + 范围说明子节点。
#[component]
pub fn ModernInstrumentHead(
  classes: InstrumentHeadClasses,
  /// 标题上方眉标。
  #[prop(into)]
  kicker: TextValue,
  #[prop(into)] title: Signal<String>,
  #[prop(into)] subtitle: Signal<String>,
  /// 等宽后缀；不显示后缀的页面（摩尔斯 / 字母解释法）不传，只渲染计数区。
  #[prop(optional, into)]
  suffix: Option<InstrumentSuffix>,
  /// 计数区：分组词块、单段读数或不渲染计数行。
  counts: InstrumentCounts,
  /// 右栏内容（监看 / 覆盖尺 / 书脊 / 跳转），外层包 `classes.side`。
  side: ViewFn,
  /// 标题列下方的内容（通常是一个 `p.{prefix}-scope`，也可以是额外索引）。
  #[prop(optional)]
  children: Option<Children>,
) -> impl IntoView {
  let badge = ViewFn::from(move || {
    let count_node = match counts.clone() {
      InstrumentCounts::Groups(groups) => {
        Some(view! { <ModernCountSpans class=classes.count groups=groups /> }.into_any())
      }
      InstrumentCounts::Summary(summary) => Some({
        let text = summary;
        view! { <span class=classes.count>{move || text.get()}</span> }.into_any()
      }),
      InstrumentCounts::None => None,
    };
    let suffix_node = suffix.map(|suffix| {
      let class = suffix.class;
      let text = suffix.text;
      view! { <span class=class>{move || text.get()}</span> }
    });
    view! {
      {suffix_node}
      {count_node}
    }
  });

  let actions = ViewFn::from(move || {
    let side_class = classes.side;
    view! {
      <div class=side_class>{side.run()}</div>
    }
  });

  view! {
    <ModernPageHead
      kicker=kicker
      title=title
      subtitle=subtitle
      badge=badge
      actions=actions
    >
      {children.map(|children| children())}
    </ModernPageHead>
  }
}
