import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线匹配与馈线（`/feedline`，S9 匹配链路台 MATCHING LINE BENCH）。
 *
 * 覆盖：页头派生计数与 340px 驻波表（`<720` 换成五档速览；`<1024` 铺满整宽并按自身宽度重绘、
 * 高度封顶 150px）/ 4 项读数 / 01 三组 7 条馈线册（损耗条与速度因子）/ 02 链路位 + 3 张器件卡 +
 * 2 × 2 读数卡 / 03 五档失配阶梯（反射条 + 回波 / 失配损耗）；三语 × 13 档宽度版式与溢出、
 * 图示比例与画布、深浅色 axe 扫描；像素风保留旧版三段卡片。
 */

const COPY = {
  "zh": {
    "title": "天线匹配与馈线",
    "kicker": "ANTENNAS / FEEDLINE",
    "suffix": "MATCHING & FEEDLINE",
    "count": "7 馈线 · 7 概念 · 5 失配档 · 45 段文字",
    "subtitle": "同轴电缆 · 巴伦 · 天调 · 驻波比",
    "scope": "只做速查：先按 50 Ω / 75 Ω / 平衡线选馈线，再把巴伦与天调放回链路，最后用驻波比、反射系数与回波损耗读失配。损耗计算器属于 /tools#feedline-loss。",
    "readpath": {
      "label": "读法索引",
      "aria": "本页读法顺序",
      "items": [
        "01选馈线",
        "02放器件",
        "03读失配"
      ]
    },
    "gauge": {
      "title": "驻波表 / VSWR",
      "flag": "5 档",
      "legendAria": "驻波比档位",
      "legend": [
        "1.0完全匹配",
        "2.0多数电台",
        ">3需检查"
      ],
      "note": "示意：横轴按反射系数展开；点位对应下方 03 失配阶梯，0% / >25% 为端点推得。",
      "liteAria": "五档驻波比速览",
      "lite": [
        "1.0完全匹配 · 0%",
        "1.5可接受 · 约 4%",
        "2.0多数电台 · 约 11%",
        "3.0可能降功率 · 约 25%",
        ">3需检查 · > 25%"
      ]
    },
    "readout": {
      "aria": "本页规模读数",
      "labels": [
        "条馈线",
        "条概念",
        "档失配",
        "条相关"
      ],
      "subs": [
        "5 × 50Ω · 1 × 75Ω · 1 平衡",
        "2 器件 · 1 条件 · 4 读数",
        "1.0:1 → >3:1",
        "天线型式 · 线材与连接器 · 天线调试 · 测量仪表"
      ]
    },
    "lines": {
      "title": "01 馈线册 / FEEDLINE ATLAS",
      "meta": "7 条 · 3 组",
      "foot": "损耗条对应 14 MHz 参考损耗，条长按 0–12 dB/100m 线性；75Ω 同轴与梯形线不画损耗条，改列速度因子。",
      "colhead": [
        "型号 / 阻抗",
        "14 MHz 参考损耗 · dB/100m",
        "速度因子 · VELOCITY FACTOR",
        "损耗 / 速度因子"
      ],
      "groups": [
        {
          "name": "50 Ω 同轴",
          "en": "COAX · 50 Ω",
          "count": "5 条",
          "tone": "blue"
        },
        {
          "name": "75 Ω 同轴",
          "en": "COAX · 75 Ω",
          "count": "1 条",
          "tone": "gold"
        },
        {
          "name": "平衡馈线",
          "en": "BALANCED",
          "count": "1 条",
          "tone": "green"
        }
      ],
      "kinds": [
        "细同轴",
        "粗同轴",
        "极细同轴",
        "低损耗粗同轴",
        "电视用",
        "平衡"
      ],
      "rows": [
        {
          "name": "RG-58",
          "z": "50 Ω",
          "desc": "细同轴，损耗较高（14MHz 约 6 dB/100m），适合短距离与便携。"
        },
        {
          "name": "RG-8X",
          "z": "50 Ω",
          "desc": "细同轴，损耗适中（14MHz 约 4 dB/100m），常用。"
        },
        {
          "name": "RG-213",
          "z": "50 Ω",
          "desc": "粗同轴，损耗低（14MHz 约 3 dB/100m），基地台常用。"
        },
        {
          "name": "RG-174",
          "z": "50 Ω",
          "desc": "极细同轴，损耗高（14MHz 约 11 dB/100m），仅用于短跳线。"
        },
        {
          "name": "LMR-400",
          "z": "50 Ω",
          "desc": "低损耗粗同轴（14MHz 约 2 dB/100m），UHF/高频段表现好。"
        },
        {
          "name": "75 Ω 同轴（RG-59 / RG-6）",
          "z": "75 Ω",
          "desc": "电视用，业余中用作接收与特殊匹配。速度因子随介质而异：实体聚乙烯 RG-59 约 0.66，泡沫介质的 RG-6 约 0.82。"
        },
        {
          "name": "平行双线 / 梯形线",
          "z": "300/450 Ω",
          "desc": "平衡馈线，损耗极低，需配巴伦转换；450Ω 梯形线速度因子约 0.88–0.95。"
        }
      ],
      "reads": [
        "约 6 dB/100m",
        "约 4 dB/100m",
        "约 3 dB/100m",
        "约 11 dB/100m",
        "约 2 dB/100m"
      ],
      "readLabels": [
        "14 MHz 损耗",
        "速度因子",
        "损耗"
      ],
      "vfLabels": [
        "RG-59 · 实体聚乙烯",
        "RG-6 · 泡沫介质",
        "450Ω 梯形线 · 速度因子"
      ],
      "veryLow": "极低"
    },
    "match": {
      "title": "02 匹配与读数 / MATCHING",
      "meta": "7 条 · 2 器件 · 1 条件 · 4 读数",
      "foot": "前 3 条是链路里的器件与条件，后 4 条是读失配的四个量；链路位只标 ATU 与巴伦的位置，实际安装顺序随设备而定。",
      "chainAria": "典型匹配链路示意",
      "chain": [
        [
          "01",
          "发射机",
          "50 Ω"
        ],
        [
          "02",
          "天调",
          "ATU"
        ],
        [
          "03",
          "馈线",
          "FEEDLINE"
        ],
        [
          "04",
          "巴伦",
          "BALUN"
        ],
        [
          "05",
          "天线",
          "ANTENNA"
        ]
      ],
      "notes": [
        "天调把天线系统阻抗变换到发射机所需的 50Ω",
        "巴伦连接平衡天线与不平衡馈线，兼作阻抗变换"
      ],
      "note": "示意：典型链路是 发射机 → 天调 → 馈线 → 巴伦 → 天线；实际安装顺序随设备而定，只用来标出 ATU 与巴伦的位置。",
      "subheads": [
        "DEVICE & CONDITION",
        "READINGS"
      ],
      "subcounts": [
        "3 条 · 先看链路里的位置",
        "4 条 · 再读失配"
      ],
      "devTags": [
        "器件 · 平衡转换",
        "器件 · 阻抗变换",
        "条件 · 源 / 线 / 负载一致"
      ],
      "devReads": [
        "1:1 / 4:1 / 9:1",
        "不提高辐射效率 · 不减小馈线损耗",
        "最大传输功率 · 最小反射"
      ],
      "readingTags": [
        "读数 01",
        "读数 02",
        "读数 03",
        "读数 04"
      ],
      "keyLabels": [
        "理想",
        "公式",
        "换算",
        "读数方向"
      ],
      "readValues": [
        "1:1",
        "|Γ| = (VSWR−1)/(VSWR+1)",
        "RL = 20·lg(1/|Γ|)",
        "越大越匹配"
      ],
      "terms": [
        "巴伦 Balun",
        "天线调谐器",
        "阻抗匹配",
        "驻波比 VSWR",
        "反射系数",
        "VSWR ↔ 回波损耗",
        "回波损耗"
      ],
      "texts": [
        "平衡-不平衡转换器，连接平衡天线（偶极）与不平衡馈线（同轴），兼作阻抗变换（1:1、4:1、9:1）。",
        "把天线系统阻抗变换到发射机所需的 50Ω，使末级输出满功率并保护功放；但不提高天线辐射效率，也不减小馈线损耗。",
        "源、馈线、负载三者阻抗一致时传输功率最大、反射最小。",
        "反射波与入射波叠加形成的驻波最大值与最小值之比，理想为 1:1。",
        "反射电压与入射电压之比，|Γ| = (VSWR-1)/(VSWR+1)。",
        "1.5:1 → 14.0 dB；2:1 → 9.5 dB；3:1 → 6.0 dB（RL = 20·lg(1/|Γ|)）。",
        "入射功率与反射功率之比的分贝数，越大表示匹配越好。惯例取正值 RL = −20·lg|Γ| = 20·lg(1/|Γ|)；若仪表给出负值，那是 S11（反射系数 dB）。"
      ],
      "convert": [
        [
          "1.5:1",
          "14.0 dB"
        ],
        [
          "2:1",
          "9.5 dB"
        ],
        [
          "3:1",
          "6.0 dB"
        ]
      ],
      "rlFormula": "RL = −20·lg|Γ| = 20·lg(1/|Γ|)",
      "rlNote": "正值 = 回波损耗 · 负值 = S11"
    },
    "ladder": {
      "title": "03 失配阶梯 / SWR LADDER",
      "meta": "5 档 · 1.0:1 → >3:1",
      "foot": "1:1 时没有反射，失配损耗为 0 dB。驻波比超过 3:1 时，反射功率超过 25%；与 3:1 时相比，回波损耗更低，失配损耗更高。",
      "legendAria": "失配的三个读数",
      "legend": [
        [
          "反射功率",
          "条长 · 0–30%"
        ],
        [
          "回波损耗",
          "dB 值或变化方向"
        ],
        [
          "失配损耗",
          "dB 值或变化方向"
        ]
      ],
      "note": "三个口径并列，不是同一个量；回波损耗与失配损耗不要混读。",
      "states": [
        "完全匹配",
        "可接受",
        "多数电台",
        "可能降功率",
        "需检查"
      ],
      "vswrs": [
        "1.0:1",
        "1.5:1",
        "2.0:1",
        "3.0:1",
        "> 3:1"
      ],
      "pcts": [
        "0%",
        "约 4%",
        "约 11%",
        "约 25%",
        "> 25%"
      ],
      "rls": [
        "—",
        "14.0 dB",
        "9.5 dB",
        "6.0 dB",
        "更低"
      ],
      "mls": [
        "0 dB",
        "0.18 dB",
        "0.51 dB",
        "1.25 dB",
        "更高"
      ],
      "texts": [
        "完全匹配，功率全部传输。",
        "反射约 4%，回波损耗 14.0 dB，失配损耗约 0.18 dB，可接受。",
        "反射约 11%，回波损耗 9.5 dB，失配损耗约 0.51 dB，多数电台可正常工作。",
        "反射约 25%，回波损耗 6.0 dB，失配损耗约 1.25 dB，电台可能自动降功率。",
        "反射严重，需检查天线或馈线。现代电台会自动降功率保护，不会立即损毁，但效率低下的馈线损耗会被反复反射放大。"
      ]
    }
  },
  "en": {
    "title": "Matching & Feedlines",
    "kicker": "ANTENNAS / FEEDLINE",
    "suffix": "MATCHING & FEEDLINE",
    "count": "7 feedlines · 7 concepts · 5 mismatch steps · 45 text blocks",
    "subtitle": "Coax · baluns · ATUs · SWR",
    "scope": "Quick reference: first pick a feedline from 50 Ω coax, 75 Ω coax and balanced line, then put the balun and ATU back into the chain, and finally read mismatch with VSWR, reflection coefficient and return loss. The loss calculator lives at /tools#feedline-loss.",
    "readpath": {
      "label": "READ PATH",
      "aria": "Reading order for this page",
      "items": [
        "01Pick a line",
        "02Place parts",
        "03Read mismatch"
      ]
    },
    "gauge": {
      "title": "VSWR meter",
      "flag": "5 steps",
      "legendAria": "VSWR steps",
      "legend": [
        "1.0Perfect match",
        "2.0Most rigs",
        ">3Check"
      ],
      "note": "Illustration: the horizontal axis is stretched by reflection coefficient; the points match the 03 SWR ladder below, and 0% / >25% are end points derived from the neighbouring steps.",
      "liteAria": "Five VSWR steps at a glance",
      "lite": [
        "1.0Perfect match · 0%",
        "1.5Acceptable · about 4%",
        "2.0Most rigs · about 11%",
        "3.0May reduce power · about 25%",
        ">3Check · > 25%"
      ]
    },
    "readout": {
      "aria": "Page totals",
      "labels": [
        "feedlines",
        "concepts",
        "mismatch steps",
        "related topics"
      ],
      "subs": [
        "5 × 50 Ω · 1 × 75 Ω · 1 balanced",
        "2 devices · 1 condition · 4 readings",
        "1.0:1 → >3:1",
        "Antenna Types · Cables and connectors · Antenna Tuning · Test Instruments"
      ]
    },
    "lines": {
      "title": "01 FEEDLINE ATLAS",
      "meta": "7 items · 3 groups",
      "foot": "Loss bars show the 14 MHz reference loss on a linear 0–12 dB/100 m scale; 75 Ω coax and ladder line have no loss bar and show the velocity factor instead.",
      "colhead": [
        "Model / impedance",
        "14 MHz reference loss · dB/100m",
        "Velocity factor",
        "Loss / velocity factor"
      ],
      "groups": [
        {
          "name": "50 Ω coax",
          "en": "COAX · 50 Ω",
          "count": "5 items",
          "tone": "blue"
        },
        {
          "name": "75 Ω coax",
          "en": "COAX · 75 Ω",
          "count": "1 item",
          "tone": "gold"
        },
        {
          "name": "Balanced feedline",
          "en": "BALANCED",
          "count": "1 item",
          "tone": "green"
        }
      ],
      "kinds": [
        "Thin coax",
        "Thick coax",
        "Very thin coax",
        "Low-loss thick coax",
        "TV use",
        "Balanced"
      ],
      "rows": [
        {
          "name": "RG-58",
          "z": "50 Ω",
          "desc": "Thin coax with relatively high loss (about 6 dB/100 m at 14 MHz); suited to short runs and portable use."
        },
        {
          "name": "RG-8X",
          "z": "50 Ω",
          "desc": "Thin coax with moderate loss (about 4 dB/100 m at 14 MHz); commonly used."
        },
        {
          "name": "RG-213",
          "z": "50 Ω",
          "desc": "Thick coax with low loss (about 3 dB/100 m at 14 MHz); commonly used at base stations."
        },
        {
          "name": "RG-174",
          "z": "50 Ω",
          "desc": "Very thin coax with high loss (about 11 dB/100 m at 14 MHz); only for short patch leads."
        },
        {
          "name": "LMR-400",
          "z": "50 Ω",
          "desc": "Low-loss thick coax (about 2 dB/100 m at 14 MHz); performs well on UHF and the higher bands."
        },
        {
          "name": "75 Ω coax (RG-59 / RG-6)",
          "z": "75 Ω",
          "desc": "Used for television; in amateur work for reception and special matching. The velocity factor varies with the dielectric: about 0.66 for solid-polyethylene RG-59 and about 0.82 for foam-dielectric RG-6."
        },
        {
          "name": "Parallel two-wire line / ladder line",
          "z": "300/450 Ω",
          "desc": "A balanced feedline with very low loss; it needs a balun for conversion. 450 Ω ladder line has a velocity factor of about 0.88–0.95."
        }
      ],
      "reads": [
        "about 6 dB/100m",
        "about 4 dB/100m",
        "about 3 dB/100m",
        "about 11 dB/100m",
        "about 2 dB/100m"
      ],
      "readLabels": [
        "14 MHz loss",
        "Velocity factor",
        "Loss"
      ],
      "vfLabels": [
        "RG-59 · solid polyethylene",
        "RG-6 · foam dielectric",
        "450 Ω ladder line · velocity factor"
      ],
      "veryLow": "Very low"
    },
    "match": {
      "title": "02 MATCHING",
      "meta": "7 items · 2 devices · 1 condition · 4 readings",
      "foot": "The first three entries are the devices and condition in the chain; the last four are the quantities for reading mismatch. The chain only marks where the ATU and balun sit; the actual order depends on the station.",
      "chainAria": "Typical matching chain",
      "chain": [
        [
          "01",
          "Transmitter",
          "50 Ω"
        ],
        [
          "02",
          "ATU",
          "ATU"
        ],
        [
          "03",
          "Feedline",
          "FEEDLINE"
        ],
        [
          "04",
          "Balun",
          "BALUN"
        ],
        [
          "05",
          "Antenna",
          "ANTENNA"
        ]
      ],
      "notes": [
        "ATUTransforms the antenna-system impedance to the 50 Ω the transmitter needs",
        "BalunConnects a balanced antenna to an unbalanced feedline, also transforming impedance"
      ],
      "note": "Illustration: a typical chain is transmitter → ATU → feedline → balun → antenna; the actual order depends on the station, and the diagram only marks where the ATU and balun sit.",
      "subheads": [
        "DEVICE & CONDITION",
        "READINGS"
      ],
      "subcounts": [
        "3 items · start with their place in the chain",
        "4 items · then read mismatch"
      ],
      "devTags": [
        "Device · balanced conversion",
        "Device · impedance transformation",
        "Condition · source / line / load agree"
      ],
      "devReads": [
        "1:1 / 4:1 / 9:1",
        "Does not raise radiation efficiency · does not cut feedline loss",
        "Maximum transferred power · minimum reflection"
      ],
      "readingTags": [
        "Reading 01",
        "Reading 02",
        "Reading 03",
        "Reading 04"
      ],
      "keyLabels": [
        "Ideal",
        "Formula",
        "Conversion",
        "Direction"
      ],
      "readValues": [
        "1:1",
        "|Γ| = (VSWR−1)/(VSWR+1)",
        "RL = 20·lg(1/|Γ|)",
        "Higher is a better match"
      ],
      "terms": [
        "Balun",
        "Antenna tuners",
        "Impedance matching",
        "VSWR (voltage standing wave ratio)",
        "Reflection coefficient",
        "VSWR ↔ return loss",
        "Return loss"
      ],
      "texts": [
        "A balanced-to-unbalanced transformer connecting a balanced antenna (dipole) to an unbalanced feedline (coax); it also serves as an impedance transformer (1:1, 4:1, 9:1).",
        "Transforms the antenna system impedance to the 50 Ω the transmitter needs, so the final stage delivers full power and the amplifier is protected; but it does not improve the antenna's radiation efficiency, nor reduce feedline loss.",
        "When the impedances of source, feedline and load agree, transferred power is greatest and reflection smallest.",
        "The ratio of the maximum to the minimum of the standing wave formed by the reflected and incident waves; ideally 1:1.",
        "The ratio of reflected to incident voltage; |Γ| = (VSWR−1)/(VSWR+1).",
        "1.5:1 → 14.0 dB; 2:1 → 9.5 dB; 3:1 → 6.0 dB (RL = 20·lg(1/|Γ|)).",
        "The ratio of incident to reflected power in decibels; the larger the value the better the match. By convention it is taken as a positive value: RL = −20·lg|Γ| = 20·lg(1/|Γ|); if the instrument shows a negative value, that is S11 (reflection coefficient in dB)."
      ],
      "convert": [
        [
          "1.5:1",
          "14.0 dB"
        ],
        [
          "2:1",
          "9.5 dB"
        ],
        [
          "3:1",
          "6.0 dB"
        ]
      ],
      "rlFormula": "RL = −20·lg|Γ| = 20·lg(1/|Γ|)",
      "rlNote": "Positive = return loss · negative = S11"
    },
    "ladder": {
      "title": "03 SWR LADDER",
      "meta": "5 steps · 1.0:1 → >3:1",
      "foot": "At 1:1, no power is reflected and mismatch loss is 0 dB. Above 3:1, more than 25% of the power is reflected. Return loss is lower and mismatch loss is higher than at 3:1.",
      "legendAria": "Three mismatch readings",
      "legend": [
        [
          "Reflected power",
          "Bar length · 0–30%"
        ],
        [
          "Return loss",
          "dB value or trend"
        ],
        [
          "Mismatch loss",
          "dB value or trend"
        ]
      ],
      "note": "Three side-by-side measures, not the same quantity; do not confuse return loss with mismatch loss.",
      "states": [
        "Perfect match",
        "Acceptable",
        "Most rigs",
        "May reduce power",
        "Check"
      ],
      "vswrs": [
        "1.0:1",
        "1.5:1",
        "2.0:1",
        "3.0:1",
        "> 3:1"
      ],
      "pcts": [
        "0%",
        "about 4%",
        "about 11%",
        "about 25%",
        "> 25%"
      ],
      "rls": [
        "—",
        "14.0 dB",
        "9.5 dB",
        "6.0 dB",
        "Lower"
      ],
      "mls": [
        "0 dB",
        "0.18 dB",
        "0.51 dB",
        "1.25 dB",
        "Higher"
      ],
      "texts": [
        "Perfect match; all power is transferred.",
        "About 4% reflected, return loss 14.0 dB, mismatch loss about 0.18 dB — acceptable.",
        "About 11% reflected, return loss 9.5 dB, mismatch loss about 0.51 dB — most rigs work normally.",
        "About 25% reflected, return loss 6.0 dB, mismatch loss about 1.25 dB — the rig may reduce power automatically.",
        "Severe reflection — check the antenna or feedline. Modern rigs reduce power automatically for protection and are not damaged immediately, but the loss of an inefficient feedline is magnified by repeated reflections."
      ]
    }
  },
  "es": {
    "title": "Adaptación y líneas",
    "kicker": "ANTENAS / FEEDLINE",
    "suffix": "ADAPTACIÓN Y LÍNEA",
    "count": "7 líneas · 7 conceptos · 5 niveles de desajuste · 45 bloques de texto",
    "subtitle": "Coaxial · baluns · acopladores · ROE",
    "scope": "Consulta rápida: primero elige la línea entre coaxial de 50 Ω, coaxial de 75 Ω y línea balanceada, luego sitúa el balun y el sintonizador en la cadena y, por último, lee el desajuste con ROE, coeficiente de reflexión y pérdida de retorno. La calculadora de pérdidas está en /tools#feedline-loss.",
    "readpath": {
      "label": "RUTA DE LECTURA",
      "aria": "Orden de lectura de la página",
      "items": [
        "01Elegir línea",
        "02Colocar piezas",
        "03Leer desajuste"
      ]
    },
    "gauge": {
      "title": "Medidor de ROE / VSWR",
      "flag": "5 niveles",
      "legendAria": "Niveles de ROE",
      "legend": [
        "1,0Coincidencia perfecta",
        "2,0La mayoría",
        ">3Revisar"
      ],
      "note": "Esquema: el eje horizontal se expande según el coeficiente de reflexión; los puntos corresponden a la escalera 03 de abajo y 0% / >25% son valores extremos deducidos de los escalones vecinos.",
      "liteAria": "Cinco niveles de ROE de un vistazo",
      "lite": [
        "1,0Coincidencia perfecta · 0%",
        "1,5Aceptable · aprox. 4%",
        "2,0La mayoría · aprox. 11%",
        "3,0Puede bajar potencia · aprox. 25%",
        ">3Revisar · > 25%"
      ]
    },
    "readout": {
      "aria": "Totales de la página",
      "labels": [
        "líneas",
        "conceptos",
        "niveles de desajuste",
        "temas relacionados"
      ],
      "subs": [
        "5 × 50 Ω · 1 × 75 Ω · 1 balanceada",
        "2 dispositivos · 1 condición · 4 lecturas",
        "1,0:1 → >3:1",
        "Tipos de antena · Cables y conectores · Ajuste de antena · Instrumentos de medida"
      ]
    },
    "lines": {
      "title": "01 ATLAS DE LÍNEAS",
      "meta": "7 entradas · 3 grupos",
      "foot": "Las barras de pérdida muestran la pérdida de referencia a 14 MHz en una escala lineal de 0–12 dB/100 m; el coaxial de 75 Ω y la línea escalera no llevan barra y muestran el factor de velocidad.",
      "colhead": [
        "Modelo / impedancia",
        "Pérdida de referencia a 14 MHz · dB/100m",
        "Factor de velocidad",
        "Pérdidas / factor de velocidad"
      ],
      "groups": [
        {
          "name": "Coaxial de 50 Ω",
          "en": "COAXIAL · 50 Ω",
          "count": "5 entradas",
          "tone": "blue"
        },
        {
          "name": "Coaxial de 75 Ω",
          "en": "COAXIAL · 75 Ω",
          "count": "1 entrada",
          "tone": "gold"
        },
        {
          "name": "Línea balanceada",
          "en": "BALANCEADA",
          "count": "1 entrada",
          "tone": "green"
        }
      ],
      "kinds": [
        "Coaxial fino",
        "Coaxial grueso",
        "Coaxial muy fino",
        "Coaxial grueso de baja pérdida",
        "Uso de TV",
        "Balanceada"
      ],
      "rows": [
        {
          "name": "RG-58",
          "z": "50 Ω",
          "desc": "Coaxial fino con pérdidas relativamente altas (unos 6 dB/100 m en 14 MHz); adecuado para tramos cortos y uso portátil."
        },
        {
          "name": "RG-8X",
          "z": "50 Ω",
          "desc": "Coaxial fino con pérdidas moderadas (unos 4 dB/100 m en 14 MHz); de uso común."
        },
        {
          "name": "RG-213",
          "z": "50 Ω",
          "desc": "Coaxial grueso con pérdidas bajas (unos 3 dB/100 m en 14 MHz); habitual en estaciones base."
        },
        {
          "name": "RG-174",
          "z": "50 Ω",
          "desc": "Coaxial muy fino con pérdidas altas (unos 11 dB/100 m en 14 MHz); solo para latiguillos cortos."
        },
        {
          "name": "LMR-400",
          "z": "50 Ω",
          "desc": "Coaxial grueso de baja pérdida (unos 2 dB/100 m en 14 MHz); buen comportamiento en UHF y bandas altas."
        },
        {
          "name": "Coaxial de 75 Ω (RG-59 / RG-6)",
          "z": "75 Ω",
          "desc": "Se usa en televisión; en radioafición para recepción y adaptaciones especiales. El factor de velocidad varía según el dieléctrico: unos 0,66 en RG-59 de polietileno sólido y unos 0,82 en RG-6 de dieléctrico espumado."
        },
        {
          "name": "Línea bifilar paralela / línea en escalera",
          "z": "300/450 Ω",
          "desc": "Línea equilibrada de pérdidas muy bajas; requiere un balún para la conversión. La línea en escalera de 450 Ω tiene un factor de velocidad de unos 0,88–0,95."
        }
      ],
      "reads": [
        "aprox. 6 dB/100m",
        "aprox. 4 dB/100m",
        "aprox. 3 dB/100m",
        "aprox. 11 dB/100m",
        "aprox. 2 dB/100m"
      ],
      "readLabels": [
        "Pérdida a 14 MHz",
        "Factor de velocidad",
        "Pérdida"
      ],
      "vfLabels": [
        "RG-59 · polietileno sólido",
        "RG-6 · dieléctrico espumado",
        "Línea escalera de 450 Ω · factor de velocidad"
      ],
      "veryLow": "Muy bajas"
    },
    "match": {
      "title": "02 ADAPTACIÓN Y LECTURAS",
      "meta": "7 entradas · 2 dispositivos · 1 condición · 4 lecturas",
      "foot": "Las tres primeras entradas son los dispositivos y la condición de la cadena; las cuatro últimas son las magnitudes para leer el desajuste. La cadena solo marca dónde van el ATU y el balun; el orden real depende del equipo.",
      "chainAria": "Cadena típica de adaptación",
      "chain": [
        [
          "01",
          "Transmisor",
          "50 Ω"
        ],
        [
          "02",
          "Sintonizador",
          "ATU"
        ],
        [
          "03",
          "Línea",
          "FEEDLINE"
        ],
        [
          "04",
          "Balun",
          "BALUN"
        ],
        [
          "05",
          "Antena",
          "ANTENNA"
        ]
      ],
      "notes": [
        "SintonizadorTransforma la impedancia del sistema de antena a los 50 Ω que necesita el transmisor",
        "BalunConecta una antena balanceada con una línea no balanceada y también transforma impedancia"
      ],
      "note": "Esquema: una cadena típica es transmisor → sintonizador → línea → balun → antena; el orden real depende del equipo y el diagrama solo marca dónde van el ATU y el balun.",
      "subheads": [
        "DISPOSITIVO Y CONDICIÓN",
        "LECTURAS"
      ],
      "subcounts": [
        "3 entradas · primero su lugar en la cadena",
        "4 entradas · después lee el desajuste"
      ],
      "devTags": [
        "Dispositivo · conversión balanceada",
        "Dispositivo · transformación de impedancia",
        "Condición · fuente / línea / carga coinciden"
      ],
      "devReads": [
        "1:1 / 4:1 / 9:1",
        "No mejora la eficiencia de radiación · no reduce la pérdida de la línea",
        "Máxima potencia transferida · mínima reflexión"
      ],
      "readingTags": [
        "Lectura 01",
        "Lectura 02",
        "Lectura 03",
        "Lectura 04"
      ],
      "keyLabels": [
        "Ideal",
        "Fórmula",
        "Conversión",
        "Dirección"
      ],
      "readValues": [
        "1:1",
        "|Γ| = (VSWR−1)/(VSWR+1)",
        "RL = 20·lg(1/|Γ|)",
        "Cuanto mayor, mejor ajuste"
      ],
      "terms": [
        "Balún",
        "Sintonizadores de antena",
        "Adaptación de impedancias",
        "ROE (relación de onda estacionaria)",
        "Coeficiente de reflexión",
        "ROE ↔ pérdida de retorno",
        "Pérdida de retorno"
      ],
      "texts": [
        "Transformador de equilibrado a no equilibrado que conecta una antena equilibrada (dipolo) con una línea no equilibrada (coaxial); también actúa como transformador de impedancia (1:1, 4:1, 9:1).",
        "Transforma la impedancia del sistema de antena a los 50 Ω que necesita el transmisor, para que la etapa final entregue toda la potencia y se proteja el amplificador; pero no mejora la eficiencia de radiación de la antena ni reduce las pérdidas de la línea.",
        "Cuando las impedancias de la fuente, la línea y la carga coinciden, la potencia transferida es máxima y la reflexión mínima.",
        "La relación entre el máximo y el mínimo de la onda estacionaria formada por la onda reflejada y la incidente; idealmente 1:1.",
        "La relación entre la tensión reflejada y la incidente; |Γ| = (ROE−1)/(ROE+1).",
        "1,5:1 → 14,0 dB; 2:1 → 9,5 dB; 3:1 → 6,0 dB (RL = 20·lg(1/|Γ|)).",
        "La relación entre la potencia incidente y la reflejada en decibelios; cuanto mayor sea el valor, mejor será la adaptación. Por convención se toma como valor positivo: RL = −20·lg|Γ| = 20·lg(1/|Γ|); si el instrumento muestra un valor negativo, se trata de S11 (coeficiente de reflexión en dB)."
      ],
      "convert": [
        [
          "1,5:1",
          "14,0 dB"
        ],
        [
          "2:1",
          "9,5 dB"
        ],
        [
          "3:1",
          "6,0 dB"
        ]
      ],
      "rlFormula": "RL = −20·lg|Γ| = 20·lg(1/|Γ|)",
      "rlNote": "Positivo = pérdida de retorno · negativo = S11"
    },
    "ladder": {
      "title": "03 ESCALERA DE DESAJUSTE",
      "meta": "5 niveles · 1,0:1 → >3:1",
      "foot": "Con una ROE de 1:1 no hay reflexión y la pérdida por desajuste es de 0 dB. Por encima de 3:1 se refleja más del 25% de la potencia. La pérdida de retorno es menor y la pérdida por desajuste es mayor que a 3:1.",
      "legendAria": "Tres lecturas de desajuste",
      "legend": [
        [
          "Potencia reflejada",
          "Longitud de barra · 0–30%"
        ],
        [
          "Pérdida de retorno",
          "Valor en dB o tendencia"
        ],
        [
          "Pérdida por desajuste",
          "Valor en dB o tendencia"
        ]
      ],
      "note": "Tres medidas yuxtapuestas, no la misma magnitud; no confunda la pérdida de retorno con la pérdida por desajuste.",
      "states": [
        "Coincidencia perfecta",
        "Aceptable",
        "La mayoría",
        "Puede bajar potencia",
        "Revisar"
      ],
      "vswrs": [
        "1,0:1",
        "1,5:1",
        "2,0:1",
        "3,0:1",
        "> 3:1"
      ],
      "pcts": [
        "0%",
        "aprox. 4%",
        "aprox. 11%",
        "aprox. 25%",
        "> 25%"
      ],
      "rls": [
        "—",
        "14,0 dB",
        "9,5 dB",
        "6,0 dB",
        "Menor"
      ],
      "mls": [
        "0 dB",
        "0,18 dB",
        "0,51 dB",
        "1,25 dB",
        "Mayor"
      ],
      "texts": [
        "Adaptación perfecta: toda la potencia se transfiere.",
        "Unos 4 % reflejado, pérdida de retorno 14,0 dB, pérdida por desadaptación de unos 0,18 dB: aceptable.",
        "Unos 11 % reflejado, pérdida de retorno 9,5 dB, pérdida por desadaptación de unos 0,51 dB: la mayoría de los equipos funcionan con normalidad.",
        "Unos 25 % reflejado, pérdida de retorno 6,0 dB, pérdida por desadaptación de unos 1,25 dB: el equipo puede reducir la potencia automáticamente.",
        "Reflexión grave: revise la antena o la línea. Los equipos modernos reducen la potencia automáticamente para protegerse y no se dañan de inmediato, pero la pérdida de una línea poco eficiente se amplifica con las reflexiones repetidas."
      ]
    }
  }
} as const;

type Locale = keyof typeof COPY;

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
const GROUP_TONES = ["blue", "gold", "green"];
const MATCH_TONES = ["accent", "blue", "green", "blue", "blue", "blue", "blue"];
const MISMATCH_TONES = ["green", "green", "gold", "accent", "red"];
const LOSS_WIDTHS = ["50%", "33%", "25%", "92%", "17%"];
const STEP_BAR_WIDTHS = ["0%", "13%", "37%", "83%", "100%"];

async function openFeedlinePage(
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
  await page.goto("/feedline");
  await expect(page.locator(".md-fl-page")).toBeVisible();
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  expect(await page.locator("html").evaluate((el) => el.classList.contains("dark"))).toBe(
    theme === "dark",
  );
  await expect(page.locator(".md-fl-line").first()).toBeVisible();
  await expect(page.locator(".md-fl-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-fl-line p").first().textContent(), {
        message: `${locale} 馈线译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-fl-match", "#md-fl-ladder"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

async function expectInstrumentCopy(page: Page, locale: Locale) {
  const { readpath, readout } = COPY[locale];
  const path = page.locator(".md-readpath");
  await expect(path).toHaveAttribute("aria-label", readpath.aria);
  await expect(path.locator(".md-readpath-label")).toHaveText(readpath.label);
  await expect(path.locator("[role='listitem']")).toHaveText([...readpath.items]);
  await expect(page.locator(".md-domain-tag")).toHaveText(["50 Ω / 75 Ω"]);

  const band = page.locator(".md-readout-band");
  await expect(band).toHaveAttribute("aria-label", readout.aria);
  const cells = band.locator("[role='listitem']");
  await expect(cells.locator("b")).toHaveText(["7", "7", "5", "4"]);
  await expect(cells.locator("span")).toHaveText([...readout.labels]);
  await expect(cells.locator("i")).toHaveText([...readout.subs]);
}

async function expectFeedlineCopy(page: Page, locale: Locale) {
  const copy = COPY[locale];
  const decimal = (text: string) => (locale === "es" ? text.replace(/\./g, ",") : text);
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-fl-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-fl-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  const scope = page.locator(".md-fl-scope");
  await expect(scope).toHaveText(copy.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "FEEDLINE_SPECS", "派生", "静态"]) {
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
  ).toEqual(["blue", "accent", "gold"]);

  const gauge = page.locator(".md-fl-gauge");
  await expect(gauge.locator(".md-fl-gauge-head span")).toHaveText([copy.gauge.title, copy.gauge.flag]);
  const gaugeSvg = gauge.locator(".md-fl-gauge-svg");
  await expect(gaugeSvg).toHaveAttribute("aria-hidden", "true");
  expect(await gaugeSvg.getAttribute("preserveAspectRatio")).not.toBe("none");
  await expect(gaugeSvg.locator(".md-fl-g-v")).toHaveText(
    locale === "es"
      ? ["1,0", "1,5", "2,0", "3,0", ">3"]
      : ["1.0", "1.5", "2.0", "3.0", ">3"],
  );
  await expect(gaugeSvg.locator(".md-fl-g-p")).toHaveText(["0%", "4%", "11%", "25%", ">25%"]);
  const gaugeLegend = gauge.locator(".md-fl-gauge-legend");
  await expect(gaugeLegend).toHaveAttribute("aria-label", copy.gauge.legendAria);
  await expect(gaugeLegend.locator("[role='listitem']")).toHaveText([...copy.gauge.legend]);
  await expect(gauge.locator(".md-fl-gauge-note")).toHaveText(copy.gauge.note);
  const lite = page.locator(".md-fl-gauge-lite");
  await expect(lite).toHaveAttribute("aria-label", copy.gauge.liteAria);
  await expect(lite.locator("[role='listitem']")).toHaveText([...copy.gauge.lite]);

  const readout = page.locator(".md-readout-band");
  await expect(readout).toHaveAttribute("role", "list");
  await expect(readout).toHaveAccessibleName(copy.readout.aria);
  expect(
    await readout
      .getByRole("listitem")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["blue", "accent", "gold", "green"]);

  await expect(page.locator("#md-fl-lines .md-panel-head-title")).toHaveText(copy.lines.title);
  await expect(page.locator("#md-fl-lines .md-panel-head-meta")).toHaveText(copy.lines.meta);
  await expect(page.locator("#md-fl-lines .md-panel-foot")).toHaveText(copy.lines.foot);
  await expect(page.locator(".md-fl-group-name")).toHaveText(
    copy.lines.groups.map((group) => group.name),
  );
  await expect(page.locator(".md-fl-group-en")).toHaveText(
    copy.lines.groups.map((group) => group.en),
  );
  await expect(page.locator(".md-fl-group-count")).toHaveText(
    copy.lines.groups.map((group) => group.count),
  );
  expect(
    await page
      .locator(".md-fl-group")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(GROUP_TONES);
  expect(
    await page
      .locator(".md-fl-colhead")
      .evaluateAll((els) => els.map((e) => Array.from(e.children).map((c) => c.textContent))),
  ).toEqual([
    [copy.lines.colhead[0], copy.lines.colhead[1]],
    [copy.lines.colhead[0], copy.lines.colhead[2]],
    [copy.lines.colhead[0], copy.lines.colhead[3]],
  ]);
  await expect(page.locator(".md-fl-line-name")).toHaveText(
    copy.lines.rows.map((row) => row.name),
  );
  await expect(page.locator(".md-fl-line-z")).toHaveText(copy.lines.rows.map((row) => row.z));
  await expect(page.locator(".md-fl-line-kind")).toHaveText([
    copy.lines.kinds[0],
    copy.lines.kinds[0],
    copy.lines.kinds[1],
    copy.lines.kinds[2],
    copy.lines.kinds[3],
    copy.lines.kinds[4],
    copy.lines.kinds[5],
  ]);
  await expect(page.locator(".md-fl-line p")).toHaveText(
    copy.lines.rows.map((row) => row.desc),
  );
  expect(
    await page.locator(".md-fl-line").evaluateAll((rows) =>
      rows.map((row) => {
        const readValue = row.querySelector(".md-fl-line-read-top b")?.textContent ?? "";
        const rail = row.querySelector<HTMLElement>(".md-fl-rail i");
        return {
          readLabel: row.querySelector(".md-fl-line-read-top span")?.textContent ?? "",
          readValue,
          rail: rail ? rail.style.width : null,
          rails: row.querySelectorAll(".md-fl-rail").length,
          vf: Array.from(row.querySelectorAll(".md-fl-vf span"), (s) => s.textContent ?? ""),
        };
      }),
    ),
  ).toEqual([
    ...LOSS_WIDTHS.map((rail, i) => ({
      readLabel: copy.lines.readLabels[0],
      readValue: copy.lines.reads[i],
      rail,
      rails: 1,
      vf: [],
    })),
    {
      readLabel: copy.lines.readLabels[1],
      readValue: decimal("0.66 / 0.82"),
      rail: null,
      rails: 0,
      vf: [
        `${copy.lines.vfLabels[0]}${decimal("0.66")}`,
        `${copy.lines.vfLabels[1]}${decimal("0.82")}`,
      ],
    },
    {
      readLabel: copy.lines.readLabels[2],
      readValue: copy.lines.veryLow,
      rail: null,
      rails: 0,
      vf: [`${copy.lines.vfLabels[2]}${decimal("0.88–0.95")}`],
    },
  ]);

  await revealAll(page);
  await expect(page.locator("#md-fl-match .md-panel-head-title")).toHaveText(copy.match.title);
  await expect(page.locator("#md-fl-match .md-panel-head-meta")).toHaveText(copy.match.meta);
  await expect(page.locator("#md-fl-match .md-panel-foot")).toHaveText(copy.match.foot);
  const chain = page.locator(".md-fl-chain");
  await expect(chain).toHaveAttribute("role", "list");
  await expect(chain).toHaveAttribute("aria-label", copy.match.chainAria);
  await expect(chain.locator(".md-fl-chain-no")).toHaveText(copy.match.chain.map((n) => n[0]));
  await expect(chain.locator(".md-fl-chain-node b")).toHaveText(copy.match.chain.map((n) => n[1]));
  await expect(chain.locator(".md-fl-chain-node i")).toHaveText(copy.match.chain.map((n) => n[2]));
  expect(
    await chain.locator(".md-fl-chain-node").evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["accent", "blue", "", "green", "gold"]);
  await expect(page.locator(".md-fl-chain-link")).toHaveCount(4);
  await expect(page.locator(".md-fl-chain-notes span")).toHaveText([...copy.match.notes]);
  await expect(page.locator(".md-fl-chain-note")).toHaveText(copy.match.note);
  await expect(page.locator(".md-fl-subhead")).toHaveText([...copy.match.subheads]);
  await expect(page.locator(".md-fl-subcount")).toHaveText([...copy.match.subcounts]);
  await expect(page.locator(".md-fl-device-tag")).toHaveText([...copy.match.devTags]);
  await expect(page.locator(".md-fl-device h3")).toHaveText(copy.match.terms.slice(0, 3));
  await expect(page.locator(".md-fl-device p")).toHaveText(copy.match.texts.slice(0, 3));
  await expect(page.locator(".md-fl-device .md-fl-card-key span")).toHaveText(
    copy.match.devTags.map(() => (locale === "zh" ? "读法" : locale === "en" ? "How to read" : "Lectura")),
  );
  await expect(page.locator(".md-fl-device .md-fl-card-key b")).toHaveText([...copy.match.devReads]);
  expect(
    await page
      .locator(".md-fl-device")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(["accent", "blue", "green"]);
  await expect(page.locator(".md-fl-readcard-tag")).toHaveText([...copy.match.readingTags]);
  await expect(page.locator(".md-fl-readcard h3")).toHaveText(copy.match.terms.slice(3));
  await expect(page.locator(".md-fl-readcard p")).toHaveText(copy.match.texts.slice(3));
  await expect(page.locator(".md-fl-readcard .md-fl-card-key span")).toHaveText([
    ...copy.match.keyLabels,
  ]);
  await expect(page.locator(".md-fl-readcard .md-fl-card-key b")).toHaveText([
    ...copy.match.readValues,
  ]);
  await expect(page.locator(".md-fl-convert span b")).toHaveText(
    copy.match.convert.map((c) => c[0]),
  );
  await expect(page.locator(".md-fl-convert span i")).toHaveText(
    copy.match.convert.map((c) => c[1]),
  );
  await expect(page.locator(".md-fl-rl b")).toHaveText(copy.match.rlFormula);
  await expect(page.locator(".md-fl-rl span")).toHaveText(copy.match.rlNote);
  expect((await page.locator(".md-fl-page").textContent()) ?? "").not.toContain("**");
  if (locale === "zh") {
    await expect(page.locator(".md-fl-readcard:last-child strong")).toHaveText("正值");
  }

  await expect(page.locator("#md-fl-ladder .md-panel-head-title")).toHaveText(copy.ladder.title);
  await expect(page.locator("#md-fl-ladder .md-panel-head-meta")).toHaveText(copy.ladder.meta);
  await expect(page.locator("#md-fl-ladder .md-panel-foot")).toHaveText(copy.ladder.foot);
  const legend = page.locator(".md-fl-ladder-legend");
  await expect(legend).toHaveAttribute("role", "list");
  await expect(legend).toHaveAttribute("aria-label", copy.ladder.legendAria);
  await expect(legend.locator("b")).toHaveText(copy.ladder.legend.map((l) => l[0]));
  await expect(legend.locator("i")).toHaveText(copy.ladder.legend.map((l) => l[1]));
  await expect(page.locator(".md-fl-ladder-note")).toHaveText(copy.ladder.note);
  expect(
    await page.locator(".md-fl-step").evaluateAll((steps) =>
      steps.map((step) => {
        const bar = step.querySelector<HTMLElement>(".md-fl-step-track i");
        return {
          no: step.querySelector(".md-fl-step-no")?.textContent ?? "",
          vswr: step.querySelector(".md-fl-step-vswr")?.textContent ?? "",
          state: step.querySelector(".md-fl-step-state")?.textContent ?? "",
          text: step.querySelector(".md-fl-step-main p")?.textContent ?? "",
          pct: step.querySelector(".md-fl-step-refl-top b")?.textContent ?? "",
          bar: bar ? bar.style.width : null,
          reads: Array.from(step.querySelectorAll(".md-fl-step-read span"), (s) => ({
            k: s.querySelector("i")?.textContent ?? "",
            v: s.querySelector("b")?.textContent ?? "",
          })),
        };
      }),
    ),
  ).toEqual(
    copy.ladder.texts.map((text, i) => ({
      no: `0${i + 1}`,
      vswr: copy.ladder.vswrs[i],
      state: copy.ladder.states[i],
      text,
      pct: copy.ladder.pcts[i],
      bar: STEP_BAR_WIDTHS[i],
      reads: [
        { k: copy.ladder.legend[1][0], v: copy.ladder.rls[i] },
        { k: copy.ladder.legend[2][0], v: copy.ladder.mls[i] },
      ],
    })),
  );
  expect(
    await page
      .locator(".md-fl-step")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-tone"))),
  ).toEqual(MISMATCH_TONES);
  if (locale !== "zh") {
    const text = (await page.locator(".md-fl-page").textContent()) ?? "";
    expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
  }
}

test("现代风天线匹配与馈线：页头驻波表、三组馈线册、匹配与读数、失配阶梯", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFeedlinePage(page);
  await expectFeedlineCopy(page, "zh");

  // 页头右栏 340px，驻波表 SVG 高度封顶 150px，圆点保持 r=4、开口箭头保持 7 × 8。
  expect(Math.round((await page.locator(".md-fl-head-side").boundingBox())!.width)).toBe(340);
  const gauge = await page.locator(".md-fl-gauge-svg").evaluate((el) => {
    const svg = el as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
    return {
      h: box.height,
      vb,
      r: Array.from(svg.querySelectorAll(".md-fl-g-dot"), (d) => d.getAttribute("r")),
      arrow: svg.querySelector(".md-fl-g-open")!.getAttribute("d"),
      zones: svg.querySelectorAll(".md-fl-g-zone").length,
      ticks: svg.querySelectorAll(".md-fl-g-tick").length,
    };
  });
  expect(gauge.h).toBeLessThanOrEqual(150.5);
  expect(gauge.vb[3]).toBe(150);
  expect(gauge.vb[2]).toBeGreaterThanOrEqual(320);
  expect(gauge.r).toEqual(["4", "4", "4", "4"]);
  expect(gauge.arrow).toMatch(/l7 4-7 4$/);
  expect(gauge.zones).toBe(3);
  expect(gauge.ticks).toBe(4);

  // 无设计板专用面板、类名与签名徽标。
  expect(await page.locator("[class*='s9-']").count()).toBe(0);
  const pageText = (await page.locator(".md-fl-page").textContent()) ?? "";
  for (const forbidden of ["STATIC ·", "SIG ·", "版式状态", "数据契约", "族级参考"]) {
    expect(pageText).not.toContain(forbidden);
  }
  // 主题色相：驻波表绿 / 金 / 红、馈线册三组与阶梯五档。
  const tones = await page.locator(".md-fl-page [data-tone]").evaluateAll((els) =>
    els.map((el) => el.getAttribute("data-tone")),
  );
  expect(tones).toEqual(expect.arrayContaining(["blue", "gold", "green", "accent", "red"]));
});

test("现代风天线匹配与馈线：驻波表按宽度重绘、比例锁定", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFeedlinePage(page);
  const measure = () =>
    page.locator(".md-fl-gauge-svg").evaluate((el) => {
      const svg = el as SVGSVGElement;
      const box = svg.getBoundingClientRect();
      const vb = svg.getAttribute("viewBox")!.split(" ").map(Number);
      const m = svg.getScreenCTM()!;
      const card = svg.closest(".md-fl-gauge")!.getBoundingClientRect();
      return {
        box: box.toJSON(),
        cardWidth: card.width,
        vb,
        scale: [m.a, m.d],
        r: svg.querySelector(".md-fl-g-dot")!.getAttribute("r"),
        arrow: svg.querySelector(".md-fl-g-open")!.getAttribute("d"),
      };
    });
  const wide = await measure();
  expect(wide.cardWidth).toBeCloseTo(340, 0);
  expect(wide.box.height).toBeLessThanOrEqual(150.5);
  expect(wide.vb[2]).toBeGreaterThanOrEqual(320);
  expect(wide.vb[3]).toBe(150);
  expect(Math.abs(wide.vb[2] - (150 * wide.box.width) / wide.box.height)).toBeLessThan(1.5);
  expect(Math.abs(wide.scale[0] - wide.scale[1])).toBeLessThan(0.02);
  expect(wide.r).toBe("4");
  expect(wide.arrow).toMatch(/l7 4-7 4$/);

  // 1023px：驻波表落到页头下方铺满整宽，viewBox 随宽度变宽、高度仍封顶 150px，圆点与箭头不变形。
  await page.setViewportSize({ width: 1023, height: 1000 });
  await settleFrames(page);
  const tablet = await measure();
  expect(tablet.box.width).toBeGreaterThan(wide.box.width + 200);
  expect(tablet.box.height).toBeLessThanOrEqual(150.5);
  expect(tablet.vb[2]).toBeGreaterThan(wide.vb[2]);
  expect(tablet.vb[3]).toBe(150);
  expect(Math.abs(tablet.vb[2] - (150 * tablet.box.width) / tablet.box.height)).toBeLessThan(1.5);
  expect(Math.abs(tablet.scale[0] - tablet.scale[1])).toBeLessThan(0.02);
  expect(tablet.r).toBe("4");
  expect(tablet.arrow).toMatch(/l7 4-7 4$/);
  expect(tablet.cardWidth).toBeGreaterThan(tablet.box.width);
  const sideWidth = await page.locator(".md-fl-head-side").evaluate((el) => el.getBoundingClientRect().width);
  const headWidth = await page.locator(".md-page-head").evaluate((el) => el.getBoundingClientRect().width);
  expect(sideWidth).toBeCloseTo(headWidth, 0);

  // 719px：驻波表收起，换成五段速览。
  await page.setViewportSize({ width: 719, height: 1000 });
  await settleFrames(page);
  await expect(page.locator(".md-fl-gauge")).toHaveCSS("display", "none");
  await expect(page.locator(".md-fl-gauge-lite")).toHaveCSS("display", "grid");
  await expect(page.locator(".md-fl-gauge-lite span")).toHaveCount(5);
  expect((await page.locator(".md-fl-gauge-lite").boundingBox())!.height).toBeGreaterThan(80);
});

test("现代风天线匹配与馈线：原地切换语言时读数卡、速览和阶梯同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFeedlinePage(page);
  // 先让两个延迟面板用中文挂载，否则切换后的首次渲染会掩盖旧文案残留。
  await revealAll(page);
  await expect(page.locator(".md-fl-gauge-lite")).toBeVisible();
  const checkReadings = async (locale: Locale) => {
    const { match, gauge, ladder } = COPY[locale];
    await expectInstrumentCopy(page, locale);
    await expect(page.locator(".md-fl-readcard-tag")).toHaveText([...match.readingTags]);
    await expect(page.locator(".md-fl-gauge-lite [role='listitem']")).toHaveText([...gauge.lite]);
    await expect(page.locator(".md-fl-step-vswr")).toHaveText([...ladder.vswrs]);
    await expect(page.locator(".md-fl-step-refl-top b")).toHaveText([...ladder.pcts]);
    await expect(page.locator(".md-fl-step:last-child .md-fl-step-read b")).toHaveText([
      ladder.rls[4],
      ladder.mls[4],
    ]);
    await expect(page.locator(".md-fl-convert b")).toHaveText(match.convert.map((c) => c[0]));
    await expect(page.locator(".md-fl-convert i")).toHaveText(match.convert.map((c) => c[1]));
    await expect(page.locator("#md-fl-ladder .md-panel-foot")).toHaveText(ladder.foot);
  };
  await checkReadings("zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [["en", "English"], ["es", "Español"], ["zh", "中文"]] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await checkReadings(locale);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线匹配与馈线：${locale} 译文`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openFeedlinePage(page, { locale });
    await expectFeedlineCopy(page, locale);
  });

  test(`现代风天线匹配与馈线：${locale} 各档版式与图示比例`, async ({ page }) => {
    await openFeedlinePage(page, { locale });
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
          ".md-fl-scope",
          ".md-readpath-label",
          ".md-readpath [role='listitem']",
          ".md-domain-tag",
          ".md-fl-gauge-head span",
          ".md-fl-gauge-legend span",
          ".md-fl-gauge-note",
          ".md-fl-gauge-lite b",
          ".md-fl-gauge-lite i",
          ".md-readout-band b",
          ".md-readout-band span",
          ".md-readout-band i",
          ".md-fl-group-name",
          ".md-fl-group-en",
          ".md-fl-group-count",
          ".md-fl-colhead span",
          ".md-fl-line-no",
          ".md-fl-line-name",
          ".md-fl-line-z",
          ".md-fl-line-kind",
          ".md-fl-line p",
          ".md-fl-line-read-top span",
          ".md-fl-line-read-top b",
          ".md-fl-rail-scale span",
          ".md-fl-vf i",
          ".md-fl-vf b",
          ".md-fl-chain-no",
          ".md-fl-chain-node b",
          ".md-fl-chain-node i",
          ".md-fl-chain-notes span",
          ".md-fl-chain-note",
          ".md-fl-subhead",
          ".md-fl-subcount",
          ".md-fl-device-no",
          ".md-fl-device-tag",
          ".md-fl-device h3",
          ".md-fl-device p",
          ".md-fl-card-key span",
          ".md-fl-card-key b",
          ".md-fl-readcard-tag",
          ".md-fl-readcard-en",
          ".md-fl-readcard h3",
          ".md-fl-readcard p",
          ".md-fl-convert b",
          ".md-fl-convert i",
          ".md-fl-rl b",
          ".md-fl-rl span",
          ".md-fl-ladder-legend b",
          ".md-fl-ladder-legend i",
          ".md-fl-ladder-note",
          ".md-fl-step-no",
          ".md-fl-step-vswr",
          ".md-fl-step-state",
          ".md-fl-step-main p",
          ".md-fl-step-refl-top span",
          ".md-fl-step-refl-top b",
          ".md-fl-step-read i",
          ".md-fl-step-read b",
          ".md-panel-foot",
          ".md-panel-head-title",
        ];
        const leafLabels = Array.from(
          document.querySelectorAll(leafSelectors.join(", ")),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = leafLabels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-readpath [role='listitem'], .md-domain-tag, .md-fl-gauge-legend span, .md-readout-band [role='listitem'], .md-fl-device-tag, .md-fl-card-key, .md-fl-chain-node, .md-fl-vf span, .md-fl-line-read-top, .md-fl-ladder-legend span, .md-fl-step-refl-top, .md-fl-step-read span, .md-fl-convert span",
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
        const gauge = q(".md-fl-gauge");
        const svg = document.querySelector<SVGSVGElement>(".md-fl-gauge-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const svgVb = svg.getAttribute("viewBox")!.split(" ").map(Number);
        const svgCtm = svg.getScreenCTM()!;
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          sideW: rect(".md-fl-head-side").width,
          headGap: Math.round(rect(".md-fl-head-main").top - rect(".md-page-head-actions").bottom),
          gaugeDisplay: cs(".md-fl-gauge").display,
          liteDisplay: cs(".md-fl-gauge-lite").display,
          liteRows: document.querySelectorAll(".md-fl-gauge-lite [role='listitem']").length,
          tagW: rect(".md-domain-tag").width,
          tagH: rect(".md-domain-tag").height,
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cols(".md-readpath"),
          readpathLabel: cs(".md-readpath-label").display,
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          readoutInline: rect(".md-readout-band span").left >= rect(".md-readout-band b").right,
          lineCols: cols(".md-fl-line"),
          colheadDisplay: cs(".md-fl-colhead").display,
          deviceCols: cols(".md-fl-devices"),
          readingCols: cols(".md-fl-readings"),
          stepCols: cols(".md-fl-step"),
          legendCols: cols(".md-fl-ladder-legend"),
          chainDir: cs(".md-fl-chain").flexDirection,
          gaugeShown: gauge.getBoundingClientRect().height > 0 && cs(".md-fl-gauge").display !== "none",
          svgW: svgBox.width,
          svgH: svgBox.height,
          svgVb,
          svgScale: [svgCtm.a, svgCtm.d],
          svgR: svg.querySelector(".md-fl-g-dot")!.getAttribute("r"),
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
        expect(layout.sideW, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.sideW, tag).toBeCloseTo(layout.headW, 0);
        expect(layout.headGap, `${tag} 页头栏距`).toBe(width < 720 ? 14 : 24);
      }
      expect(layout.gaugeDisplay, `${tag} 驻波表`).toBe(width >= 720 ? "block" : "none");
      expect(layout.liteDisplay, `${tag} 五档速览`).toBe(width >= 720 ? "none" : "grid");
      expect(layout.liteRows, `${tag} 速览行数`).toBe(5);
      expect(layout.tagW, `${tag} 领域标签不拉伸`).toBeLessThan(layout.sideW);
      expect(layout.tagH, `${tag} 领域标签`).toBe(24);
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引 3 列`).toBe(3);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.readoutCols, `${tag} 读数带`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数带数字`).toBe("26px");
      expect(layout.readoutInline, `${tag} 标签在数字右侧`).toBe(true);
      expect(layout.lineCols, `${tag} 馈线行`).toBe(width >= 720 ? 2 : 1);
      expect(layout.colheadDisplay, `${tag} 列头`).toBe(width >= 720 ? "grid" : "none");
      expect(layout.deviceCols, `${tag} 器件卡`).toBe(width >= 900 ? 3 : 1);
      expect(layout.readingCols, `${tag} 读数卡`).toBe(width >= 640 ? 2 : 1);
      expect(layout.stepCols, `${tag} 阶梯列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 3 : 2,
      );
      expect(layout.legendCols, `${tag} 阶梯图例`).toBe(width >= 480 ? 3 : 1);
      expect(layout.chainDir, `${tag} 链路方向`).toBe(width >= 720 ? "row" : "column");
      if (layout.gaugeShown) {
        expect(layout.svgH, `${tag} 驻波表高度上限`).toBeLessThanOrEqual(150.5);
        expect(layout.svgVb[3], tag).toBe(150);
        expect(layout.svgVb[2], `${tag} 驻波表按宽度重绘`).toBeGreaterThanOrEqual(320);
        expect(
          Math.abs(layout.svgVb[2] - (150 * layout.svgW) / layout.svgH),
          `${tag} 驻波表 viewBox 比例`,
        ).toBeLessThan(1.5);
        expect(Math.abs(layout.svgScale[0] - layout.svgScale[1]), `${tag} 驻波表不拉伸`).toBeLessThan(
          0.02,
        );
        expect(layout.svgR, `${tag} 刻度点半径`).toBe("4");
      }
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
  test(`现代风天线匹配与馈线：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFeedlinePage(page, { theme, locale });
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

test("像素风天线匹配与馈线：保留旧版页头与三段卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/feedline");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-fl-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常见馈线");
  expect(mainText).toContain("RG-58");
  expect(mainText).toContain("匹配器件与概念");
  expect(mainText).toContain("失配程度与后果");
});
