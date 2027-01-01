//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::winlink::{
  WINLINK_CHAIN_META, WINLINK_CONCEPT_META, WINLINK_MODE_GROUP_META, WINLINK_MODE_META,
  WINLINK_SLIP_META, WINLINK_TIP_META, WINLINK_TRANSPORT_META, winlink_chain_count,
  winlink_concept_count, winlink_group_count, winlink_group_mode_count, winlink_mode_count,
  winlink_segment_count, winlink_slip_count, winlink_tip_count, winlink_transport_count,
};

use super::labels::*;
use crate::i18n::{t, tf};

/// 页面用到的三语词条都能解析。
const PAGE_KEYS: &[&str] = &[
  "knowledge.wlk-kicker",
  "knowledge.wlk-title-mod",
  "knowledge.wlk-count-modes",
  "knowledge.wlk-count-chain",
  "knowledge.wlk-scope",
  "knowledge.wlk-scope-not",
  "knowledge.wlk-slip-aria-prefix",
  "knowledge.wlk-slip-head",
  "knowledge.wlk-slip-note",
  "knowledge.wlk-slip-label-system",
  "knowledge.wlk-slip-label-gateway",
  "knowledge.wlk-slip-label-via",
  "knowledge.wlk-slip-label-modem",
  "knowledge.wlk-slip-label-client",
  "knowledge.wlk-slip-value-system",
  "knowledge.wlk-slip-value-gateway",
  "knowledge.wlk-slip-value-modem",
  "knowledge.wlk-slip-value-client",
  "knowledge.wlk-system-title",
  "knowledge.wlk-chain-head",
  "knowledge.wlk-chain-seq",
  "knowledge.wlk-chain-aria",
  "knowledge.wlk-system-foot",
  "knowledge.wlk-modes-title",
  "knowledge.wlk-transport-head",
  "knowledge.wlk-transport-aside",
  "knowledge.wlk-transport-note",
  "knowledge.wlk-modes-foot",
  "knowledge.wlk-rel-title",
  "knowledge.wlk-rel-lead",
  "knowledge.wlk-rel-foot",
  "knowledge.wlk-notes-title",
  "knowledge.wlk-notes-foot",
  "knowledge.wlk-role-gateway",
  "knowledge.wlk-role-software",
  "knowledge.wlk-role-hardware",
  "knowledge.wlk-role-retry",
  "knowledge.wlk-read-medium",
  "knowledge.wlk-read-exit",
  "knowledge.wlk-read-dest",
  "knowledge.wlk-read-value-hfvhf",
  "knowledge.wlk-read-value-rmsgw",
  "knowledge.wlk-reads-aria",
  "knowledge.wlk-keys-aria",
  "knowledge.wlk-key-rx",
  "knowledge.wlk-key-forward",
  "knowledge.wlk-key-gateway-station",
  "knowledge.wlk-key-vara-ardop",
  "knowledge.wlk-key-encode-audio",
  "knowledge.wlk-key-via-radio",
  "knowledge.wlk-key-hw-tnc",
  "knowledge.wlk-key-hf-strong",
  "knowledge.wlk-key-dedicated",
  "knowledge.wlk-key-arq-request",
  "knowledge.wlk-key-block-send",
  "knowledge.wlk-key-resend-error",
  "knowledge.wlk-key-adaptive",
  "knowledge.wlk-key-add-redundancy",
  "knowledge.wlk-key-self-fix",
  "knowledge.wlk-key-no-resend",
  "knowledge.wlk-key-one-way",
  "knowledge.wlk-key-with-arq",
  "knowledge.wlk-key-adaptive-arq",
  "knowledge.wlk-key-high-speed",
  "knowledge.wlk-key-9kbps",
  "knowledge.wlk-key-arq",
  "knowledge.wlk-key-compat-mail",
  "knowledge.wlk-key-strongest-mail",
  "knowledge.wlk-key-multitone",
  "knowledge.wlk-key-scs",
  "knowledge.wlk-key-backwards",
  "knowledge.wlk-key-some-gateways",
  "knowledge.wlk-key-short-range",
  "knowledge.wlk-group-sound",
  "knowledge.wlk-group-tnc",
  "knowledge.wlk-group-local",
  "knowledge.wlk-band-empty",
  "knowledge.wlk-chain-client",
  "knowledge.wlk-chain-radio",
  "knowledge.wlk-chain-note-radio",
  "knowledge.wlk-chain-note-gateway",
  "knowledge.wlk-chain-note-net",
  "knowledge.wlk-tag-motive",
  "knowledge.wlk-tag-gear",
  "knowledge.wlk-tag-freq",
  "knowledge.wlk-key-disaster",
  "knowledge.wlk-key-hf-remote",
  "knowledge.wlk-key-report-safe",
  "knowledge.wlk-key-soundcard-tnc",
  "knowledge.wlk-key-schedule",
  "knowledge.wlk-key-emcomm-drill",
  "knowledge.wlk-key-register",
  "knowledge.wlk-key-learn-client",
  "knowledge.wlk-arq-loop",
  "knowledge.wlk-arq-rate-low",
  "knowledge.wlk-arq-rate-high",
  "knowledge.wlk-arq-note",
  "knowledge.wlk-arq-aria",
  "knowledge.wlk-fec-loop",
  "knowledge.wlk-fec-tag-broadcast",
  "knowledge.wlk-fec-note",
  "knowledge.wlk-fec-aria",
  // 复用的词条
  "knowledge.dsp-station-system",
  "knowledge.dcm-family-correct",
  "knowledge.dvn-hop-internet",
  "knowledge.dvn-tier-tag-t2",
  "knowledge.mdm-license-open",
  "knowledge.mdm-tag-emergency",
  "diy.band-vhf-uhf",
  "knowledge.trx-chip-hf",
  "common.network",
  "common.group-count",
  "knowledge.dm-kind-count",
  "knowledge.dcm-tip-tag-redundancy",
  "knowledge.dvn-hop-radio",
  "contest.freq",
  "knowledge.mdm-concept-count",
  "knowledge.cw-tip-count",
  "knowledge.emcomm-tag-drill",
  "log.labels-qsos-pages",
  "knowledge.winlink-radio-email",
  "knowledge.send-and-receive-email",
];

/// 读者文案（范围说明、读图注与面板口径）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    concept_count_text(),
    mode_count_text(),
    tip_count_text(),
    chain_count_text(),
    group_count_text(),
    mode_group_note("sound"),
    mode_group_note("tnc"),
    mode_group_note("local"),
    system_meta_text(),
    modes_meta_text(),
    rel_meta_text(),
    notes_meta_text(),
    slip_aria_text(),
    chain_aria_text(),
    keys_aria_text("Winlink"),
    mode_group_label("sound"),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原文",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
      "NO INPUT",
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
      "译键",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面用到的词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
  // 复数词条在英文 count = 1 时用单数词形（中文侧仍是一条）。
  assert_eq!(mode_count_text(), "6 种调制");
  assert_eq!(t("knowledge.wlk-count-modes"), "{} 种调制");
  assert_eq!(chain_count_text(), "4 个链路节点");
  assert_eq!(group_count_text(), "3 组");
  assert_eq!(mode_group_note("sound"), "3 种");
  assert_eq!(mode_group_note("local"), "1 种");
}

/// 读源词典（`data/i18n/{lang}/*.json`）：非中文词条在单测里不走运行时语言包，`t()` 会回退中文。
fn source_catalog(lang: &str) -> std::collections::HashMap<String, serde_json::Value> {
  let dir = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
    .join("../../data/i18n")
    .join(lang);
  let entries = std::fs::read_dir(&dir).unwrap_or_else(|e| panic!("读不到 {}：{e}", dir.display()));
  let mut out = std::collections::HashMap::new();
  for entry in entries {
    let path = entry.expect("读取词典目录失败").path();
    if path.extension().and_then(|ext| ext.to_str()) != Some("json") {
      continue;
    }
    let text = std::fs::read_to_string(&path).expect("读取源词典失败");
    let value: serde_json::Value = serde_json::from_str(&text).expect("源词典必须是合法 JSON");
    for (key, value) in value.as_object().expect("源词典顶层应为对象") {
      out.insert(key.clone(), value.clone());
    }
  }
  out
}

/// 三语源词典逐一核对页头 / 面板 / 读屏文案：key 齐全、非空、en / es 不残留中文，
/// 占位符个数与中文一致（含复数词条的每个变体）。
#[test]
fn page_keys_resolve_in_every_locale() {
  let catalogs = ["zh", "en", "es"].map(|lang| (lang, source_catalog(lang)));
  let zh = &catalogs[0].1;
  let placeholder_count = |value: &serde_json::Value| -> Vec<usize> {
    let count = |text: &str| text.matches("{}").count();
    match value {
      serde_json::Value::String(text) => vec![count(text)],
      serde_json::Value::Object(forms) => forms
        .values()
        .map(|v| count(v.as_str().expect("复数变体必须是字符串")))
        .collect(),
      _ => panic!("词条应为字符串或复数对象"),
    }
  };
  for key in PAGE_KEYS {
    let expected = placeholder_count(zh.get(*key).unwrap_or_else(|| panic!("zh 缺少 {key}")));
    assert_eq!(expected.len(), 1, "zh 词条 {key} 应为单条文本");
    let expected = expected[0];
    for (lang, catalog) in &catalogs {
      let value = catalog
        .get(*key)
        .unwrap_or_else(|| panic!("{lang} 源词典缺少 {key}"));
      let text = match value {
        serde_json::Value::String(text) => text.clone(),
        serde_json::Value::Object(forms) => forms
          .get("other")
          .and_then(serde_json::Value::as_str)
          .unwrap_or_else(|| panic!("{lang} {key} 缺少复数 other 变体"))
          .to_owned(),
        _ => panic!("{lang} {key} 应为字符串或复数对象"),
      };
      assert!(!text.trim().is_empty(), "{lang} {key} 译文为空");
      assert_ne!(text, *key, "{lang} {key} 未命中词条");
      assert!(
        !text.contains("knowledge."),
        "{lang} {key} 含未解析 key：{text}"
      );
      if *lang != "zh" {
        assert!(
          !crate::i18n::has_cjk(&text),
          "{lang} {key} 仍含中文：{text}"
        );
      }
      for count in placeholder_count(value) {
        assert_eq!(
          count, expected,
          "{lang} {key} 占位符个数与中文不一致：{value}"
        );
      }
    }
  }
}

/// 中文界面下：角色、读数、摘词、链路、分发单与要点标签与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in WINLINK_CONCEPT_META {
    assert_eq!(concept_role_text(meta.role), meta.role);
    for &(label, value) in meta.reads {
      assert_eq!(read_label_text(label), label);
      assert_eq!(read_value_text(value), value);
    }
    for key in meta.keys {
      assert_eq!(key_text("concept", key), *key);
    }
  }
  for meta in WINLINK_MODE_META {
    for key in meta.keys {
      assert_eq!(key_text("mode", key), *key);
    }
  }
  for meta in WINLINK_CHAIN_META {
    assert_eq!(chain_name_text(meta.name), meta.name);
    assert_eq!(chain_note_text(meta.note), meta.note);
  }
  for meta in WINLINK_SLIP_META {
    assert_eq!(slip_label_text(meta.label), meta.label);
    assert_eq!(slip_value_text(meta.value), meta.value);
  }
  for meta in WINLINK_TIP_META {
    assert_eq!(tip_tag_text(meta.tag), meta.tag);
    for key in meta.keys {
      assert_eq!(key_text("note", key), *key);
    }
  }
  for meta in WINLINK_TRANSPORT_META {
    assert_eq!(transport_label_text(meta.label), meta.label);
  }
  assert_eq!(mode_group_label("sound"), "A 声卡调制 / SOUNDCARD");
  assert_eq!(mode_group_label("tnc"), "B 硬件 TNC / HARDWARE");
  assert_eq!(mode_group_label("local"), "C 本地接入 / LOCAL ACCESS");
  // 未知值原样回落。
  assert_eq!(concept_role_text("未知角色"), "未知角色");
  assert_eq!(read_label_text("未知标签"), "未知标签");
  assert_eq!(read_value_text("未知值"), "未知值");
  assert_eq!(key_text("concept", "未知摘词"), "未知摘词");
  assert_eq!(key_text("unknown", "未知摘词"), "未知摘词");
  assert_eq!(chain_name_text("未知节点"), "未知节点");
  assert_eq!(chain_note_text("未知摘词"), "未知摘词");
  assert_eq!(slip_label_text("未知标签"), "未知标签");
  assert_eq!(slip_value_text("未知值"), "未知值");
  assert_eq!(tip_tag_text("未知标签"), "未知标签");
  assert_eq!(transport_label_text("未知介质"), "未知介质");
  assert_eq!(mode_group_label("unknown"), "unknown");
}

/// 映射表覆盖 core 的每一条角色 / 摘词 / 读数 / 链路 / 分发单 / 要点标签。
#[test]
fn every_core_label_is_registered() {
  for meta in WINLINK_CONCEPT_META {
    assert!(CONCEPT_ROLE_ENTRIES.iter().any(|&(v, _)| v == meta.role));
    for &(label, value) in meta.reads {
      assert!(READ_LABEL_ENTRIES.iter().any(|&(v, _)| v == label));
      assert!(READ_VALUE_ENTRIES.iter().any(|&(v, _)| v == value));
    }
    for key in meta.keys {
      assert!(CONCEPT_KEY_ENTRIES.iter().any(|&(v, _)| v == *key));
    }
  }
  for meta in WINLINK_MODE_META {
    for key in meta.keys {
      assert!(MODE_KEY_ENTRIES.iter().any(|&(v, _)| v == *key));
    }
  }
  for meta in WINLINK_MODE_GROUP_META {
    assert!(MODE_GROUP_ENTRIES.iter().any(|&(v, _)| v == meta.key));
  }
  for meta in WINLINK_TRANSPORT_META {
    assert!(
      TRANSPORT_LABEL_ENTRIES
        .iter()
        .any(|&(v, _)| v == meta.label)
    );
  }
  for meta in WINLINK_CHAIN_META {
    assert!(CHAIN_NAME_ENTRIES.iter().any(|&(v, _)| v == meta.name));
    assert!(CHAIN_NOTE_ENTRIES.iter().any(|&(v, _)| v == meta.note));
  }
  for meta in WINLINK_SLIP_META {
    assert!(SLIP_LABEL_ENTRIES.iter().any(|&(v, _)| v == meta.label));
    assert!(SLIP_VALUE_ENTRIES.iter().any(|&(v, _)| v == meta.value));
  }
  for meta in WINLINK_TIP_META {
    assert!(TIP_TAG_ENTRIES.iter().any(|&(v, _)| v == meta.tag));
    for key in meta.keys {
      assert!(TIP_KEY_ENTRIES.iter().any(|&(v, _)| v == *key));
    }
  }
  // 只有一条主条（T1），其余三条平行。
  assert_eq!(WINLINK_TIP_META.iter().filter(|meta| meta.lead).count(), 1);
  assert_eq!(
    WINLINK_CONCEPT_META.iter().filter(|meta| meta.lead).count(),
    1
  );
  assert_eq!(winlink_group_count(), 3);
  assert_eq!(winlink_transport_count(), 3);
}

/// 页头计数、面板口径与链路 / 分发单读屏名都由源表长度 / 元数据派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(winlink_concept_count(), 6);
  assert_eq!(winlink_mode_count(), 6);
  assert_eq!(winlink_tip_count(), 4);
  assert_eq!(winlink_chain_count(), 4);
  assert_eq!(winlink_slip_count(), 5);
  assert_eq!(winlink_segment_count(), 34);
  assert_eq!(winlink_group_mode_count("sound"), 3);
  assert_eq!(group_count_text(), "3 组");
  assert!(
    concept_count_text().contains('6'),
    "{}",
    concept_count_text()
  );
  assert!(mode_count_text().contains('6'), "{}", mode_count_text());
  assert!(tip_count_text().contains('4'), "{}", tip_count_text());
  assert_eq!(system_meta_text(), "2 概念 · 4 个链路节点");
  assert_eq!(modes_meta_text(), "2 概念 · 6 种调制 · 3 组");
  assert_eq!(rel_meta_text(), "2 概念 · ARQ / FEC");
  assert_eq!(notes_meta_text(), "4 条要点");
  assert_eq!(
    slip_aria_text(),
    "邮件分发单：SYSTEM / 系统 Winlink · GATEWAY / 网关 RMS · VIA / 介质 HF / VHF · MODEM / 调制 声卡（或 TNC） · CLIENT / 客户端 Winlink Express"
  );
  assert_eq!(
    chain_aria_text(),
    "Winlink 链路：客户端 Winlink Express；电台 + 调制 电脑声卡（或 TNC）；RMS 网关 Radio Message Server；互联网 接入互联网。箭头只表示方向。"
  );
  assert_eq!(keys_aria_text("Winlink"), "Winlink 摘词");
  assert_eq!(tf("log.labels-qsos-pages", &["A", "B", "C"]), "A · B · C");
}

/// 读者需要的读图 / 边界提示保留：示意图只表方向、介质不补、要点不表示步骤。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.wlk-system-foot").contains("箭头只表示方向"));
  assert!(t("knowledge.wlk-system-foot").contains("Packet / Telnet"));
  assert!(t("knowledge.wlk-transport-note").contains("ARDOP"));
  assert!(t("knowledge.wlk-transport-note").contains("不强行归类"));
  assert!(t("knowledge.wlk-modes-foot").contains("不是参数表"));
  assert!(t("knowledge.wlk-arq-note").contains("非实测"));
  assert!(t("knowledge.wlk-fec-note").contains("非协议帧"));
  assert!(t("knowledge.wlk-rel-foot").contains("不是实测误码"));
  assert!(t("knowledge.wlk-notes-foot").contains("不表示先后步骤"));
  assert!(t("knowledge.wlk-slip-note").contains("不是配置单"));
  assert!(t("knowledge.wlk-scope").contains("本页只做"));
  assert_eq!(t("knowledge.wlk-scope").matches("{}").count(), 1);
  assert_eq!(t("knowledge.wlk-chain-aria").matches("{}").count(), 4);
}
