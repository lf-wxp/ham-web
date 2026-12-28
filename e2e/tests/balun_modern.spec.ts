import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风巴伦与不平衡变压器（`/balun`，S9 巴伦选型台 BALUN BENCH）。
 *
 * 覆盖：页头派生计数、三档读法索引、5 条概念索引与 320px 转换示意（`<1024` 铺满整宽并按
 * 自身宽度重绘、磁芯与绕组保持原尺寸居中、高度封顶 150px）/ 4 项读数 / 01 类型判读
 * （2 张方向卡 + 3 张实现卡 + 选型结论条）/ 02 阻抗比与用途（4 组 5 行 + 4:1 易混对照）/
 * 03 绕制与选型（材质表 + 原文整句 + 匝数尺 + 功率 / 优先卡）；三语 × 13 档宽度版式与溢出、
 * 图示比例与画布、材质表键盘横滚、原地切换语言、深浅色 axe 扫描；像素风保留旧版三段卡片。
 */

const COPY = {
  "zh": {
    "title": "巴伦与不平衡变压器",
    "kicker": "ANTENNAS / BALUN",
    "suffix": "BALUN & UNUN",
    "count": "5 概念 · 5 阻抗比 · 4 条要点 · 29 段文字",
    "subtitle": "平衡-不平衡转换 · 阻抗变换 · 共模抑制",
    "scope": "只做速查：先把 5 条概念分成「转换方向」与「实现方式」，再按阻抗比读 5 条典型用途，最后用 4 条要点选材质、匝数与功率。不提供选型 / 匝数 / 阻抗计算，也不联网取器件参数。",
    "readpath": {
      "label": "读法索引",
      "aria": "本页读法顺序",
      "items": [
        "01认类型",
        "02配阻抗",
        "03绕扼流圈"
      ]
    },
    "tag": "1.8–30 MHz",
    "index": {
      "aria": "5 条概念索引",
      "items": [
        "01巴伦 Balun",
        "02Unun",
        "03电流巴伦",
        "04电压巴伦",
        "05共模扼流圈"
      ]
    },
    "figure": {
      "title": "转换示意 / BALANCE",
      "ratio": "N1 : N2",
      "aria": "转换示意：左侧为不平衡同轴，中间为磁芯与两组绕组，右侧为平衡两线",
      "legendAria": "两类转换",
      "legend": [
        "BALUN平衡 ↔ 不平衡",
        "UNUN不平衡 ↔ 不平衡 · 只变阻抗"
      ],
      "note": "示意：左为不平衡同轴（芯线 + 外皮），右为平衡两线；绕组变压比做平衡转换与阻抗变换。"
    },
    "readout": {
      "aria": "本页规模读数",
      "values": [
        "5",
        "5",
        "4",
        "29"
      ],
      "labels": [
        "条概念",
        "条阻抗比",
        "条要点",
        "段文字"
      ],
      "subs": [
        "2 转换方向 · 3 实现方式",
        "4 个比值 · 含 2 条 4:1",
        "材质 · 匝数 · 功率 · 优先",
        "10 + 15 + 4 · 概念 / 阻抗比 / 要点"
      ]
    },
    "identify": {
      "title": "01 类型判读 / IDENTIFY",
      "meta": "5 条 · 2 转换方向 + 3 实现方式",
      "portsAria": "两端类型",
      "subheads": [
        [
          "A · 转换方向 / DIRECTION",
          "2 条 · 先看两端是什么"
        ],
        [
          "B · 实现方式 / IMPLEMENTATION",
          "3 条 · 扼流或变压"
        ]
      ],
      "directions": [
        {
          "en": "BALUN",
          "term": "巴伦 Balun",
          "ports": [
            "平衡",
            "不平衡"
          ],
          "text": "Balanced–Unbalanced，平衡-不平衡转换器，连接偶极等平衡天线与同轴等不平衡馈线。",
          "key": [
            "典型",
            "偶极等平衡天线 ↔ 同轴等不平衡馈线"
          ]
        },
        {
          "en": "UNUN",
          "term": "Unun",
          "ports": [
            "不平衡",
            "不平衡"
          ],
          "text": "Unbalanced–Unbalanced，不平衡-不平衡变压器，仅做阻抗变换（如长线匹配）。",
          "key": [
            "典型",
            "长线匹配"
          ]
        }
      ],
      "impls": [
        {
          "en": "CURRENT",
          "tag": "扼流型",
          "term": "电流巴伦",
          "text": "扼流型，用共模扼流圈强制电流平衡、抑制馈线外皮共模电流，损耗低、带宽大。",
          "chips": [
            "强制电流平衡",
            "抑制外皮共模电流",
            "损耗低 · 带宽大"
          ]
        },
        {
          "en": "VOLTAGE",
          "tag": "变压器型",
          "term": "电压巴伦",
          "text": "变压器型，靠绕组变压比做平衡转换与阻抗变换，结构简单但可能磁芯饱和。",
          "chips": [
            "绕组变压比",
            "结构简单",
            "可能磁芯饱和"
          ]
        },
        {
          "en": "CHOKE",
          "tag": "扼流圈",
          "term": "共模扼流圈",
          "text": "把同轴在磁环上绕多匝，让差模信号通过、抑制共模（外皮）电流，减少射频干扰。",
          "chips": [
            "同轴绕磁环多匝",
            "抑制共模（外皮）电流",
            "减少射频干扰"
          ]
        }
      ],
      "pick": {
        "aria": "选型结论",
        "label": "PICK",
        "title": "1:1 电流巴伦",
        "text": "天线馈电点最实用的选择，优先于电压巴伦。",
        "why": [
          "强制电流平衡 · 抑制外皮电流",
          "电压巴伦：结构简单，但磁芯可能饱和"
        ]
      }
    },
    "ratios": {
      "title": "02 阻抗比与用途 / RATIO",
      "meta": "5 条 · 4 个比值 · 1 条易混对照",
      "legend": [
        "读数口径",
        "阻抗比 → 馈电点 → 匹配到；÷ 算式只由本页数字得出，没给的阻值留空。"
      ],
      "colhead": [
        "典型用途 / 说明",
        "变换读数"
      ],
      "readLabels": [
        "馈电点",
        "匹配到"
      ],
      "rowNos": [
        "01",
        "02",
        "03",
        "04",
        "05"
      ],
      "groups": [
        {
          "name": "1:1",
          "en": "NO STEP",
          "hint": "同阻抗 · 只做平衡转换",
          "count": "1 条",
          "rows": [
            {
              "use": "偶极 / 倒 V ↔ 同轴",
              "text": "最常用：平衡-不平衡转换 + 共模抑制，不改变阻抗。",
              "zin": "天线馈电点",
              "op": "不变换",
              "zout": "同轴",
              "note": "阻抗不变"
            }
          ]
        },
        {
          "name": "4:1",
          "en": "STEP DOWN",
          "hint": "两个不同的馈电点",
          "count": "2 条",
          "rows": [
            {
              "use": "Windom / OCF（偏馈）↔ 50Ω",
              "text": "馈电点约 200Ω 的平衡天线匹配到 50Ω，兼作平衡转换。",
              "zin": "≈ 200 Ω",
              "op": "÷ 4",
              "zout": "50 Ω",
              "note": "200Ω → 50Ω"
            },
            {
              "use": "折叠偶极 ↔ 50Ω",
              "text": "折叠偶极阻抗约为普通偶极的 4 倍（≈292Ω），4:1 后约 73Ω，配 50Ω 同轴约 1.5:1。注意与 Windom（≈200Ω）不是同一阻抗，别混为一谈。",
              "zin": "≈ 292 Ω",
              "op": "÷ 4",
              "zout": "≈ 73 Ω",
              "note": "配 50Ω 同轴约 1.5:1"
            }
          ]
        },
        {
          "name": "9:1",
          "en": "LONG WIRE",
          "hint": "高阻长线 → 50Ω",
          "count": "1 条",
          "rows": [
            {
              "use": "随机长线 / 端馈 ↔ 50Ω",
              "text": "高阻长线匹配到 50Ω，常用于多波段长线天线。",
              "zin": "高阻长线",
              "op": "÷ 9",
              "zout": "50 Ω",
              "note": "未给具体阻抗"
            }
          ]
        },
        {
          "name": "49:1 / 64:1",
          "en": "EFHW",
          "hint": "端馈半波 → 50Ω",
          "count": "1 条",
          "rows": [
            {
              "use": "端馈半波 EFHW ↔ 50Ω",
              "text": "端馈半波天线阻抗约 2.5–3.2 kΩ，匹配到 50Ω。",
              "zin": "2.5–3.2 kΩ",
              "op": "÷ 49 / ÷ 64",
              "zout": "50 Ω",
              "note": "只写匹配到 50Ω"
            }
          ]
        }
      ],
      "trap": {
        "tag": "4:1 · 易混",
        "title": "同一个 4:1，两个不同的馈电点",
        "cells": [
          {
            "name": "Windom / OCF（偏馈）",
            "z": "≈ 200 Ω",
            "op": "÷ 4 → 50 Ω"
          },
          {
            "name": "折叠偶极",
            "z": "≈ 292 Ω",
            "op": "÷ 4 → ≈ 73 Ω"
          }
        ],
        "note": "两者不是同一阻抗，别混为一谈；折叠偶极 4:1 后配 50Ω 同轴约 1.5:1。"
      }
    },
    "build": {
      "title": "03 绕制与选型 / BUILD",
      "meta": "4 条 · 材质 3 档 · 匝数 2 档",
      "subhead": [
        "材质 / CORE MIX",
        "按频段选 · 铁氧体材质"
      ],
      "mixHead": [
        "型号 / MIX",
        "频段与用法"
      ],
      "mixAria": "磁环材质表",
      "mixes": [
        [
          "31 型 · #31",
          "1–300 MHz（低频阻抗最高）；最适合 1.8–30 MHz，尤其 160/80m 的共模扼流圈"
        ],
        [
          "43 型 · #43",
          "适合约 5–50 MHz 及 VHF 低端"
        ],
        [
          "61 型 · #61",
          "适合 200 MHz 以上（VHF/UHF）"
        ]
      ],
      "rawLabel": "原文 01",
      "raw": "铁氧体材质按频段选：31 型（1–300 MHz，低频阻抗最高）最适合 1.8–30 MHz，尤其 160/80m 的共模扼流圈；43 型适合约 5–50 MHz 及 VHF 低端；61 型适合 200 MHz 以上（VHF/UHF）。",
      "turns": {
        "aria": "匝数尺：磁环 4–8 匝，空心 ugly balun 8–12 匝",
        "toroid": "磁环 #31 / #43（如 FT-240）",
        "toroidValue": "4–8 匝",
        "air": "空心 ugly balun",
        "airValue": "8–12 匝"
      },
      "cards": {
        "turnsTag": "绕法",
        "turnsTitle": "同轴绕环做共模扼流圈",
        "turnsText": "同轴绕环做共模扼流圈：#31 / #43 磁环（如 FT-240）上绕 4–8 匝即可覆盖 3.5–30 MHz；匝数过多会因匝间寄生电容自谐振，反而使高端阻抗下降（空心 ugly balun 才用 8–12 匝）。",
        "powerTag": "功率",
        "powerTitle": "大功率时用大磁环",
        "powerText": "大功率时用大磁环并留散热空间，避免磁芯饱和导致发热与失真。",
        "pickTag": "优先",
        "pickTitle": "馈电点优先 1:1 电流巴伦",
        "pickText": "1:1 电流巴伦是天线馈电点最实用的选择，优先于电压巴伦。"
      }
    }
  },
  "en": {
    "title": "Baluns and Ununs",
    "kicker": "ANTENNAS / BALUN",
    "suffix": "BALUN & UNUN",
    "count": "5 concepts · 5 impedance ratios · 4 tips · 29 text blocks",
    "subtitle": "Balanced-to-unbalanced · Impedance transformation · Common-mode rejection",
    "scope": "Quick reference: split the 5 concepts into conversion direction and implementation, then read the 5 typical uses by impedance ratio, and finally pick the ferrite mix, turns and power from the tips (4 available). It offers no selection, turns or impedance calculator, and fetches no device data online.",
    "readpath": {
      "label": "READ PATH",
      "aria": "Reading order for this page",
      "items": [
        "01Identify type",
        "02Match impedance",
        "03Wind the choke"
      ]
    },
    "tag": "1.8–30 MHz",
    "index": {
      "aria": "Index of 5 concepts",
      "items": [
        "01Balun",
        "02Unun",
        "03Current balun",
        "04Voltage balun",
        "05Common-mode choke"
      ]
    },
    "figure": {
      "title": "Conversion diagram / BALANCE",
      "ratio": "N1 : N2",
      "aria": "Conversion diagram: unbalanced coax on the left, a core with two windings in the middle, and balanced two-wire line on the right",
      "legendAria": "Two conversion types",
      "legend": [
        "BALUNBalanced ↔ unbalanced",
        "UNUNUnbalanced ↔ unbalanced · impedance only"
      ],
      "note": "Illustration: unbalanced coax (centre + shield) on the left and balanced two-wire line on the right; the winding turns ratio handles balancing and impedance transformation."
    },
    "readout": {
      "aria": "Page totals",
      "values": [
        "5",
        "5",
        "4",
        "29"
      ],
      "labels": [
        "concepts",
        "impedance ratios",
        "tips",
        "text segments"
      ],
      "subs": [
        "2 conversion directions · 3 implementations",
        "4 ratios · 2 at 4:1",
        "Core · turns · power · priority",
        "10 + 15 + 4 · concepts / ratios / tips"
      ]
    },
    "identify": {
      "title": "01 IDENTIFY TYPES",
      "meta": "5 total · 2 for conversion · 3 for implementation",
      "portsAria": "End types",
      "subheads": [
        [
          "A · CONVERSION DIRECTION",
          "2 items · start from the two ends"
        ],
        [
          "B · IMPLEMENTATION",
          "3 items · choke or transformer"
        ]
      ],
      "directions": [
        {
          "en": "BALUN",
          "term": "Balun",
          "ports": [
            "Balanced",
            "Unbalanced"
          ],
          "text": "Balanced–Unbalanced: a balanced-to-unbalanced transformer connecting balanced antennas such as a dipole to unbalanced feedlines such as coax.",
          "key": [
            "Typical",
            "Balanced antennas such as dipoles ↔ unbalanced feedlines such as coax"
          ]
        },
        {
          "en": "UNUN",
          "term": "Unun",
          "ports": [
            "Unbalanced",
            "Unbalanced"
          ],
          "text": "Unbalanced–Unbalanced: a transformer that only changes impedance (e.g. long-wire matching).",
          "key": [
            "Typical",
            "Long-wire matching"
          ]
        }
      ],
      "impls": [
        {
          "en": "CURRENT",
          "tag": "Choke type",
          "term": "Current balun",
          "text": "A choke type that uses a common-mode choke to force current balance and suppress common-mode current on the feedline shield; low loss, wide bandwidth.",
          "chips": [
            "Forces current balance",
            "Suppresses common-mode shield current",
            "Low loss · wide bandwidth"
          ]
        },
        {
          "en": "VOLTAGE",
          "tag": "Transformer type",
          "term": "Voltage balun",
          "text": "A transformer type that performs balancing and impedance transformation through the turns ratio; simple in construction, but the core may saturate.",
          "chips": [
            "Winding turns ratio",
            "Simple construction",
            "Core may saturate"
          ]
        },
        {
          "en": "CHOKE",
          "tag": "Choke coil",
          "term": "Common-mode choke",
          "text": "Wind several turns of coax on a toroid: the differential-mode signal passes while common-mode (shield) current is suppressed, reducing RF interference.",
          "chips": [
            "Coax wound several turns on a toroid",
            "Suppresses common-mode (shield) current",
            "Reduces RF interference"
          ]
        }
      ],
      "pick": {
        "aria": "Selection verdict",
        "label": "PICK",
        "title": "1:1 current balun",
        "text": "The most practical choice at the antenna feedpoint, preferred over a voltage balun.",
        "why": [
          "Forces current balance · suppresses shield current",
          "Voltage balun: simple, but the core may saturate"
        ]
      }
    },
    "ratios": {
      "title": "02 IMPEDANCE RATIOS",
      "meta": "Total 5 · ratios 4 · pitfall comparison 1",
      "legend": [
        "How to read",
        "Ratio → feedpoint → matched impedance; the ÷ step only uses the numbers shown here, and missing impedance values stay blank."
      ],
      "colhead": [
        "Typical use / description",
        "Transform readout"
      ],
      "readLabels": [
        "Feed point",
        "Matched to"
      ],
      "rowNos": [
        "01",
        "02",
        "03",
        "04",
        "05"
      ],
      "groups": [
        {
          "name": "1:1",
          "en": "NO STEP",
          "hint": "Same impedance · balancing only",
          "count": "1 item",
          "rows": [
            {
              "use": "Dipole / inverted V ↔ coax",
              "text": "The most common case: balanced-to-unbalanced conversion plus common-mode suppression, with no change of impedance.",
              "zin": "Antenna feedpoint",
              "op": "No change",
              "zout": "Coax",
              "note": "Impedance unchanged"
            }
          ]
        },
        {
          "name": "4:1",
          "en": "STEP DOWN",
          "hint": "Two different feedpoints",
          "count": "2 items",
          "rows": [
            {
              "use": "Windom / OCF (off-centre fed) ↔ 50 Ω",
              "text": "Matches a balanced antenna with a feedpoint of about 200 Ω to 50 Ω, also serving as the balanced-to-unbalanced conversion.",
              "zin": "≈ 200 Ω",
              "op": "÷ 4",
              "zout": "50 Ω",
              "note": "200 Ω → 50 Ω"
            },
            {
              "use": "Folded dipole ↔ 50 Ω",
              "text": "A folded dipole has about four times the impedance of a normal dipole (≈ 292 Ω); after 4:1 it is about 73 Ω, giving roughly 1.5:1 with 50 Ω coax. Note that this is not the same impedance as a Windom (≈ 200 Ω) — do not confuse the two.",
              "zin": "≈ 292 Ω",
              "op": "÷ 4",
              "zout": "≈ 73 Ω",
              "note": "About 1.5:1 with 50 Ω coax"
            }
          ]
        },
        {
          "name": "9:1",
          "en": "LONG WIRE",
          "hint": "High-impedance long wire → 50 Ω",
          "count": "1 item",
          "rows": [
            {
              "use": "Random long wire / end-fed ↔ 50 Ω",
              "text": "Matches a high-impedance long wire to 50 Ω; commonly used with multiband long-wire antennas.",
              "zin": "High-impedance long wire",
              "op": "÷ 9",
              "zout": "50 Ω",
              "note": "No specific impedance given"
            }
          ]
        },
        {
          "name": "49:1 / 64:1",
          "en": "EFHW",
          "hint": "End-fed half-wave → 50 Ω",
          "count": "1 item",
          "rows": [
            {
              "use": "End-fed half-wave (EFHW) ↔ 50 Ω",
              "text": "An end-fed half-wave presents about 2.5–3.2 kΩ, to be matched to 50 Ω.",
              "zin": "2.5–3.2 kΩ",
              "op": "÷ 49 / ÷ 64",
              "zout": "50 Ω",
              "note": "Only states matched to 50 Ω"
            }
          ]
        }
      ],
      "trap": {
        "tag": "4:1 · PITFALL",
        "title": "Same 4:1, two different feedpoints",
        "cells": [
          {
            "name": "Windom / OCF (off-centre fed)",
            "z": "≈ 200 Ω",
            "op": "÷ 4 → 50 Ω"
          },
          {
            "name": "Folded dipole",
            "z": "≈ 292 Ω",
            "op": "÷ 4 → ≈ 73 Ω"
          }
        ],
        "note": "They are not the same impedance — do not confuse them; a folded dipole after 4:1 gives roughly 1.5:1 with 50 Ω coax."
      }
    },
    "build": {
      "title": "03 BUILD & SELECTION",
      "meta": "4 items · 3 core mixes · 2 turns ranges",
      "subhead": [
        "CORE MIX",
        "Pick by band · ferrite mix"
      ],
      "mixHead": [
        "MIX",
        "Band and use"
      ],
      "mixAria": "Core mix table",
      "mixes": [
        [
          "Type 31 · #31",
          "1–300 MHz (highest impedance at low frequencies); best for 1.8–30 MHz, especially common-mode chokes on 160/80 m"
        ],
        [
          "Type 43 · #43",
          "Suits about 5–50 MHz and the lower VHF range"
        ],
        [
          "Type 61 · #61",
          "Suits frequencies above 200 MHz (VHF/UHF)"
        ]
      ],
      "rawLabel": "SOURCE 01",
      "raw": "Choose the ferrite material by band: type 31 (1–300 MHz, highest impedance at low frequencies) suits 1.8–30 MHz best, especially for common-mode chokes on 160/80 m; type 43 suits about 5–50 MHz and the lower VHF range; type 61 suits frequencies above 200 MHz (VHF/UHF).",
      "turns": {
        "aria": "Turns scale: 4–8 turns on a toroid, 8–12 turns for an air-core ugly balun",
        "toroid": "Toroid #31 / #43 (e.g. FT-240)",
        "toroidValue": "4–8 turns",
        "air": "Air-core ugly balun",
        "airValue": "8–12 turns"
      },
      "cards": {
        "turnsTag": "Windings",
        "turnsTitle": "Wind coax on a toroid as a common-mode choke",
        "turnsText": "To make a coax common-mode choke: 4–8 turns on a #31 / #43 toroid (e.g. FT-240) cover 3.5–30 MHz; too many turns cause self-resonance through inter-turn stray capacitance, which instead lowers the impedance at the high end (only the air-core \"ugly balun\" uses 8–12 turns).",
        "powerTag": "Power",
        "powerTitle": "Use a larger core at high power",
        "powerText": "At high power use a larger toroid and leave room for heat dissipation, to avoid core saturation causing heating and distortion.",
        "pickTag": "Priority",
        "pickTitle": "Prefer a 1:1 current balun at the feedpoint",
        "pickText": "A 1:1 current balun is the most practical choice at the antenna feedpoint, preferred over a voltage balun."
      }
    }
  },
  "es": {
    "title": "Balunes y transformadores no balanceados",
    "kicker": "ANTENAS / BALUN",
    "suffix": "BALÚN Y UNUN",
    "count": "5 conceptos · 5 relaciones de impedancia · 4 consejos · 29 bloques de texto",
    "subtitle": "Balanceado a no balanceado · Transformación de impedancia · Rechazo de modo común",
    "scope": "Consulta rápida: primero separa los 5 conceptos en dirección de conversión e implementación, después lee los usos típicos según la relación de impedancia (5 en total) y, por último, elige la mezcla de núcleo, las vueltas y la potencia entre los consejos disponibles (4 en total). No ofrece calculadoras de selección, vueltas ni impedancia, ni consulta datos de dispositivos en línea.",
    "readpath": {
      "label": "RUTA DE LECTURA",
      "aria": "Orden de lectura de la página",
      "items": [
        "01Identificar tipo",
        "02Ajustar impedancia",
        "03Bobinado del choque"
      ]
    },
    "tag": "1.8–30 MHz",
    "index": {
      "aria": "Índice de 5 conceptos",
      "items": [
        "01Balún",
        "02Unun",
        "03Balún de corriente",
        "04Balún de tensión",
        "05Choque de modo común"
      ]
    },
    "figure": {
      "title": "Esquema de conversión / BALANCE",
      "ratio": "N1 : N2",
      "aria": "Esquema de conversión: coaxial no equilibrado a la izquierda, un núcleo con dos devanados en el centro y una línea equilibrada de dos hilos a la derecha",
      "legendAria": "Dos tipos de conversión",
      "legend": [
        "BALUNEquilibrado ↔ no equilibrado",
        "UNUNNo equilibrado ↔ no equilibrado · solo impedancia"
      ],
      "note": "Esquema: coaxial no equilibrado (centro + malla) a la izquierda y línea equilibrada de dos hilos a la derecha; la relación de vueltas realiza el equilibrio y la transformación de impedancia."
    },
    "readout": {
      "aria": "Totales de la página",
      "values": [
        "5",
        "5",
        "4",
        "29"
      ],
      "labels": [
        "conceptos",
        "relaciones de impedancia",
        "puntos",
        "fragmentos"
      ],
      "subs": [
        "2 direcciones de conversión · 3 implementaciones",
        "4 valores · 2 de 4:1",
        "Núcleo · vueltas · potencia · prioridad",
        "10 + 15 + 4 · conceptos / relaciones / puntos"
      ]
    },
    "identify": {
      "title": "01 TIPOS DE BALÚN",
      "meta": "5 entradas · 2 direcciones de conversión + 3 implementaciones",
      "portsAria": "Tipos de extremo",
      "subheads": [
        [
          "A · DIRECCIÓN DE CONVERSIÓN",
          "2 entradas · empieza por los dos extremos"
        ],
        [
          "B · IMPLEMENTACIÓN",
          "3 entradas · choque o transformador"
        ]
      ],
      "directions": [
        {
          "en": "BALUN",
          "term": "Balún",
          "ports": [
            "Balanceada",
            "No equilibrado"
          ],
          "text": "Balanced–Unbalanced (equilibrado–no equilibrado): transformador que conecta antenas equilibradas como el dipolo con líneas no equilibradas como el coaxial.",
          "key": [
            "Típico",
            "Antenas equilibradas como el dipolo ↔ líneas no equilibradas como el coaxial"
          ]
        },
        {
          "en": "UNUN",
          "term": "Unun",
          "ports": [
            "No equilibrado",
            "No equilibrado"
          ],
          "text": "Unbalanced–Unbalanced (no equilibrado–no equilibrado): transformador que solo cambia la impedancia (por ejemplo, adaptación de hilo largo).",
          "key": [
            "Típico",
            "Adaptación de hilo largo"
          ]
        }
      ],
      "impls": [
        {
          "en": "CURRENT",
          "tag": "Tipo de choque",
          "term": "Balún de corriente",
          "text": "Tipo de choque: usa un choque de modo común para forzar el equilibrio de corrientes y suprimir la corriente de modo común en la malla; pérdidas bajas y gran ancho de banda.",
          "chips": [
            "Fuerza el equilibrio de corrientes",
            "Suprime la corriente de modo común en la malla",
            "Bajas pérdidas · gran ancho de banda"
          ]
        },
        {
          "en": "VOLTAGE",
          "tag": "Tipo transformador",
          "term": "Balún de tensión",
          "text": "Tipo transformador: realiza el equilibrio y la transformación de impedancia mediante la relación de espiras; sencillo de construir, pero el núcleo puede saturarse.",
          "chips": [
            "Relación de espiras",
            "Construcción sencilla",
            "El núcleo puede saturarse"
          ]
        },
        {
          "en": "CHOKE",
          "tag": "Choque",
          "term": "Choque de modo común",
          "text": "Enrolle varias vueltas de coaxial en un toroide: la señal de modo diferencial pasa y la corriente de modo común (malla) se suprime, reduciendo la interferencia de RF.",
          "chips": [
            "Coaxial enrollado varias vueltas en toroide",
            "Suprime la corriente de modo común (malla)",
            "Reduce las interferencias de RF"
          ]
        }
      ],
      "pick": {
        "aria": "Conclusión de selección",
        "label": "PICK",
        "title": "Balún de corriente 1:1",
        "text": "La opción más práctica en el punto de alimentación, preferible al balún de tensión.",
        "why": [
          "Fuerza el equilibrio de corrientes · suprime la corriente de malla",
          "Balún de tensión: sencillo, pero el núcleo puede saturarse"
        ]
      }
    },
    "ratios": {
      "title": "02 RELACIONES DE IMPEDANCIA",
      "meta": "5 entradas · 4 relaciones · 1 comparación",
      "legend": [
        "Cómo leer",
        "Relación → punto de alimentación → impedancia adaptada; el paso ÷ solo usa los números mostrados y deja en blanco los valores que faltan."
      ],
      "colhead": [
        "Uso típico / descripción",
        "Lectura de transformación"
      ],
      "readLabels": [
        "Punto de alimentación",
        "Adaptado a"
      ],
      "rowNos": [
        "01",
        "02",
        "03",
        "04",
        "05"
      ],
      "groups": [
        {
          "name": "1:1",
          "en": "SIN PASO",
          "hint": "Misma impedancia · solo equilibrio",
          "count": "1 entrada",
          "rows": [
            {
              "use": "Dipolo / V invertida ↔ coaxial",
              "text": "El caso más habitual: conversión equilibrado-no equilibrado más supresión de modo común, sin cambio de impedancia.",
              "zin": "Punto de alimentación de la antena",
              "op": "Sin cambio",
              "zout": "Coaxial",
              "note": "Impedancia sin cambios"
            }
          ]
        },
        {
          "name": "4:1",
          "en": "REDUCIR",
          "hint": "Dos puntos de alimentación distintos",
          "count": "2 entradas",
          "rows": [
            {
              "use": "Windom / OCF (alimentación descentrada) ↔ 50 Ω",
              "text": "Adapta una antena equilibrada con punto de alimentación de unos 200 Ω a 50 Ω, y hace también la conversión equilibrado-no equilibrado.",
              "zin": "≈ 200 Ω",
              "op": "÷ 4",
              "zout": "50 Ω",
              "note": "200 Ω → 50 Ω"
            },
            {
              "use": "Dipolo plegado ↔ 50 Ω",
              "text": "El dipolo plegado tiene unas cuatro veces la impedancia del dipolo normal (≈ 292 Ω); tras 4:1 queda en unos 73 Ω, lo que da unos 1,5:1 con coaxial de 50 Ω. Observe que no es la misma impedancia que la de una Windom (≈ 200 Ω): no las confunda.",
              "zin": "≈ 292 Ω",
              "op": "÷ 4",
              "zout": "≈ 73 Ω",
              "note": "Unos 1,5:1 con coaxial de 50 Ω"
            }
          ]
        },
        {
          "name": "9:1",
          "en": "HILO LARGO",
          "hint": "Hilo largo de alta impedancia → 50 Ω",
          "count": "1 entrada",
          "rows": [
            {
              "use": "Hilo largo aleatorio / alimentado por el extremo ↔ 50 Ω",
              "text": "Adapta un hilo largo de alta impedancia a 50 Ω; habitual en antenas de hilo largo multibanda.",
              "zin": "Hilo largo de alta impedancia",
              "op": "÷ 9",
              "zout": "50 Ω",
              "note": "No se da una impedancia concreta"
            }
          ]
        },
        {
          "name": "49:1 / 64:1",
          "en": "EFHW",
          "hint": "Media onda alimentada por el extremo → 50 Ω",
          "count": "1 entrada",
          "rows": [
            {
              "use": "Media onda alimentada por el extremo (EFHW) ↔ 50 Ω",
              "text": "La antena de media onda alimentada por el extremo presenta unos 2,5–3,2 kΩ, que se adaptan a 50 Ω.",
              "zin": "2,5–3,2 kΩ",
              "op": "÷ 49 / ÷ 64",
              "zout": "50 Ω",
              "note": "Solo indica adaptación a 50 Ω"
            }
          ]
        }
      ],
      "trap": {
        "tag": "4:1 · OJO",
        "title": "La misma 4:1, dos puntos de alimentación distintos",
        "cells": [
          {
            "name": "Windom / OCF (alimentación descentrada)",
            "z": "≈ 200 Ω",
            "op": "÷ 4 → 50 Ω"
          },
          {
            "name": "Dipolo plegado",
            "z": "≈ 292 Ω",
            "op": "÷ 4 → ≈ 73 Ω"
          }
        ],
        "note": "No son la misma impedancia: no las confunda; el dipolo plegado tras 4:1 da unos 1,5:1 con coaxial de 50 Ω."
      }
    },
    "build": {
      "title": "03 BOBINADO Y SELECCIÓN",
      "meta": "4 entradas · 3 mezclas · 2 rangos de vueltas",
      "subhead": [
        "MEZCLA / CORE MIX",
        "Elegir por banda · mezcla de ferrita"
      ],
      "mixHead": [
        "TIPO / MIX",
        "Banda y uso"
      ],
      "mixAria": "Tabla de mezclas",
      "mixes": [
        [
          "Tipo 31 · #31",
          "1–300 MHz (mayor impedancia en baja frecuencia); el más adecuado para 1,8–30 MHz, sobre todo choques de modo común en 160/80 m"
        ],
        [
          "Tipo 43 · #43",
          "Conviene en unos 5–50 MHz y la parte baja de VHF"
        ],
        [
          "Tipo 61 · #61",
          "Conviene por encima de 200 MHz (VHF/UHF)"
        ]
      ],
      "rawLabel": "FUENTE 01",
      "raw": "Elija el material de ferrita según la banda: el tipo 31 (1–300 MHz, impedancia máxima en baja frecuencia) es el más adecuado para 1,8–30 MHz, sobre todo para choques de modo común en 160/80 m; el tipo 43 conviene en unos 5–50 MHz y la parte baja de VHF; el tipo 61, por encima de 200 MHz (VHF/UHF).",
      "turns": {
        "aria": "Escala de vueltas: 4–8 vueltas en toroide, 8–12 vueltas para el ugly balun de aire",
        "toroid": "Toroide n.º 31 / n.º 43 (p. ej. FT-240)",
        "toroidValue": "4–8 vueltas",
        "air": "Ugly balun de aire",
        "airValue": "8–12 vueltas"
      },
      "cards": {
        "turnsTag": "Bobinado",
        "turnsTitle": "Enrollar coaxial en toroide como choque de modo común",
        "turnsText": "Para hacer un choque de modo común con coaxial: 4–8 vueltas en un toroide n.º 31 / n.º 43 (p. ej. FT-240) cubren 3,5–30 MHz; demasiadas vueltas provocan autorresonancia por la capacidad parásita entre espiras, lo que reduce la impedancia en la parte alta (solo el «ugly balun» de núcleo de aire usa 8–12 vueltas).",
        "powerTag": "Potencia",
        "powerTitle": "Usar un toroide grande con alta potencia",
        "powerText": "Con gran potencia use un toroide grande y deje espacio para disipar calor, evitando que la saturación del núcleo provoque calentamiento y distorsión.",
        "pickTag": "Prioridad",
        "pickTitle": "Priorizar el balún de corriente 1:1 en el punto de alimentación",
        "pickText": "El balún de corriente 1:1 es la opción más práctica en el punto de alimentación, preferible al balún de tensión."
      }
    }
  }
} as const;

type Locale = keyof typeof COPY;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];

async function openBalunPage(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/balun");
  await expect(page.locator(".md-bn-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  expect(await page.locator("html").evaluate((el) => el.classList.contains("dark"))).toBe(
    theme === "dark",
  );
  await expect(page.locator(".md-bn-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-bn-dir p").first().textContent(), {
        message: `${locale} 方向卡译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-bn-ratios", "#md-bn-build"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

async function expectInstrumentCopy(page: Page, locale: Locale) {
  const copy = COPY[locale];
  const path = page.locator(".md-readpath");
  await expect(path).toHaveAttribute("aria-label", copy.readpath.aria);
  await expect(path.locator(".md-readpath-label")).toHaveText(copy.readpath.label);
  await expect(path.locator("[role='listitem']")).toHaveText([...copy.readpath.items]);
  await expect(page.locator(".md-domain-tag")).toHaveText([copy.tag]);

  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("aria-label", copy.readout.aria);
  const cells = band.locator("[role='listitem']");
  await expect(cells.locator("b")).toHaveText([...copy.readout.values]);
  await expect(cells.locator("span")).toHaveText([...copy.readout.labels]);
  await expect(cells.locator("i")).toHaveText([...copy.readout.subs]);
}

async function expectBalunCopy(page: Page, locale: Locale) {
  const copy = COPY[locale];
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-bn-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-bn-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  const scope = page.locator(".md-bn-scope");
  await expect(scope).toHaveText(copy.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "BALUN_CONCEPTS", "派生", "静态"]) {
    await expect(scope).not.toContainText(forbidden);
  }

  await expectInstrumentCopy(page, locale);
  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAccessibleName(copy.readpath.aria);
  await expect(readpath.locator(".md-readpath-label")).toHaveAttribute("aria-hidden", "true");
  expect(
    await readpath
      .getByRole("listitem")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "green"]);

  const index = page.locator(".md-bn-index");
  await expect(index).toHaveAttribute("role", "list");
  await expect(index).toHaveAttribute("aria-label", copy.index.aria);
  await expect(index.locator("[role='listitem']")).toHaveText([...copy.index.items]);

  const figure = page.locator(".md-bn-figure");
  await expect(figure.locator(".md-bn-figure-head span")).toHaveText([
    copy.figure.title,
    copy.figure.ratio,
  ]);
  const figBody = figure.locator(".md-bn-figure-body");
  await expect(figBody).toHaveAttribute("role", "img");
  await expect(figBody).toHaveAttribute("aria-label", copy.figure.aria);
  const figSvg = figure.locator(".md-bn-figure-svg");
  await expect(figSvg).toHaveAttribute("aria-hidden", "true");
  expect(await figSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  await expect(figSvg.locator(".md-bn-fg-ratio")).toHaveText("N1 : N2");
  await expect(figSvg.locator(".md-bn-fg-label")).toHaveText([
    "COAX · 50 Ω",
    "UNBALANCED",
    "BALANCED",
  ]);
  const figureLegend = figure.locator(".md-bn-figure-legend");
  await expect(figureLegend).toHaveAttribute("aria-label", copy.figure.legendAria);
  await expect(figureLegend.locator("[role='listitem']")).toHaveText([...copy.figure.legend]);
  await expect(figure.locator(".md-bn-figure-note")).toHaveText(copy.figure.note);

  const readout = page.locator(".md-readout-band");
  await expect(readout).toHaveAttribute("role", "list");
  await expect(readout).toHaveAccessibleName(copy.readout.aria);
  expect(
    await readout
      .getByRole("listitem")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "gold", "green"]);

  // 01 类型判读
  await expect(page.locator("#md-bn-identify .md-panel-head-title")).toHaveText(
    copy.identify.title,
  );
  await expect(page.locator("#md-bn-identify .md-panel-head-meta")).toHaveText(
    copy.identify.meta,
  );
  await expect(page.locator("#md-bn-identify .md-bn-subhead span:first-child")).toHaveText([
    copy.identify.subheads[0][0],
    copy.identify.subheads[1][0],
  ]);
  await expect(page.locator("#md-bn-identify .md-bn-subhead span:last-child")).toHaveText([
    copy.identify.subheads[0][1],
    copy.identify.subheads[1][1],
  ]);
  await expect(page.locator(".md-bn-dir")).toHaveCount(2);
  expect(
    await page
      .locator(".md-bn-dir")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["blue", "blue"]);
  await expect(page.locator(".md-bn-dir-en")).toHaveText(
    copy.identify.directions.map((d) => d.en),
  );
  await expect(page.locator(".md-bn-dir h3")).toHaveText(
    copy.identify.directions.map((d) => d.term),
  );
  await expect(page.locator(".md-bn-dir > p")).toHaveText(
    copy.identify.directions.map((d) => d.text),
  );
  expect(
    await page.locator(".md-bn-ports").evaluateAll((els) =>
      els.map((el) => ({
        role: el.getAttribute("role"),
        aria: el.getAttribute("aria-label"),
        items: Array.from(el.querySelectorAll("[role='listitem']"), (s) => ({
          text: s.textContent,
          tone: s.getAttribute("data-tone"),
        })),
      })),
    ),
  ).toEqual(
    copy.identify.directions.map((d) => ({
      role: "list",
      aria: copy.identify.portsAria,
      items: [
        { text: d.ports[0], tone: "green" },
        { text: d.ports[1], tone: "gold" },
      ],
    })),
  );
  await expect(page.locator(".md-bn-dir .md-bn-card-key span")).toHaveText(
    copy.identify.directions.map((d) => d.key[0]),
  );
  await expect(page.locator(".md-bn-dir .md-bn-card-key b")).toHaveText(
    copy.identify.directions.map((d) => d.key[1]),
  );
  await expect(page.locator(".md-bn-impl")).toHaveCount(3);
  expect(
    await page
      .locator(".md-bn-impl")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["accent", "accent", "accent"]);
  await expect(page.locator(".md-bn-impl-en")).toHaveText(copy.identify.impls.map((d) => d.en));
  await expect(page.locator(".md-bn-impl-tag")).toHaveText(copy.identify.impls.map((d) => d.tag));
  await expect(page.locator(".md-bn-impl h3")).toHaveText(copy.identify.impls.map((d) => d.term));
  await expect(page.locator(".md-bn-impl > p")).toHaveText(
    copy.identify.impls.map((d) => d.text),
  );
  expect(
    await page
      .locator(".md-bn-impl")
      .evaluateAll((els) =>
        els.map((e) => Array.from(e.querySelectorAll(".md-bn-chips span"), (s) => s.textContent)),
      ),
  ).toEqual(copy.identify.impls.map((d) => [...d.chips]));
  const pick = page.locator(".md-bn-pick");
  await expect(pick).toHaveAttribute("role", "list");
  await expect(pick).toHaveAttribute("aria-label", copy.identify.pick.aria);
  await expect(pick.locator(".md-bn-pick-label")).toHaveText(copy.identify.pick.label);
  await expect(pick.locator(".md-bn-pick-main b")).toHaveText(copy.identify.pick.title);
  await expect(pick.locator(".md-bn-pick-main span")).toHaveText(copy.identify.pick.text);
  await expect(pick.locator(".md-bn-pick-why span")).toHaveText([...copy.identify.pick.why]);
  expect(
    await pick
      .locator(".md-bn-pick-why span")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["green", "gold"]);

  // 02 阻抗比与用途
  await expect(page.locator("#md-bn-ratios .md-panel-head-title")).toHaveText(
    copy.ratios.title,
  );
  await expect(page.locator("#md-bn-ratios .md-panel-head-meta")).toHaveText(copy.ratios.meta);
  await expect(page.locator(".md-bn-ratio-legend b")).toHaveText(copy.ratios.legend[0]);
  await expect(page.locator(".md-bn-ratio-legend i")).toHaveText(copy.ratios.legend[1]);
  await expect(page.locator(".md-bn-rgroup")).toHaveCount(4);
  expect(
    await page
      .locator(".md-bn-rgroup")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["green", "accent", "blue", "gold"]);
  await expect(page.locator(".md-bn-rgroup-ratio")).toHaveText(
    copy.ratios.groups.map((g) => g.name),
  );
  await expect(page.locator(".md-bn-rgroup-en")).toHaveText(copy.ratios.groups.map((g) => g.en));
  await expect(page.locator(".md-bn-rgroup-hint")).toHaveText(copy.ratios.groups.map((g) => g.hint));
  await expect(page.locator(".md-bn-rgroup-count")).toHaveText(
    copy.ratios.groups.map((g) => g.count),
  );
  await expect(page.locator(".md-bn-colhead")).toHaveCount(4);
  expect(
    await page
      .locator(".md-bn-colhead")
      .evaluateAll((els) => els.map((e) => Array.from(e.children).map((c) => c.textContent))),
  ).toEqual(copy.ratios.groups.map(() => [...copy.ratios.colhead]));
  await expect(page.locator(".md-bn-row-no")).toHaveText([...copy.ratios.rowNos]);
  const allRows = copy.ratios.groups.flatMap((g) => [...g.rows]);
  await expect(page.locator(".md-bn-row-use")).toHaveText(allRows.map((r) => r.use));
  await expect(page.locator(".md-bn-row p")).toHaveText(allRows.map((r) => r.text));
  expect(
    await page.locator(".md-bn-row").evaluateAll((rows) =>
      rows.map((r) => ({
        tone: r.getAttribute("data-tone"),
        labels: Array.from(r.querySelectorAll(".md-bn-read-pair i"), (e) => e.textContent),
        values: Array.from(r.querySelectorAll(".md-bn-read-pair b"), (e) => e.textContent),
        op: r.querySelector(".md-bn-read-op")?.textContent,
        note: r.querySelector(".md-bn-read-note")?.textContent,
      })),
    ),
  ).toEqual(
    allRows.map((r, i) => ({
      tone: i === 2 ? "gold" : "",
      labels: [...copy.ratios.readLabels],
      values: [r.zin, r.zout],
      op: r.op,
      note: r.note,
    })),
  );
  const trap = page.locator(".md-bn-trap");
  await expect(trap).toHaveAttribute("data-tone", "gold");
  await expect(trap.locator(".md-bn-trap-tag")).toHaveText(copy.ratios.trap.tag);
  await expect(trap.locator(".md-bn-trap-head b")).toHaveText(copy.ratios.trap.title);
  await expect(trap.locator(".md-bn-trap-cell")).toHaveCount(2);
  expect(
    await trap.locator(".md-bn-trap-cell").evaluateAll((els) =>
      els.map((e) => [
        e.querySelector("span")?.textContent,
        e.querySelector("b")?.textContent,
        e.querySelector("i")?.textContent,
      ]),
    ),
  ).toEqual(copy.ratios.trap.cells.map((c) => [c.name, c.z, c.op]));
  await expect(trap.locator(".md-bn-trap-note")).toHaveText(copy.ratios.trap.note);

  // 03 绕制与选型
  await expect(page.locator("#md-bn-build .md-panel-head-title")).toHaveText(copy.build.title);
  await expect(page.locator("#md-bn-build .md-panel-head-meta")).toHaveText(copy.build.meta);
  await expect(page.locator("#md-bn-build .md-bn-subhead span:first-child")).toHaveText(
    copy.build.subhead[0],
  );
  await expect(page.locator("#md-bn-build .md-bn-subhead span:last-child")).toHaveText(
    copy.build.subhead[1],
  );
  const mix = page.locator(".md-bn-mix").getByRole("table");
  await expect(mix).toHaveAccessibleName(copy.build.mixAria);
  await expect(mix).toHaveAttribute("data-slot", "table");
  await expect(mix.locator("thead th[scope='col']")).toHaveText([...copy.build.mixHead]);
  expect(
    await mix
      .locator("tbody tr")
      .evaluateAll((rows) =>
        rows.map((r) => Array.from(r.querySelectorAll("td"), (td) => td.textContent)),
      ),
  ).toEqual(copy.build.mixes.map((row) => [...row]));
  await expect(page.locator(".md-bn-raw span")).toHaveText(copy.build.rawLabel);
  await expect(page.locator(".md-bn-raw")).toContainText(copy.build.raw);
  const turns = page.locator(".md-bn-turns");
  await expect(turns).toHaveAttribute("role", "img");
  await expect(turns).toHaveAttribute("aria-label", copy.build.turns.aria);
  await expect(turns.locator(".md-bn-turns-head span")).toHaveText(copy.build.turns.toroid);
  await expect(turns.locator(".md-bn-turns-head b")).toHaveText(copy.build.turns.toroidValue);
  await expect(turns.locator(".md-bn-turns-scale span")).toHaveText(["0", "4", "8", "12"]);
  await expect(turns.locator(".md-bn-turns-row span")).toHaveText(copy.build.turns.air);
  await expect(turns.locator(".md-bn-turns-row b")).toHaveText(copy.build.turns.airValue);
  expect(
    await turns.locator(".md-bn-turns-track i").evaluateAll((els) =>
      els.map((e) => [
        e.getAttribute("data-kind"),
        (e as HTMLElement).style.left,
        (e as HTMLElement).style.width,
      ]),
    ),
  ).toEqual([
    ["toroid", "33.33%", "33.33%"],
    ["air", "66.66%", "33.34%"],
  ]);
  await expect(page.locator(".md-bn-card-head .md-mono")).toHaveText([
    "02 · TURNS",
    "03 · POWER",
    "04 · PICK",
  ]);
  await expect(page.locator(".md-bn-card-tag")).toHaveText([
    copy.build.cards.turnsTag,
    copy.build.cards.powerTag,
    copy.build.cards.pickTag,
  ]);
  await expect(page.locator(".md-bn-build-card h3")).toHaveText([
    copy.build.cards.turnsTitle,
    copy.build.cards.powerTitle,
    copy.build.cards.pickTitle,
  ]);
  await expect(page.locator(".md-bn-card-text")).toHaveText([
    copy.build.cards.turnsText,
    copy.build.cards.powerText,
    copy.build.cards.pickText,
  ]);
  expect(
    await page
      .locator(".md-bn-build-card")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["green", "gold"]);
}

test("现代风巴伦与不平衡变压器：页头转换示意、类型判读、阻抗比与用途、绕制与选型", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBalunPage(page);
  await revealAll(page);
  await expectBalunCopy(page, "zh");

  // 页头右栏 320px，转换示意 SVG 高度封顶 150px；桌面保持自然坐标系。
  expect(Math.round((await page.locator(".md-bn-head-side").boundingBox())!.width)).toBe(320);
  const figure = await page.locator(".md-bn-figure-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    const core = Array.from(svg.querySelectorAll(".md-bn-fg-core"), (c) => ({
      x1: Number(c.getAttribute("x1")),
      x2: Number(c.getAttribute("x2")),
    }));
    return {
      h: box.height,
      vb,
      core,
      coils: svg.querySelectorAll(".md-bn-fg-coil").length,
      lines: svg.querySelectorAll(".md-bn-fg-line").length,
      shield: getComputedStyle(svg.querySelector(".md-bn-fg-shield")!).vectorEffect,
    };
  });
  expect(figure.h).toBeLessThanOrEqual(150.5);
  expect(figure.vb).toEqual([0, 0, 320, 150]);
  expect(figure.core).toEqual([
    { x1: 146, x2: 146 },
    { x1: 154, x2: 154 },
  ]);
  expect(figure.coils).toBe(2);
  expect(figure.lines).toBe(7);
  expect(figure.shield).toBe("non-scaling-stroke");

  // 三块面板走 ModernPanel 默认正文内距：上下左右一致 14px，内容不贴四边。
  const panelInsets = await page.evaluate(() =>
    ["md-bn-identify", "md-bn-ratios", "md-bn-build"].map((id) => {
      const section = document.getElementById(id)!;
      const body = section.querySelector(".md-panel-body")!;
      const cs = getComputedStyle(body);
      const bodyRect = body.getBoundingClientRect();
      const first = body.firstElementChild!.getBoundingClientRect();
      const last = body.lastElementChild!.getBoundingClientRect();
      return {
        padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
        top: Math.round(first.top - bodyRect.top),
        right: Math.round(bodyRect.right - last.right),
        bottom: Math.round(bodyRect.bottom - last.bottom),
        left: Math.round(first.left - bodyRect.left),
      };
    }),
  );
  for (const item of panelInsets) {
    expect(item.padding).toEqual(["14px", "14px", "14px", "14px"]);
    expect(item.top).toBe(14);
    expect(item.right).toBe(14);
    expect(item.bottom).toBe(14);
    expect(item.left).toBe(14);
  }

  // 无设计板专用面板、类名与签名徽标。
  expect(await page.locator("[class*='s9-']").count()).toBe(0);
  const pageText = (await page.locator(".md-bn-page").textContent()) ?? "";
  for (const forbidden of [
    "STATIC ·",
    "SIG ·",
    "版式状态",
    "数据契约",
    "族级参考",
    "逐字照录",
    "原文顺序",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  const tones = await page
    .locator(".md-bn-page [data-tone]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(tones).toEqual(expect.arrayContaining(["blue", "accent", "green", "gold"]));
});

test("现代风巴伦与不平衡变压器：转换示意按宽度重绘、磁芯居中、比例锁定", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBalunPage(page);
  const measure = () =>
    page.locator(".md-bn-figure-svg").evaluate((el) => {
      const svg = el as SVGSVGElement;
      const box = svg.getBoundingClientRect();
      const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
      const m = svg.getScreenCTM()!;
      const card = svg.closest(".md-bn-figure")!.getBoundingClientRect();
      const cores = Array.from(svg.querySelectorAll(".md-bn-fg-core"), (c) =>
        Number(c.getAttribute("x1")),
      );
      const ratio = Number(svg.querySelector(".md-bn-fg-ratio")!.getAttribute("x"));
      const load = svg.querySelector(".md-bn-fg-load")!.getAttribute("d");
      return {
        box: box.toJSON(),
        cardWidth: card.width,
        vb,
        scale: [m.a, m.d],
        cores,
        ratio,
        load,
      };
    });
  const desktop = await measure();
  expect(desktop.cardWidth).toBeCloseTo(320, 0);
  expect(desktop.box.height).toBeLessThanOrEqual(141.7);
  expect(desktop.vb).toEqual([0, 0, 320, 150]);
  expect(Math.abs(desktop.scale[0] - desktop.scale[1])).toBeLessThan(0.02);
  expect(desktop.cores).toEqual([146, 154]);
  expect(desktop.load).toBe("M262 56l30-8 M262 94l30 8");

  // 1024：仍为桌面两列，右栏保持 320px，坐标不变。
  await page.setViewportSize({ width: 1024, height: 1000 });
  await settleFrames(page);
  const at1024 = await measure();
  expect(at1024.vb).toEqual([0, 0, 320, 150]);
  expect(at1024.cardWidth).toBeCloseTo(320, 0);

  // 1023：示意落到页头下方铺满整宽，viewBox 随宽度展宽、高度封顶 150px，磁芯保持原尺寸居中。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tablet = await measure();
  expect(tablet.box.width).toBeGreaterThan(desktop.box.width + 200);
  expect(tablet.box.height).toBeLessThanOrEqual(150.5);
  expect(tablet.vb[2]).toBeGreaterThan(desktop.vb[2]);
  expect(tablet.vb[3]).toBe(150);
  expect(Math.abs(tablet.vb[2] - (150 * tablet.box.width) / tablet.box.height)).toBeLessThan(1.5);
  expect(Math.abs(tablet.scale[0] - tablet.scale[1])).toBeLessThan(0.02);
  expect(tablet.cores[1] - tablet.cores[0]).toBe(8);
  expect(tablet.cores[0]).toBeCloseTo(tablet.vb[2] / 2 - 10 - 4, 0);
  expect(tablet.ratio).toBeCloseTo(tablet.vb[2] / 2 - 10, 0);
  expect(tablet.load).toMatch(/^M\d+(?:\.\d+)? 56l30-8 M\d+(?:\.\d+)? 94l30 8$/);
  const sideWidth = await page
    .locator(".md-bn-head-side")
    .evaluate((el) => el.getBoundingClientRect().width);
  const headWidth = await page
    .locator(".md-page-head")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(sideWidth).toBeCloseTo(headWidth, 0);
});

test("现代风巴伦与不平衡变压器：材质表窄屏可键盘横滚，展宽后退出 Tab 序", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openBalunPage(page);
  await revealAll(page);
  const build = page.locator("#md-bn-build");
  const mix = build.locator(".md-bn-mix");
  await expect(mix).toHaveAttribute("role", "region");
  await expect(mix).toHaveAccessibleName(COPY.zh.build.mixAria);
  await expect(mix.getByRole("table")).toHaveAccessibleName(COPY.zh.build.mixAria);

  // 只读面板没有相邻控件；临时用表前后两段文字标出 Tab 的起点和终点，不改滚动区。
  const before = build.locator(".md-bn-subhead");
  const after = build.locator(".md-bn-raw");
  await before.evaluate((el) => el.setAttribute("tabindex", "-1"));
  await after.evaluate((el) => el.setAttribute("tabindex", "0"));
  await before.press("Tab");
  await expect(mix).toBeFocused();
  expect(await mix.evaluate((el) => el.scrollLeft)).toBe(0);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => mix.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

  await page.setViewportSize({ width: 1440, height: 844 });
  await expect(mix).not.toHaveAttribute("tabindex");
  await expect(mix).not.toHaveAttribute("role");
  await expect(mix).not.toHaveAttribute("aria-label");
  await before.press("Tab");
  await expect(after).toBeFocused();
});

test("现代风巴伦与不平衡变压器：原地切换语言时读数、卡片与匝数尺同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openBalunPage(page);
  // 先让两个延迟面板用中文挂载，否则切换后的首次渲染会掩盖旧文案残留。
  await revealAll(page);
  const check = async (locale: Locale) => {
    const c = COPY[locale];
    await expectInstrumentCopy(page, locale);
    await expect(page.locator(".md-bn-index [role='listitem']")).toHaveText([...c.index.items]);
    await expect(page.locator(".md-bn-dir h3")).toHaveText(
      c.identify.directions.map((d) => d.term),
    );
    await expect(page.locator(".md-bn-dir > p")).toHaveText(
      c.identify.directions.map((d) => d.text),
    );
    await expect(page.locator(".md-bn-pick-main span")).toHaveText(c.identify.pick.text);
    await expect(page.locator(".md-bn-row p")).toHaveText(
      c.ratios.groups.flatMap((g) => g.rows.map((r) => r.text)),
    );
    await expect(page.locator(".md-bn-read-pair b")).toHaveText(
      c.ratios.groups.flatMap((g) => g.rows.flatMap((r) => [r.zin, r.zout])),
    );
    await expect(page.locator(".md-bn-trap-note")).toHaveText(c.ratios.trap.note);
    await expect(page.locator(".md-bn-mix")).toHaveAttribute("aria-label", c.build.mixAria);
    await expect(page.locator(".md-bn-mix-tbl")).toHaveAttribute("aria-label", c.build.mixAria);
    await expect(page.locator(".md-bn-mix-tbl td")).toHaveText(c.build.mixes.flat());
    await expect(page.locator(".md-bn-turns")).toHaveAttribute("aria-label", c.build.turns.aria);
    await expect(page.locator(".md-bn-card-text")).toHaveText([
      c.build.cards.turnsText,
      c.build.cards.powerText,
      c.build.cards.pickText,
    ]);
    await expect(page.locator(".md-bn-figure-note")).toHaveText(c.figure.note);
    await expect(page.locator(".md-bn-raw")).toContainText(c.build.raw);
  };
  await check("zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await check(locale);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风巴伦与不平衡变压器：${locale} 译文`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openBalunPage(page, { locale });
    await revealAll(page);
    await expectBalunCopy(page, locale);
  });

  test(`现代风巴伦与不平衡变压器：${locale} 各档版式与图示比例`, async ({ page }) => {
    await openBalunPage(page, { locale });
    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const leafSelectors = [
          ".md-bn-scope",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-bn-index span",
          ".md-domain-tag",
          ".md-bn-figure-head span",
          ".md-bn-figure-legend span",
          ".md-bn-figure-note",
          ".md-readout-band b",
          ".md-readout-band span",
          ".md-readout-band i",
          ".md-bn-subhead span",
          ".md-bn-no",
          ".md-bn-dir-en",
          ".md-bn-dir h3",
          ".md-bn-dir p",
          ".md-bn-ports span",
          ".md-bn-card-key span",
          ".md-bn-card-key b",
          ".md-bn-impl-en",
          ".md-bn-impl-tag",
          ".md-bn-impl h3",
          ".md-bn-impl p",
          ".md-bn-chips span",
          ".md-bn-pick-label",
          ".md-bn-pick-main b",
          ".md-bn-pick-main span",
          ".md-bn-pick-why span",
          ".md-bn-ratio-legend b",
          ".md-bn-ratio-legend i",
          ".md-bn-rgroup-ratio",
          ".md-bn-rgroup-en",
          ".md-bn-rgroup-hint",
          ".md-bn-rgroup-count",
          ".md-bn-colhead span",
          ".md-bn-row-no",
          ".md-bn-row-use",
          ".md-bn-row p",
          ".md-bn-read-pair i",
          ".md-bn-read-pair b",
          ".md-bn-read-op",
          ".md-bn-read-note",
          ".md-bn-trap-tag",
          ".md-bn-trap-head b",
          ".md-bn-trap-cell span",
          ".md-bn-trap-cell b",
          ".md-bn-trap-cell i",
          ".md-bn-trap-note",
          ".md-bn-mix-tbl th",
          ".md-bn-mix-tbl td",
          ".md-bn-raw span",
          ".md-bn-raw",
          ".md-bn-card-head .md-mono",
          ".md-bn-card-tag",
          ".md-bn-build-card h3",
          ".md-bn-card-text",
          ".md-bn-turns-head span",
          ".md-bn-turns-head b",
          ".md-bn-turns-scale span",
          ".md-bn-turns-row span",
          ".md-bn-turns-row b",
          ".md-panel-head-title",
          ".md-panel-head-meta",
        ];
        const leafLabels = Array.from(
          document.querySelectorAll(leafSelectors.join(", ")),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-bn-index span, .md-domain-tag, .md-bn-figure-legend span, .md-readout-band [role='listitem'], .md-bn-dir, .md-bn-impl, .md-bn-pick, .md-bn-row, .md-bn-trap, .md-bn-trap-cell, .md-bn-build-card, .md-bn-turns, .md-bn-raw, .md-bn-chips span, .md-bn-ports span, .md-bn-card-key, .md-bn-colhead span",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return {
              text: el.textContent,
              overflow: Math.max(
                parent.left - box.left,
                box.right - parent.right,
                el.scrollWidth - el.clientWidth,
                el.scrollHeight - el.clientHeight,
              ),
            };
          },
        );
        const svg = document.querySelector<SVGSVGElement>(".md-bn-figure-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const svgVb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        const svgCtm = svg.getScreenCTM()!;
        const mix = q(".md-bn-mix");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-bn-head-side").width,
          headGap: Math.round(rect(".md-bn-head-main").top - rect(".md-page-head-actions").bottom),
          tagW: rect(".md-domain-tag").width,
          tagH: rect(".md-domain-tag").height,
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          readoutStacked: rect(".md-readout-band span").top >= rect(".md-readout-band b").bottom,
          directionsCols: cols(".md-bn-directions"),
          implsCols: cols(".md-bn-impls"),
          cardFonts: Array.from(document.querySelectorAll(".md-bn-dir, .md-bn-impl"), (card) => {
            const title = getComputedStyle(card.querySelector("h3")!);
            const body = getComputedStyle(card.querySelector("p")!);
            return [title.fontSize, body.fontSize, body.lineHeight];
          }),
          rowCols: cols(".md-bn-row"),
          colheadDisplay: cs(".md-bn-colhead").display,
          trapPairCols: cols(".md-bn-trap-pair"),
          pickCols: cols(".md-bn-pick"),
          buildCardsCols: cols(".md-bn-build-cards"),
          mixOverflowX: cs(".md-bn-mix").overflowX,
          mixWidth: mix.clientWidth,
          mixScrollWidth: mix.scrollWidth,
          mixAttrs: ["role", "tabindex", "aria-label"].map((name) => mix.getAttribute(name)),
          mixPads: Array.from(mix.querySelectorAll("th, td"), (cell) => getComputedStyle(cell).padding),
          panelPads: ["md-bn-identify", "md-bn-ratios", "md-bn-build"].map((id) => {
            const pad = getComputedStyle(q(`#${id} .md-panel-body`));
            return [pad.paddingTop, pad.paddingRight, pad.paddingBottom, pad.paddingLeft].join(" ");
          }),
          turnsBars: document.querySelectorAll(".md-bn-turns-track i").length,
          svgW: svgBox.width,
          svgH: svgBox.height,
          svgVb,
          svgScale: [svgCtm.a, svgCtm.d],
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 标签或脚注裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, tag).toBeCloseTo(320, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(width < 720 ? 14 : 24);
      }
      expect(layout.tagW, `${tag} 领域标签不拉伸`).toBeLessThan(layout.sideW);
      expect(layout.tagH, `${tag} 领域标签`).toBe(24);
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 长词读法索引`).toBe(width < 480 ? 1 : 3);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.readoutCols, `${tag} 读数带`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe(width < 480 ? "21px" : "24px");
      expect(layout.readoutStacked, `${tag} 标签在数字下方`).toBe(true);
      expect(layout.directionsCols, `${tag} 方向卡`).toBe(width >= 640 ? 2 : 1);
      expect(layout.implsCols, `${tag} 实现卡`).toBe(width >= 1024 ? 3 : width >= 900 ? 2 : 1);
      expect(layout.cardFonts, `${tag} 方向卡与实现卡标题、正文和行高`).toEqual(
        Array(5).fill(["16px", "12.5px", "20px"]),
      );
      expect(layout.rowCols, `${tag} 阻抗比行`).toBe(width >= 1024 ? 3 : width >= 720 ? 2 : 1);
      expect(layout.colheadDisplay, `${tag} 列头`).toBe(width >= 720 ? "grid" : "none");
      expect(layout.trapPairCols, `${tag} 易混对照`).toBe(width >= 640 ? 2 : 1);
      expect(layout.pickCols, `${tag} 结论条`).toBe(width >= 900 ? 3 : width >= 640 ? 2 : 1);
      expect(layout.buildCardsCols, `${tag} 绕制卡`).toBe(width >= 900 ? 2 : 1);
      expect(layout.mixOverflowX, `${tag} 材质表滚动`).toBe("auto");
      expect(layout.mixScrollWidth, `${tag} 材质表最小宽度`).toBe(Math.max(480, layout.mixWidth));
      expect(layout.mixAttrs, `${tag} 材质表仅溢出时提供可聚焦的命名区域`).toEqual(
        layout.mixScrollWidth > layout.mixWidth
          ? ["region", "0", COPY[locale].build.mixAria]
          : [null, null, null],
      );
      expect(layout.mixPads, `${tag} 材质表表头和正文紧凑内距（贴边首末列 14px）`).toEqual(
        Array.from({ length: 4 }, () => ["4px 10px 4px 14px", "4px 14px 4px 10px"]).flat(),
      );
      expect(layout.turnsBars, `${tag} 匝数尺两段`).toBe(2);
      expect(layout.panelPads, `${tag} 面板正文四向内距`).toEqual([
        "14px 14px 14px 14px",
        "14px 14px 14px 14px",
        "14px 14px 14px 14px",
      ]);
      expect(layout.svgH, `${tag} 转换示意高度上限`).toBeLessThanOrEqual(150.5);
      expect(layout.svgVb[3], tag).toBe(150);
      expect(layout.svgVb[2], `${tag} 转换示意按宽度重绘`).toBeGreaterThanOrEqual(320);
      expect(
        Math.abs(layout.svgVb[2] - (150 * layout.svgW) / layout.svgH),
        `${tag} 转换示意 viewBox 比例`,
      ).toBeLessThan(1.5);
      expect(
        Math.abs(layout.svgScale[0] - layout.svgScale[1]),
        `${tag} 转换示意不拉伸`,
      ).toBeLessThan(0.02);
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风巴伦与不平衡变压器：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openBalunPage(page, { theme, locale });
    await revealAll(page);
    await waitSettled(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风巴伦与不平衡变压器：保留旧版页头与三段卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/balun");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-bn-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("Windom");
  expect(mainText).toContain("阻抗比与用途");
  expect(mainText).toContain("绕制与选型要点");
});
