//! 页面文案映射：把 core 的 Winlink 角色 / 摘词 / 读数 / 链路 / 分发单 / 要点标签
//! 接到三语词条，并派生页头计数与面板口径。
//!
//! 标签与摘词在 core 里以中文保存；这里的映射表把它们一一对到词条（能复用既有词条的
//! 复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::winlink::{
  WINLINK_CHAIN_META, WINLINK_MODE_GROUP_META, WINLINK_SLIP_META, winlink_chain_count,
  winlink_concept_count, winlink_group_count, winlink_group_mode_count, winlink_mode_count,
  winlink_tip_count,
};

use crate::i18n::{excerpt_key, pair, t, tf, tp};

/// 01 系统与网关里的两条概念（C1 / C2）在 `WINLINK_CONCEPT_META` 的下标。
pub(super) const SYSTEM_CONCEPTS: [usize; 2] = [0, 1];
/// 02 调制方式开头的两张路线卡（C3 / C4）下标。
pub(super) const MODEM_CONCEPTS: [usize; 2] = [2, 3];
/// 03 可靠性与速率的两张卡（C5 / C6）下标。
pub(super) const REL_CONCEPTS: [usize; 2] = [4, 5];

/// 页头计数 1：`6 概念`（复用数字模式页的概念计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = winlink_concept_count();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数 2：`6 种调制`。
pub(super) fn mode_count_text() -> String {
  let count = winlink_mode_count();
  tp("knowledge.wlk-count-modes", count, &[&count.to_string()])
}

/// 页头计数 3：`4 条要点`（复用 CW 操作页的要点计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = winlink_tip_count();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 链路节点计数：`4 个链路节点`。
pub(super) fn chain_count_text() -> String {
  let count = winlink_chain_count();
  tp("knowledge.wlk-count-chain", count, &[&count.to_string()])
}

/// 调制分组计数：`3 组`。
pub(super) fn group_count_text() -> String {
  let count = winlink_group_count();
  tp("common.group-count", count, &[&count.to_string()])
}

/// 一个调制分组下的条数：`3 种` / `2 种` / `1 种`。
pub(super) fn mode_group_note(group: &str) -> String {
  let count = winlink_group_mode_count(group);
  tp("knowledge.dm-kind-count", count, &[&count.to_string()])
}

/// 01 面板口径：`2 概念 · 4 个链路节点`。
pub(super) fn system_meta_text() -> String {
  let count = SYSTEM_CONCEPTS.len();
  pair(
    &tp("knowledge.mdm-concept-count", count, &[&count.to_string()]),
    &chain_count_text(),
  )
}

/// 02 面板口径：`2 概念 · 6 种调制 · 3 组`。
pub(super) fn modes_meta_text() -> String {
  let count = MODEM_CONCEPTS.len();
  tf(
    "log.labels-qsos-pages",
    &[
      &tp("knowledge.mdm-concept-count", count, &[&count.to_string()]),
      &mode_count_text(),
      &group_count_text(),
    ],
  )
}

/// 03 面板口径：`2 概念 · ARQ / FEC`。
pub(super) fn rel_meta_text() -> String {
  let count = REL_CONCEPTS.len();
  pair(
    &tp("knowledge.mdm-concept-count", count, &[&count.to_string()]),
    "ARQ / FEC",
  )
}

/// 04 面板口径：`4 条要点`。
pub(super) fn notes_meta_text() -> String {
  tip_count_text()
}

/// 分发单的读屏名：前缀 + 5 个「字段标签 值」用中点串成一句。
pub(super) fn slip_aria_text() -> String {
  let pairs = WINLINK_SLIP_META
    .iter()
    .map(|meta| {
      format!(
        "{} {}",
        slip_label_text(meta.label),
        slip_value_text(meta.value)
      )
    })
    .collect::<Vec<_>>()
    .join(" · ");
  format!("{}{pairs}", t("knowledge.wlk-slip-aria-prefix"))
}

/// 链路条的读屏名：按 `WINLINK_CHAIN_META` 的节点顺序（名称 + 摘词）串成一句。
///
/// 节点数由元数据派生，不写死个数：链路增减时不会越界，占位符数量由单测钉住。
pub(super) fn chain_aria_text() -> String {
  let nodes: Vec<String> = WINLINK_CHAIN_META
    .iter()
    .map(|meta| {
      format!(
        "{} {}",
        chain_name_text(meta.name),
        chain_note_text(meta.note)
      )
    })
    .collect();
  let args: Vec<&str> = nodes.iter().map(String::as_str).collect();
  tf("knowledge.wlk-chain-aria", &args)
}

/// 摘词容器的读屏名：`{} 摘词`。
pub(super) fn keys_aria_text(term: &str) -> String {
  tf("knowledge.wlk-keys-aria", &[term])
}

/// 核心概念角色（core 中文）→ 三语词条键。
pub(super) const CONCEPT_ROLE_ENTRIES: [(&str, &str); 6] = [
  ("系统", "knowledge.dsp-station-system"),
  ("网关", "knowledge.wlk-role-gateway"),
  ("软件调制", "knowledge.wlk-role-software"),
  ("硬件调制", "knowledge.wlk-role-hardware"),
  ("重传", "knowledge.wlk-role-retry"),
  ("纠错", "knowledge.dcm-family-correct"),
];

/// C1 读数标签（编排词）→ 三语词条键。
pub(super) const READ_LABEL_ENTRIES: [(&str, &str); 3] = [
  ("传输介质", "knowledge.wlk-read-medium"),
  ("出口", "knowledge.wlk-read-exit"),
  ("去向", "knowledge.wlk-read-dest"),
];

/// C1 读数取值（core 中文）→ 三语词条键。
pub(super) const READ_VALUE_ENTRIES: [(&str, &str); 3] = [
  ("HF / VHF", "knowledge.wlk-read-value-hfvhf"),
  ("RMS 网关", "knowledge.wlk-read-value-rmsgw"),
  ("互联网", "knowledge.dvn-hop-internet"),
];

/// 概念卡摘词（C2–C6 的 core 中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_ENTRIES: [(&str, &str); 18] = [
  ("接收无线电信号", "knowledge.wlk-key-rx"),
  ("转发邮件", "knowledge.wlk-key-forward"),
  ("网关台站", "knowledge.wlk-key-gateway-station"),
  ("VARA / ARDOP", "knowledge.wlk-key-vara-ardop"),
  ("编码成音频", "knowledge.wlk-key-encode-audio"),
  ("经电台收发", "knowledge.wlk-key-via-radio"),
  ("硬件 TNC", "knowledge.wlk-key-hw-tnc"),
  ("HF 传输能力强", "knowledge.wlk-key-hf-strong"),
  ("需专用设备", "knowledge.wlk-key-dedicated"),
  ("自动重传请求", "knowledge.wlk-key-arq-request"),
  ("分块发送", "knowledge.wlk-key-block-send"),
  ("校验出错重发", "knowledge.wlk-key-resend-error"),
  ("随信道质量升降", "knowledge.wlk-key-adaptive"),
  ("加入冗余", "knowledge.wlk-key-add-redundancy"),
  ("自行纠错", "knowledge.wlk-key-self-fix"),
  ("无需重传", "knowledge.wlk-key-no-resend"),
  ("适合单向广播", "knowledge.wlk-key-one-way"),
  ("ARQ 与 FEC 结合", "knowledge.wlk-key-with-arq"),
];

/// 调制行摘词（core 中文）→ 三语词条键。
pub(super) const MODE_KEY_ENTRIES: [(&str, &str); 14] = [
  ("自适应速率 ARQ", "knowledge.wlk-key-adaptive-arq"),
  ("最常用", "knowledge.dvn-tier-tag-t2"),
  ("高速数据", "knowledge.wlk-key-high-speed"),
  ("9.6 kbps", "knowledge.wlk-key-9kbps"),
  ("开源", "knowledge.mdm-license-open"),
  ("ARQ", "knowledge.wlk-key-arq"),
  ("兼容其它邮件系统", "knowledge.wlk-key-compat-mail"),
  ("最强邮件调制", "knowledge.wlk-key-strongest-mail"),
  ("多音自适应速率", "knowledge.wlk-key-multitone"),
  ("SCS 调制解调器", "knowledge.wlk-key-scs"),
  ("向下兼容", "knowledge.wlk-key-backwards"),
  ("部分网关仍在使用", "knowledge.wlk-key-some-gateways"),
  ("近距离", "knowledge.wlk-key-short-range"),
  ("应急", "knowledge.mdm-tag-emergency"),
];

/// 调制分组 key（core）→ 三语词条键。
pub(super) const MODE_GROUP_ENTRIES: [(&str, &str); 3] = [
  ("sound", "knowledge.wlk-group-sound"),
  ("tnc", "knowledge.wlk-group-tnc"),
  ("local", "knowledge.wlk-group-local"),
];

/// 介质标签（core 中文）→ 三语词条键。
pub(super) const TRANSPORT_LABEL_ENTRIES: [(&str, &str); 3] = [
  ("HF", "knowledge.trx-chip-hf"),
  ("VHF / UHF", "diy.band-vhf-uhf"),
  ("网络", "common.network"),
];

/// 链路节点名（core 中文）→ 三语词条键。
pub(super) const CHAIN_NAME_ENTRIES: [(&str, &str); 4] = [
  ("客户端", "knowledge.wlk-chain-client"),
  ("电台 + 调制", "knowledge.wlk-chain-radio"),
  ("RMS 网关", "knowledge.wlk-read-value-rmsgw"),
  ("互联网", "knowledge.dvn-hop-internet"),
];

/// 链路节点摘词（core 中文）→ 三语词条键。
pub(super) const CHAIN_NOTE_ENTRIES: [(&str, &str); 4] = [
  ("Winlink Express", "knowledge.wlk-slip-value-client"),
  ("电脑声卡（或 TNC）", "knowledge.wlk-chain-note-radio"),
  ("Radio Message Server", "knowledge.wlk-chain-note-gateway"),
  ("接入互联网", "knowledge.wlk-chain-note-net"),
];

/// 分发单字段标签（core 双语标签）→ 三语词条键。
pub(super) const SLIP_LABEL_ENTRIES: [(&str, &str); 5] = [
  ("SYSTEM / 系统", "knowledge.wlk-slip-label-system"),
  ("GATEWAY / 网关", "knowledge.wlk-slip-label-gateway"),
  ("VIA / 介质", "knowledge.wlk-slip-label-via"),
  ("MODEM / 调制", "knowledge.wlk-slip-label-modem"),
  ("CLIENT / 客户端", "knowledge.wlk-slip-label-client"),
];

/// 分发单字段值（core 中文）→ 三语词条键。
pub(super) const SLIP_VALUE_ENTRIES: [(&str, &str); 5] = [
  ("Winlink", "knowledge.wlk-slip-value-system"),
  ("RMS", "knowledge.wlk-slip-value-gateway"),
  ("HF / VHF", "knowledge.wlk-read-value-hfvhf"),
  ("声卡（或 TNC）", "knowledge.wlk-slip-value-modem"),
  ("Winlink Express", "knowledge.wlk-slip-value-client"),
];

/// 要点短标签（core 中文）→ 三语词条键（「演练」复用 EmComm 页词条）。
pub(super) const TIP_TAG_ENTRIES: [(&str, &str); 4] = [
  ("动机", "knowledge.wlk-tag-motive"),
  ("装备", "knowledge.wlk-tag-gear"),
  ("频率选择", "knowledge.wlk-tag-freq"),
  ("演练", "knowledge.emcomm-tag-drill"),
];

/// 要点摘词（core 中文）→ 三语词条键。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 12] = [
  ("互联网中断", "knowledge.wlk-key-disaster"),
  ("HF 远程", "knowledge.wlk-key-hf-remote"),
  ("报平安", "knowledge.wlk-key-report-safe"),
  ("电台", "knowledge.dvn-hop-radio"),
  ("声卡 / TNC", "knowledge.wlk-key-soundcard-tnc"),
  ("Winlink Express", "knowledge.wlk-slip-value-client"),
  ("RMS 网关", "knowledge.wlk-read-value-rmsgw"),
  ("频率", "contest.freq"),
  ("时间表", "knowledge.wlk-key-schedule"),
  ("EmComm 演练", "knowledge.wlk-key-emcomm-drill"),
  ("注册账户", "knowledge.wlk-key-register"),
  ("熟悉客户端", "knowledge.wlk-key-learn-client"),
];

/// 核心概念角色翻成当前语言；未知值原样返回。
pub(super) fn concept_role_text(value: &str) -> String {
  excerpt_key(&CONCEPT_ROLE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 读数标签翻成当前语言；未知值原样返回。
pub(super) fn read_label_text(value: &str) -> String {
  excerpt_key(&READ_LABEL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 读数取值翻成当前语言；未知值原样返回。
pub(super) fn read_value_text(value: &str) -> String {
  excerpt_key(&READ_VALUE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 摘词按类别翻成当前语言；未知类别或未知值原样返回。
pub(super) fn key_text(kind: &str, value: &str) -> String {
  let entries: &'static [(&'static str, &'static str)] = match kind {
    "concept" => &CONCEPT_KEY_ENTRIES,
    "mode" => &MODE_KEY_ENTRIES,
    "note" => &TIP_KEY_ENTRIES,
    _ => return value.to_owned(),
  };
  excerpt_key(entries, value).map_or_else(|| value.to_owned(), t)
}

/// 调制分组标签：`A 声卡调制 / SOUNDCARD`（字母来自 core，文字走词条）。
pub(super) fn mode_group_label(key: &str) -> String {
  let Some(meta) = WINLINK_MODE_GROUP_META.iter().find(|meta| meta.key == key) else {
    return key.to_owned();
  };
  let Some(entry) = excerpt_key(&MODE_GROUP_ENTRIES, meta.key) else {
    return meta.letter.to_owned();
  };
  format!("{} {}", meta.letter, t(entry))
}

/// 介质标签翻成当前语言；未知值原样返回。
pub(super) fn transport_label_text(value: &str) -> String {
  excerpt_key(&TRANSPORT_LABEL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 链路节点名翻成当前语言；未知值原样返回。
pub(super) fn chain_name_text(value: &str) -> String {
  excerpt_key(&CHAIN_NAME_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 链路节点摘词翻成当前语言；未知值原样返回。
pub(super) fn chain_note_text(value: &str) -> String {
  excerpt_key(&CHAIN_NOTE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 分发单字段标签翻成当前语言；未知值原样返回。
pub(super) fn slip_label_text(value: &str) -> String {
  excerpt_key(&SLIP_LABEL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 分发单字段值翻成当前语言；未知值原样返回。
pub(super) fn slip_value_text(value: &str) -> String {
  excerpt_key(&SLIP_VALUE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 要点短标签翻成当前语言；未知值原样返回。
pub(super) fn tip_tag_text(value: &str) -> String {
  excerpt_key(&TIP_TAG_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}
