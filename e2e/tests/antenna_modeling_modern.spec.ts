
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线建模软件（`/antenna-modeling`，S9 建模工作台 MODELING BENCH）。
 *
 * 覆盖：页头派生计数、四步读法索引、`SCOPE` 范围说明与 360px 建模链路（四行微字形 + 动作词）、
 * 4 项读数 / 01 方向图台（11 型轨道 + 360×360 极坐标 + 当前型式读数 + 架高卡与三态小图 +
 * 读图说明）/ 02 三联尺寸估算（D1–D3、输入、无效提示、范围条）/ 03 软件与流程（软件台账 +
 * 四步链路）/ 04 要点与工具（T1–T4 + /tools 锚点）；三语 × 13 档宽度与不溢出、Deferred 分批
 * 挂载与占位、深浅色 axe 扫描；像素风保留旧版页面。
 */

const COPY = {
  "zh": {
    "title": "天线建模软件",
    "kicker": "ANTENNAS / ANTENNA MODELING",
    "suffix": "ANTENNA MODELING",
    "count": "4 款软件 · 4 步流程 · 11 型方向图 · 3 个估算器",
    "subtitle": "EZNEC · MMANA-GAL · 4NEC2",
    "intro": "先估尺寸，再看方向图：偶极 / Yagi / 垂直三个估算器回答「建多大」，11 种归一化方向图回答「长什么样」，软件与流程回答「怎么算」。估算器只在本地按公式计算；方向图是示意曲线，不是仿真结果。",
    "readpathLabel": "读法索引",
    "readpathAria": "本页读法顺序",
    "readpathItems": [
      "方向图",
      "算尺寸",
      "选软件",
      "记要点"
    ],
    "scope": "只做速查与估算：11 种归一化方向图 + 3 个尺寸估算器 + 4 款软件与 4 步流程；不连接求解器、不上传模型、不保存设计。",
    "pipeTitle": "建模链路 / MODEL PIPELINE",
    "pipeMeta": "4 步",
    "pipeAria": "四步建模流程",
    "pipeNote": "示意：四步是建模软件的通用流程，不是本页的运行状态；本页不运行求解器。",
    "pipeRows": [
      {
        "no": "01",
        "name": "建模",
        "words": "坐标 · 线径 · 材料"
      },
      {
        "no": "02",
        "name": "设频段",
        "words": "频率范围 · 地面 · 高度"
      },
      {
        "no": "03",
        "name": "求解",
        "words": "阻抗 · 驻波比 · 方向图"
      },
      {
        "no": "04",
        "name": "优化",
        "words": "尺寸 · 驻波比 · 增益"
      }
    ],
    "readoutValues": [
      "4",
      "11",
      "3",
      "4"
    ],
    "readoutUnits": [
      "款",
      "型",
      "个",
      "条"
    ],
    "readoutLabels": [
      "常用软件",
      "归一化方向图",
      "尺寸估算器",
      "使用要点"
    ],
    "readoutSubs": [
      "EZNEC / MMANA-GAL / 4NEC2 / NEC2 内核",
      "7 方位 + 4 仰角 · 纯示意",
      "偶极 / Yagi / 垂直 · 本地公式",
      "环境 / 线径 / 分段 / 免费工具"
    ],
    "scopeTitle": "01 方向图 / PATTERN SCOPE",
    "scopeMeta": "11 型 · 7 方位 + 4 仰角 · 归一化",
    "scopeAria": "方向图型式",
    "railAz": "方位角 / AZIMUTH",
    "railEl": "仰角 / ELEVATION",
    "railAzMeta": "7 · 0–360°",
    "railElMeta": "4 · 0–90°",
    "tabs": [
      "偶极子 E 面",
      "偶极子 H 面",
      "三单元 Yagi",
      "二单元 Yagi",
      "四单元 Yagi",
      "方形环天线",
      "三角环天线",
      "垂直天线",
      "垂直天线（地网）",
      "偶极子（架高可调）",
      "水平环天线"
    ],
    "stageTitle": "归一化方向图 / PATTERN",
    "stageFlag": "示意 · 非仿真",
    "plotAria": "归一化天线方向图；选中型式的名称、形状与用途在读数里",
    "legendAria": "方向图图例",
    "legend": [
      "归一化曲线",
      "环 0.25 / 0.50 / 0.75 / 1.00",
      "方位 0–360° · 仰角 0–90°"
    ],
    "patterns": [
      {
        "key": "dipole-e",
        "name": "偶极子 E 面",
        "en": "DIPOLE E",
        "plane": "方位角 · 0–360°",
        "shape": "「8」字形",
        "peak": "90° / 270°",
        "use": "双向 · DX",
        "note": "最大辐射垂直于振子，轴向为零。"
      },
      {
        "key": "dipole-h",
        "name": "偶极子 H 面",
        "en": "DIPOLE H",
        "plane": "方位角 · 0–360°",
        "shape": "全向圆",
        "peak": "0–360° 全向",
        "use": "全向",
        "note": "水平面全向；只有垂直架设的偶极子，水平面方位图才是 H 面。"
      },
      {
        "key": "yagi3",
        "name": "三单元 Yagi",
        "en": "YAGI 3",
        "plane": "方位角 · 0–360°",
        "shape": "前向主瓣 · 后瓣约 −20 dB",
        "peak": "0° 前向",
        "use": "DX · 定向",
        "note": "前向主瓣，后瓣显著被抑制。"
      },
      {
        "key": "yagi2",
        "name": "二单元 Yagi",
        "en": "YAGI 2",
        "plane": "方位角 · 0–360°",
        "shape": "前向主瓣 · 后瓣约 −10 dB",
        "peak": "0° 前向",
        "use": "入门定向",
        "note": "反射器 + 激励振子；后瓣比三单元大。"
      },
      {
        "key": "yagi4",
        "name": "四单元 Yagi",
        "en": "YAGI 4",
        "plane": "方位角 · 0–360°",
        "shape": "窄前向主瓣 · 后瓣约 −22 dB",
        "peak": "0° 前向",
        "use": "远距 DX",
        "note": "主瓣更尖锐、后瓣更小。"
      },
      {
        "key": "square",
        "name": "方形环天线",
        "en": "SQUARE LOOP",
        "plane": "方位角 · 0–360°",
        "shape": "近全向 · 4 向略强",
        "peak": "边中点方向",
        "use": "多方向",
        "note": "水平面近似全向，方位起伏约 2 dB。"
      },
      {
        "key": "delta",
        "name": "三角环天线",
        "en": "DELTA LOOP",
        "plane": "方位角 · 0–360°",
        "shape": "近全向 · 3 向略强",
        "peak": "三个方向",
        "use": "多方向",
        "note": "水平面近似全向，方向性很弱。"
      },
      {
        "key": "vertical",
        "name": "垂直天线",
        "en": "VERTICAL",
        "plane": "仰角 · 0–90°",
        "shape": "低仰角主瓣",
        "peak": "0° 地平线",
        "use": "DX",
        "note": "1/4λ 接地，低仰角主瓣。"
      },
      {
        "key": "vertical-gp",
        "name": "垂直天线（地网）",
        "en": "VERTICAL + GP",
        "plane": "仰角 · 0–90°",
        "shape": "更低 · 更集中的低仰角主瓣",
        "peak": "0° 地平线",
        "use": "DX",
        "note": "地网改善地面损耗，主瓣比无地网垂直更低。"
      },
      {
        "key": "dipole-el",
        "name": "偶极子（架高可调）",
        "en": "DIPOLE @ HEIGHT",
        "plane": "仰角 · 0–90°",
        "shape": "主瓣随架高移动",
        "peak": "0.25λ 天顶 · 0.50λ 约 30° · 1.00λ 约 14.5°",
        "use": "NVIS ↔ DX",
        "note": "低架主瓣朝上，高架压低仰角。"
      },
      {
        "key": "loop",
        "name": "水平环天线",
        "en": "HORIZONTAL LOOP",
        "plane": "仰角 · 0–90°",
        "shape": "高仰角主瓣",
        "peak": "90° 天顶",
        "use": "NVIS 近距",
        "note": "1λ 水平环，高仰角主瓣最强。"
      }
    ],
    "factLabels": [
      "形状",
      "最大方向",
      "用于"
    ],
    "switchHead": "SELECT / 切换",
    "switchText": "方位 7 型 · 仰角 4 型；Tab 进入轨道，方向键换型。",
    "howtoHead": "读图 / HOW TO READ",
    "howtoRadialLabel": "径向",
    "howtoRadialText": "归一化增益 0–1",
    "howtoRingLabel": "环",
    "howtoAngleLabel": "角度",
    "heightHead": "架高 / HEIGHT",
    "heightNote": "低架主瓣朝上，高架压低仰角；只在这一型出现。",
    "heightStatesAria": "架高三态示意",
    "heightStates": [
      [
        "0.25 λ",
        "天顶"
      ],
      [
        "0.50 λ",
        "约 30°"
      ],
      [
        "1.00 λ",
        "约 14.5°"
      ]
    ],
    "sliderAria": "架高（波长）",
    "notesHead": "读图说明 / NOTES",
    "scopeNoteText": "极坐标图展示归一化辐射方向。方位角图：偶极子 E 面呈「8」字形（最大辐射垂直于振子）、H 面水平全向，三单元 Yagi 前向主瓣、后瓣显著被抑制，方形 / 三角环水平面近似全向（方向性很弱）。仰角图：垂直天线低仰角（适合 DX）、水平环高仰角（适合 NVIS 近距通信）；选「偶极子（架高可调）」可拖动架高滑块，观察主瓣随架高变化——低架朝上、高架压低仰角。",
    "scopeFoot": "归一化曲线只表示形状，不是仿真结果，也不给阻抗或增益读数。",
    "estTitle": "02 尺寸估算 / DIMENSION WORKBENCH",
    "estMeta": "3 个估算器 · 本地公式 · 随输入即时",
    "estIntro": "三个估算器各自独立，默认 14.200 MHz；读数在本地按公式计算。几何草图只标尺寸关系，数值在读数格里。",
    "estFoot": "读数保留两位小数；三个估算器互不联动。",
    "guardHead": "输入范围",
    "guardAria": "估算器输入范围",
    "guardItems": [
      "偶极 / Yagi：f ≤ 0 →「请输入正频率」",
      "偶极 k 按 0.50–1.00 夹取",
      "垂直：f ≤ 0 或 k 越界 →「请输入有效频率与缩短系数」",
      "引向器 0–5 · 0 时只剩反射器 + 激励"
    ],
    "freqLabel": "频率（MHz）",
    "freqHint": "默认 14.200",
    "kLabel": "缩短系数 k",
    "directorsLabel": "引向器数量",
    "calcs": [
      {
        "key": "dipole",
        "no": "D1",
        "tone": "accent",
        "title": "偶极 / DIPOLE",
        "tag": "半波",
        "sketch": [
          "h ≈ 150/f",
          "L",
          "L/2",
          "L/2"
        ],
        "reads": [
          [
            "半波总长",
            "10.04"
          ],
          [
            "单臂",
            "5.02"
          ],
          [
            "1/4 波长",
            "5.02"
          ],
          [
            "建议架高",
            "10.56"
          ]
        ],
        "note": "先估算尺寸再建模：半波偶极总长 ≈ 150/f × k（单臂为总长一半），建议架高约半波长。",
        "formula": "L ≈ 150/f × k · 单臂 = L/2 · 架高 ≈ 150/f"
      },
      {
        "key": "yagi",
        "no": "D2",
        "tone": "blue",
        "title": "Yagi / YAGI",
        "tag": "反射 + 激励 + 引向器",
        "sketch": [
          "R",
          "D",
          "1",
          "2",
          "S1",
          "S2"
        ],
        "reads": [
          [
            "反射器",
            "11.09"
          ],
          [
            "激励振子",
            "10.04"
          ],
          [
            "引向器 1",
            "9.51"
          ],
          [
            "引向器 2",
            "9.30"
          ],
          [
            "反射器–激励",
            "4.23"
          ],
          [
            "引向器间距",
            "3.17"
          ]
        ],
        "note": "反射器比半波长略长、激励振子略短、引向器逐个更短；单元越多主瓣越尖锐、后瓣越小。",
        "formula": "λ = 300/f · 反射器 0.525λ · 激励 0.475λ · 引向器 0.450λ 起"
      },
      {
        "key": "vertical",
        "no": "D3",
        "tone": "green",
        "title": "垂直 / VERTICAL",
        "tag": "1/4 λ + 地网",
        "sketch": [
          "1/4λ · k",
          "RADIAL 1/4λ · 1.05"
        ],
        "reads": [
          [
            "辐射体",
            "5.02"
          ],
          [
            "地网（每根）",
            "5.55"
          ]
        ],
        "note": "1/4λ 垂直 + 地网：辐射体约 1/4λ（乘缩短系数），地网略长，主瓣在低仰角、适合 DX。",
        "formula": "辐射体 0.25λ × k · 地网 0.25λ × 1.05"
      }
    ],
    "swTitle": "03 软件与流程 / SOFTWARE & WORKFLOW",
    "swMeta": "4 款软件 · 4 步流程",
    "swIntro": "左边回答「用哪个」，右边回答「怎么走」。流程四步是通用顺序，不是一次性的清单。",
    "swTableAria": "常用天线建模软件",
    "swCols": [
      "#",
      "软件 / SOFTWARE",
      "类型",
      "说明 / NOTES"
    ],
    "swRows": [
      {
        "no": "01",
        "name": "EZNEC",
        "kind": "免费",
        "note": "基于矩量法（NEC 内核），界面友好，经典首选；作者 2022 年退休后已免费发布。"
      },
      {
        "no": "02",
        "name": "MMANA-GAL",
        "kind": "免费",
        "note": "免费天线建模与优化，界面简洁。"
      },
      {
        "no": "03",
        "name": "4NEC2",
        "kind": "免费",
        "note": "NEC2 内核的免费建模工具，功能全面。"
      },
      {
        "no": "04",
        "name": "NEC2 内核",
        "kind": "算法",
        "note": "数值电磁学代码，计算天线的方向图与阻抗。"
      }
    ],
    "flowAria": "四步建模流程",
    "flowRows": [
      {
        "no": "01",
        "tone": "blue",
        "name": "建模",
        "words": "坐标 · 线径 · 材料",
        "text": "输入振子坐标、线径、材料，定义天线几何结构。"
      },
      {
        "no": "02",
        "tone": "accent",
        "name": "设频段",
        "words": "频率范围 · 地面 · 高度",
        "text": "指定仿真频率范围，设置地面类型与架设高度。"
      },
      {
        "no": "03",
        "tone": "green",
        "name": "求解",
        "words": "阻抗 · 驻波比 · 方向图",
        "text": "运行求解器，得到阻抗、驻波比与方向图。"
      },
      {
        "no": "04",
        "tone": "gold",
        "name": "优化",
        "words": "尺寸 · 驻波比 · 增益",
        "text": "调整尺寸观察驻波比与增益变化，迭代到满意。"
      }
    ],
    "flowLoop": "改尺寸 → 重算 → 看驻波比与增益，迭代到满意（第 04 步）。",
    "notesTitle": "04 要点与工具 / NOTES & TOOLS",
    "notesMeta": "4 条 · 5 个关联计算器",
    "tipsAria": "四条使用要点",
    "tips": [
      {
        "no": "T1",
        "key": "model-first",
        "tone": "accent",
        "name": "先建模后动手",
        "short": "先算后剪",
        "text": "先建模后动手，仿真能大幅减少天线调试的试错成本。"
      },
      {
        "no": "T2",
        "key": "environment",
        "tone": "blue",
        "name": "环境会改结果",
        "short": "装好还要微调",
        "text": "仿真结果受地面与周围环境影响，实际架设后仍需微调。"
      },
      {
        "no": "T3",
        "key": "wire-segments",
        "tone": "gold",
        "name": "线径与分段",
        "short": "分段太少会不准",
        "text": "注意线径与分段数设置，分段过少会导致结果不准。"
      },
      {
        "no": "T4",
        "key": "free-tools",
        "tone": "green",
        "name": "免费够了",
        "short": "免费工具够用",
        "text": "免费工具（MMANA-GAL / 4NEC2）足以满足绝大多数业余需求。"
      }
    ],
    "toolsAria": "五个关联计算工具",
    "toolsNote": "5 个链接跳到 /tools 的对应锚点。",
    "tools": [
      {
        "no": "01",
        "path": "/tools#antenna-length",
        "label": "天线长度"
      },
      {
        "no": "02",
        "path": "/tools#coil-yagi",
        "label": "线圈 / Yagi 振子"
      },
      {
        "no": "03",
        "path": "/tools#swr",
        "label": "驻波比换算"
      },
      {
        "no": "04",
        "path": "/tools#feedline-loss",
        "label": "馈线损耗"
      },
      {
        "no": "05",
        "path": "/tools#gain-conversion",
        "label": "增益换算"
      }
    ]
  },
  "en": {
    "title": "Antenna Modeling",
    "kicker": "ANTENNAS / ANTENNA MODELING",
    "suffix": "ANTENNA MODELING",
    "count": "4 software packages · 4 workflow steps · 11 radiation patterns · 3 estimators",
    "subtitle": "EZNEC · MMANA-GAL · 4NEC2",
    "intro": "Estimate dimensions first, then read the pattern: the dipole / Yagi / vertical estimators answer “how big”, the 11 normalised patterns answer “what shape”, and the software and workflow answer “how to compute it”. The estimators calculate locally from formulas only; the patterns are schematic curves, not simulation results.",
    "readpathLabel": "READ PATH",
    "readpathAria": "Reading order for this page",
    "readpathItems": [
      "Patterns",
      "Estimate size",
      "Pick software",
      "Note the tips"
    ],
    "scope": "Quick reference and estimation only: 11 normalised patterns + 3 dimension estimators + 4 software packages and a 4-step workflow; no solver connection, no model upload and no saved designs.",
    "pipeTitle": "Model pipeline / PIPELINE",
    "pipeMeta": "4 steps",
    "pipeAria": "Four modelling steps",
    "pipeNote": "Schematic: the four steps are the common workflow of modelling software, not a running state of this page; this page does not run a solver.",
    "pipeRows": [
      {
        "no": "01",
        "name": "Modelling",
        "words": "Coordinates · wire diameter · material"
      },
      {
        "no": "02",
        "name": "Set the band",
        "words": "Frequency range · ground · height"
      },
      {
        "no": "03",
        "name": "Solve",
        "words": "Impedance · SWR · pattern"
      },
      {
        "no": "04",
        "name": "Optimise",
        "words": "Dimensions · SWR · gain"
      }
    ],
    "readoutValues": [
      "4",
      "11",
      "3",
      "4"
    ],
    "readoutUnits": [
      "",
      "types",
      "",
      "items"
    ],
    "readoutLabels": [
      "Common software",
      "Normalised patterns",
      "Dimension estimators",
      "Usage notes"
    ],
    "readoutSubs": [
      "EZNEC / MMANA-GAL / 4NEC2 / NEC2 engine",
      "7 azimuth + 4 elevation · schematic only",
      "Dipole / Yagi / vertical · local formulas",
      "Environment / wire diameter / segments / free tools"
    ],
    "scopeTitle": "01 PATTERN SCOPE",
    "scopeMeta": "11 types · 7 azimuth + 4 elevation · normalised",
    "scopeAria": "Pattern type",
    "railAz": "Azimuth / AZIMUTH",
    "railEl": "Elevation / ELEVATION",
    "railAzMeta": "7 · 0–360°",
    "railElMeta": "4 · 0–90°",
    "tabs": [
      "Dipole E-plane",
      "Dipole H-plane",
      "Three-element Yagi",
      "Two-element Yagi",
      "Four-element Yagi",
      "Square loop",
      "Delta loop",
      "Vertical antenna",
      "Vertical antenna (with radials)",
      "Dipole (height adjustable)",
      "Horizontal loop"
    ],
    "stageTitle": "Normalised pattern / PATTERN",
    "stageFlag": "Schematic · not a simulation",
    "plotAria": "Normalised antenna pattern; the selected type's name, shape and use are in the readout",
    "legendAria": "Pattern legend",
    "legend": [
      "Normalised curve",
      "Rings 0.25 / 0.50 / 0.75 / 1.00",
      "Azimuth 0–360° · elevation 0–90°"
    ],
    "patterns": [
      {
        "key": "dipole-e",
        "name": "Dipole E-plane",
        "en": "DIPOLE E",
        "plane": "Azimuth · 0–360°",
        "shape": "Figure eight",
        "peak": "90° / 270°",
        "use": "Bidirectional · DX",
        "note": "Maximum radiation is broadside to the element; zero along its axis."
      },
      {
        "key": "dipole-h",
        "name": "Dipole H-plane",
        "en": "DIPOLE H",
        "plane": "Azimuth · 0–360°",
        "shape": "Omnidirectional circle",
        "peak": "0–360° omnidirectional",
        "use": "Omnidirectional",
        "note": "Omnidirectional in the horizontal plane; only a vertically mounted dipole has the H-plane as its horizontal pattern."
      },
      {
        "key": "yagi3",
        "name": "Three-element Yagi",
        "en": "YAGI 3",
        "plane": "Azimuth · 0–360°",
        "shape": "Forward main lobe · rear lobe about −20 dB",
        "peak": "0° forward",
        "use": "DX · directional",
        "note": "Forward main lobe with the rear lobe strongly suppressed."
      },
      {
        "key": "yagi2",
        "name": "Two-element Yagi",
        "en": "YAGI 2",
        "plane": "Azimuth · 0–360°",
        "shape": "Forward main lobe · rear lobe about −10 dB",
        "peak": "0° forward",
        "use": "Entry-level directional",
        "note": "Reflector + driven element; the rear lobe is larger than a three-element Yagi's."
      },
      {
        "key": "yagi4",
        "name": "Four-element Yagi",
        "en": "YAGI 4",
        "plane": "Azimuth · 0–360°",
        "shape": "Narrow forward main lobe · rear lobe about −22 dB",
        "peak": "0° forward",
        "use": "Long-distance DX",
        "note": "Sharper main lobe and smaller rear lobe."
      },
      {
        "key": "square",
        "name": "Square loop",
        "en": "SQUARE LOOP",
        "plane": "Azimuth · 0–360°",
        "shape": "Nearly omnidirectional · slightly stronger in 4 directions",
        "peak": "Edge-midpoint directions",
        "use": "Multi-directional",
        "note": "Nearly omnidirectional in the horizontal plane, with about 2 dB of ripple."
      },
      {
        "key": "delta",
        "name": "Delta loop",
        "en": "DELTA LOOP",
        "plane": "Azimuth · 0–360°",
        "shape": "Nearly omnidirectional · slightly stronger in 3 directions",
        "peak": "Three directions",
        "use": "Multi-directional",
        "note": "Nearly omnidirectional in the horizontal plane, with very little directivity."
      },
      {
        "key": "vertical",
        "name": "Vertical antenna",
        "en": "VERTICAL",
        "plane": "Elevation · 0–90°",
        "shape": "Low-angle main lobe",
        "peak": "0° horizon",
        "use": "DX",
        "note": "1/4λ above ground, low-angle main lobe."
      },
      {
        "key": "vertical-gp",
        "name": "Vertical antenna (with radials)",
        "en": "VERTICAL + GP",
        "plane": "Elevation · 0–90°",
        "shape": "Lower, more concentrated low-angle main lobe",
        "peak": "0° horizon",
        "use": "DX",
        "note": "Radials reduce ground loss; the main lobe sits lower than a plain vertical's."
      },
      {
        "key": "dipole-el",
        "name": "Dipole (height adjustable)",
        "en": "DIPOLE @ HEIGHT",
        "plane": "Elevation · 0–90°",
        "shape": "Main lobe moves with height",
        "peak": "0.25λ zenith · 0.50λ about 30° · 1.00λ about 14.5°",
        "use": "NVIS ↔ DX",
        "note": "Low mounting points the lobe up; higher mounting lowers the take-off angle."
      },
      {
        "key": "loop",
        "name": "Horizontal loop",
        "en": "HORIZONTAL LOOP",
        "plane": "Elevation · 0–90°",
        "shape": "High-angle main lobe",
        "peak": "90° zenith",
        "use": "NVIS short range",
        "note": "1λ horizontal loop with its strongest lobe at high angles."
      }
    ],
    "factLabels": [
      "Shape",
      "Max direction",
      "Use"
    ],
    "switchHead": "SELECT / SWITCH",
    "switchText": "7 azimuth · 4 elevation; Tab into the rail and use the arrow keys to switch.",
    "howtoHead": "How to read / HOW TO READ",
    "howtoRadialLabel": "Radial",
    "howtoRadialText": "Normalised gain 0–1",
    "howtoRingLabel": "Rings",
    "howtoAngleLabel": "Angles",
    "heightHead": "Height / HEIGHT",
    "heightNote": "Low mounting points the main lobe up; higher mounting lowers the take-off angle. Shown for this type only.",
    "heightStatesAria": "Three height states",
    "heightStates": [
      [
        "0.25 λ",
        "Zenith"
      ],
      [
        "0.50 λ",
        "About 30°"
      ],
      [
        "1.00 λ",
        "About 14.5°"
      ]
    ],
    "sliderAria": "Height (wavelengths)",
    "notesHead": "Reading notes / NOTES",
    "scopeNoteText": "Polar plots show the normalised radiation pattern. Azimuth: a dipole's E-plane is a figure eight (maximum radiation broadside to the element) and the H-plane is omnidirectional; a 3-element Yagi has a forward main lobe with the rear lobe strongly suppressed, while square / triangular loops are roughly omnidirectional horizontally (very little directivity). Elevation: a vertical antenna favours low angles (good for DX) and a horizontal loop favours high angles (good for NVIS short-range work). Choosing Dipole (adjustable height) lets you drag the height slider and watch the main lobe change — low heights point up, higher heights lower the take-off angle.",
    "scopeFoot": "The normalised curve only shows shape; it is not a simulation result and gives no impedance or gain readings.",
    "estTitle": "02 DIMENSION WORKBENCH",
    "estMeta": "3 estimators · local formulas · live input",
    "estIntro": "The three estimators are independent and default to 14.200 MHz; readings are calculated locally from formulas. The sketches mark only dimension relationships — the numbers are in the readout cells.",
    "estFoot": "Readings keep two decimals; the three estimators are independent.",
    "guardHead": "Input range",
    "guardAria": "Estimator input range",
    "guardItems": [
      "Dipole / Yagi: f ≤ 0 → “Enter a positive frequency”",
      "Dipole k is clamped to 0.50–1.00",
      "Vertical: f ≤ 0 or k out of range → “Enter a valid frequency and velocity factor”",
      "Directors 0–5 · at 0 only reflector + driven remain"
    ],
    "freqLabel": "Frequency (MHz)",
    "freqHint": "Default 14.200",
    "kLabel": "Velocity factor k",
    "directorsLabel": "Number of directors",
    "calcs": [
      {
        "key": "dipole",
        "no": "D1",
        "tone": "accent",
        "title": "Dipole / DIPOLE",
        "tag": "Half-wave",
        "sketch": [
          "h ≈ 150/f",
          "L",
          "L/2",
          "L/2"
        ],
        "reads": [
          [
            "Half-wave length",
            "10.04"
          ],
          [
            "Each leg",
            "5.02"
          ],
          [
            "1/4 wavelength",
            "5.02"
          ],
          [
            "Suggested height",
            "10.56"
          ]
        ],
        "note": "Estimate the size before modelling: a half-wave dipole is about 150/f × k long overall (each leg is half of that); mounting height near a half wavelength is recommended.",
        "formula": "L ≈ 150/f × k · each leg = L/2 · height ≈ 150/f"
      },
      {
        "key": "yagi",
        "no": "D2",
        "tone": "blue",
        "title": "Yagi / YAGI",
        "tag": "Reflector + driven + directors",
        "sketch": [
          "R",
          "D",
          "1",
          "2",
          "S1",
          "S2"
        ],
        "reads": [
          [
            "Reflector",
            "11.09"
          ],
          [
            "Driven element",
            "10.04"
          ],
          [
            "Director 1",
            "9.51"
          ],
          [
            "Director 2",
            "9.30"
          ],
          [
            "Reflector–driven",
            "4.23"
          ],
          [
            "Director spacing",
            "3.17"
          ]
        ],
        "note": "The reflector is slightly longer than half-wave, the driven element slightly shorter, and directors get progressively shorter; more elements mean a sharper main lobe and smaller back lobe.",
        "formula": "λ = 300/f · reflector 0.525λ · driven 0.475λ · directors from 0.450λ"
      },
      {
        "key": "vertical",
        "no": "D3",
        "tone": "green",
        "title": "Vertical / VERTICAL",
        "tag": "1/4 λ + radials",
        "sketch": [
          "1/4λ · k",
          "RADIAL 1/4λ · 1.05"
        ],
        "reads": [
          [
            "Radiator",
            "5.02"
          ],
          [
            "Each radial",
            "5.55"
          ]
        ],
        "note": "Quarter-wave vertical + radials: radiator about λ/4 (times velocity factor), radials slightly longer; low-angle main lobe suits DX.",
        "formula": "Radiator 0.25λ × k · radials 0.25λ × 1.05"
      }
    ],
    "swTitle": "03 SOFTWARE & WORKFLOW",
    "swMeta": "4 software packages · 4 workflow steps",
    "swIntro": "The left answers “which to use”, the right answers “how to go”. The four steps are a common order, not a one-off checklist.",
    "swTableAria": "Common antenna modelling software",
    "swCols": [
      "#",
      "Software / SOFTWARE",
      "Type",
      "Notes / NOTES"
    ],
    "swRows": [
      {
        "no": "01",
        "name": "EZNEC",
        "kind": "Free",
        "note": "Based on the method of moments (NEC engine) with a friendly interface — the classic first choice; released as free software after the author retired in 2022."
      },
      {
        "no": "02",
        "name": "MMANA-GAL",
        "kind": "Free",
        "note": "Free antenna modelling and optimisation with a clean interface."
      },
      {
        "no": "03",
        "name": "4NEC2",
        "kind": "Free",
        "note": "A free modelling tool with an NEC2 engine and a comprehensive feature set."
      },
      {
        "no": "04",
        "name": "NEC2 engine",
        "kind": "Algorithm",
        "note": "Numerical electromagnetics code that computes an antenna's pattern and impedance."
      }
    ],
    "flowAria": "Four modelling steps",
    "flowRows": [
      {
        "no": "01",
        "tone": "blue",
        "name": "Modelling",
        "words": "Coordinates · wire diameter · material",
        "text": "Enter the element coordinates, wire diameter and material to define the antenna geometry."
      },
      {
        "no": "02",
        "tone": "accent",
        "name": "Set the band",
        "words": "Frequency range · ground · height",
        "text": "Specify the simulation frequency range, and set the ground type and mounting height."
      },
      {
        "no": "03",
        "tone": "green",
        "name": "Solve",
        "words": "Impedance · SWR · pattern",
        "text": "Run the solver to obtain impedance, SWR and the radiation pattern."
      },
      {
        "no": "04",
        "tone": "gold",
        "name": "Optimise",
        "words": "Dimensions · SWR · gain",
        "text": "Adjust dimensions while watching SWR and gain, iterating until satisfied."
      }
    ],
    "flowLoop": "Change dimensions → recompute → check SWR and gain, iterating until satisfied (step 04).",
    "notesTitle": "04 NOTES & TOOLS",
    "notesMeta": "4 items · 5 related calculators",
    "tipsAria": "Four usage notes",
    "tips": [
      {
        "no": "T1",
        "key": "model-first",
        "tone": "accent",
        "name": "Model first, then build",
        "short": "Calculate before cutting",
        "text": "Model first, build afterwards: simulation greatly reduces the trial-and-error cost of antenna tuning."
      },
      {
        "no": "T2",
        "key": "environment",
        "tone": "blue",
        "name": "Environment changes results",
        "short": "Fine-tune after installation",
        "text": "Simulation results depend on the ground and surroundings, so fine tuning is still needed after installation."
      },
      {
        "no": "T3",
        "key": "wire-segments",
        "tone": "gold",
        "name": "Wire diameter and segments",
        "short": "Too few segments lose accuracy",
        "text": "Pay attention to wire diameter and the number of segments; too few segments make the results inaccurate."
      },
      {
        "no": "T4",
        "key": "free-tools",
        "tone": "green",
        "name": "Free tools suffice",
        "short": "Free tools are enough",
        "text": "Free tools (MMANA-GAL / 4NEC2) are enough for the great majority of amateur needs."
      }
    ],
    "toolsAria": "Five related calculators",
    "toolsNote": "5 links jump to the matching anchors on /tools.",
    "tools": [
      {
        "no": "01",
        "path": "/tools#antenna-length",
        "label": "Antenna length"
      },
      {
        "no": "02",
        "path": "/tools#coil-yagi",
        "label": "Coil / Yagi elements"
      },
      {
        "no": "03",
        "path": "/tools#swr",
        "label": "SWR conversion"
      },
      {
        "no": "04",
        "path": "/tools#feedline-loss",
        "label": "Feedline loss"
      },
      {
        "no": "05",
        "path": "/tools#gain-conversion",
        "label": "Gain conversion"
      }
    ]
  },
  "es": {
    "title": "Modelado de antenas",
    "kicker": "ANTENAS / MODELADO DE ANTENAS",
    "suffix": "MODELADO DE ANTENAS",
    "count": "4 programas · 4 pasos del flujo · 11 diagramas de radiación · 3 estimadores",
    "subtitle": "EZNEC · MMANA-GAL · 4NEC2",
    "intro": "Primero las dimensiones y luego el diagrama: los estimadores de dipolo / Yagi / vertical responden «cuánto mide», los 11 diagramas normalizados responden «qué forma tiene» y el software y el flujo responden «cómo se calcula». Los estimadores solo calculan localmente con fórmulas; los diagramas son curvas esquemáticas, no resultados de simulación.",
    "readpathLabel": "RUTA DE LECTURA",
    "readpathAria": "Orden de lectura de la página",
    "readpathItems": [
      "Diagramas",
      "Calcular tamaño",
      "Elegir programa",
      "Anotar consejos"
    ],
    "scope": "Solo consulta y estimación: 11 diagramas normalizados + 3 estimadores de dimensiones + 4 programas y un flujo de 4 pasos; no se conecta a un solucionador, no se suben modelos y no se guardan diseños.",
    "pipeTitle": "Cadena de modelado / PIPELINE",
    "pipeMeta": "4 pasos",
    "pipeAria": "Cuatro pasos de modelado",
    "pipeNote": "Esquema: los cuatro pasos son el flujo habitual del software de modelado, no un estado de ejecución de esta página; esta página no ejecuta un solucionador.",
    "pipeRows": [
      {
        "no": "01",
        "name": "Modelado",
        "words": "Coordenadas · diámetro · material"
      },
      {
        "no": "02",
        "name": "Configurar la banda",
        "words": "Rango de frecuencia · suelo · altura"
      },
      {
        "no": "03",
        "name": "Resolver",
        "words": "Impedancia · ROE · diagrama"
      },
      {
        "no": "04",
        "name": "Optimizar",
        "words": "Dimensiones · ROE · ganancia"
      }
    ],
    "readoutValues": [
      "4",
      "11",
      "3",
      "4"
    ],
    "readoutUnits": [
      "",
      "tipos",
      "",
      "entradas"
    ],
    "readoutLabels": [
      "Software habitual",
      "Diagramas normalizados",
      "Estimadores de tamaño",
      "Notas de uso"
    ],
    "readoutSubs": [
      "EZNEC / MMANA-GAL / 4NEC2 / Núcleo NEC2",
      "7 azimut + 4 elevación · solo esquema",
      "Dipolo / Yagi / vertical · fórmulas locales",
      "Entorno / diámetro / segmentos / herramientas gratuitas"
    ],
    "scopeTitle": "01 DIAGRAMAS DE RADIACIÓN",
    "scopeMeta": "11 tipos · 7 azimut + 4 elevación · normalizado",
    "scopeAria": "Tipo de diagrama",
    "railAz": "Azimut / AZIMUTH",
    "railEl": "Elevación / ELEVATION",
    "railAzMeta": "7 · 0–360°",
    "railElMeta": "4 · 0–90°",
    "tabs": [
      "Dipolo, plano E",
      "Dipolo, plano H",
      "Yagi de tres elementos",
      "Yagi de dos elementos",
      "Yagi de cuatro elementos",
      "Bucle cuadrado",
      "Bucle triangular",
      "Antena vertical",
      "Antena vertical (con radiales)",
      "Dipolo (altura ajustable)",
      "Bucle horizontal"
    ],
    "stageTitle": "Diagrama normalizado / PATTERN",
    "stageFlag": "Esquemático · no es una simulación",
    "plotAria": "Diagrama normalizado de la antena; el nombre, la forma y el uso del tipo seleccionado están en la lectura",
    "legendAria": "Leyenda del diagrama",
    "legend": [
      "Curva normalizada",
      "Anillos 0.25 / 0.50 / 0.75 / 1.00",
      "Azimut 0–360° · elevación 0–90°"
    ],
    "patterns": [
      {
        "key": "dipole-e",
        "name": "Dipolo, plano E",
        "en": "DIPOLE E",
        "plane": "Azimut · 0–360°",
        "shape": "Forma de ocho",
        "peak": "90° / 270°",
        "use": "Bidireccional · DX",
        "note": "La máxima radiación es perpendicular al elemento; nula en su eje."
      },
      {
        "key": "dipole-h",
        "name": "Dipolo, plano H",
        "en": "DIPOLE H",
        "plane": "Azimut · 0–360°",
        "shape": "Círculo omnidireccional",
        "peak": "0–360° omnidireccional",
        "use": "Omnidireccional",
        "note": "Omnidireccional en el plano horizontal; solo un dipolo montado en vertical tiene el plano H como diagrama horizontal."
      },
      {
        "key": "yagi3",
        "name": "Yagi de tres elementos",
        "en": "YAGI 3",
        "plane": "Azimut · 0–360°",
        "shape": "Lóbulo principal frontal · lóbulo trasero aprox. −20 dB",
        "peak": "0° al frente",
        "use": "DX · direccional",
        "note": "Lóbulo principal frontal con el lóbulo trasero muy suprimido."
      },
      {
        "key": "yagi2",
        "name": "Yagi de dos elementos",
        "en": "YAGI 2",
        "plane": "Azimut · 0–360°",
        "shape": "Lóbulo principal frontal · lóbulo trasero aprox. −10 dB",
        "peak": "0° al frente",
        "use": "Direccional de iniciación",
        "note": "Reflector + elemento activo; el lóbulo trasero es mayor que en una Yagi de tres elementos."
      },
      {
        "key": "yagi4",
        "name": "Yagi de cuatro elementos",
        "en": "YAGI 4",
        "plane": "Azimut · 0–360°",
        "shape": "Lóbulo principal frontal estrecho · lóbulo trasero aprox. −22 dB",
        "peak": "0° al frente",
        "use": "DX de larga distancia",
        "note": "Lóbulo principal más estrecho y lóbulo trasero menor."
      },
      {
        "key": "square",
        "name": "Bucle cuadrado",
        "en": "SQUARE LOOP",
        "plane": "Azimut · 0–360°",
        "shape": "Casi omnidireccional · algo más fuerte en 4 direcciones",
        "peak": "Direcciones de los puntos medios",
        "use": "Multidireccional",
        "note": "Casi omnidireccional en el plano horizontal, con unas 2 dB de variación."
      },
      {
        "key": "delta",
        "name": "Bucle triangular",
        "en": "DELTA LOOP",
        "plane": "Azimut · 0–360°",
        "shape": "Casi omnidireccional · algo más fuerte en 3 direcciones",
        "peak": "Tres direcciones",
        "use": "Multidireccional",
        "note": "Casi omnidireccional en el plano horizontal, con muy poca directividad."
      },
      {
        "key": "vertical",
        "name": "Antena vertical",
        "en": "VERTICAL",
        "plane": "Elevación · 0–90°",
        "shape": "Lóbulo principal de ángulo bajo",
        "peak": "0° horizonte",
        "use": "DX",
        "note": "1/4λ sobre tierra, lóbulo principal de ángulo bajo."
      },
      {
        "key": "vertical-gp",
        "name": "Antena vertical (con radiales)",
        "en": "VERTICAL + GP",
        "plane": "Elevación · 0–90°",
        "shape": "Lóbulo principal de ángulo bajo más bajo y concentrado",
        "peak": "0° horizonte",
        "use": "DX",
        "note": "Los radiales reducen las pérdidas de tierra; el lóbulo principal queda más bajo que en una vertical sin radiales."
      },
      {
        "key": "dipole-el",
        "name": "Dipolo (altura ajustable)",
        "en": "DIPOLE @ HEIGHT",
        "plane": "Elevación · 0–90°",
        "shape": "El lóbulo principal se mueve con la altura",
        "peak": "0.25λ cénit · 0.50λ aprox. 30° · 1.00λ aprox. 14.5°",
        "use": "NVIS ↔ DX",
        "note": "A poca altura el lóbulo apunta hacia arriba; a más altura baja el ángulo de salida."
      },
      {
        "key": "loop",
        "name": "Bucle horizontal",
        "en": "HORIZONTAL LOOP",
        "plane": "Elevación · 0–90°",
        "shape": "Lóbulo principal de ángulo alto",
        "peak": "90° cénit",
        "use": "NVIS corta distancia",
        "note": "Bucle horizontal de 1λ con el lóbulo más fuerte en ángulos altos."
      }
    ],
    "factLabels": [
      "Forma",
      "Dirección máxima",
      "Uso"
    ],
    "switchHead": "SELECT / CAMBIAR",
    "switchText": "7 de azimut · 4 de elevación; Tab entra en la pista y las flechas cambian de tipo.",
    "howtoHead": "Cómo leer / HOW TO READ",
    "howtoRadialLabel": "Radial",
    "howtoRadialText": "Ganancia normalizada 0–1",
    "howtoRingLabel": "Anillos",
    "howtoAngleLabel": "Ángulos",
    "heightHead": "Altura / HEIGHT",
    "heightNote": "A poca altura el lóbulo principal apunta hacia arriba; a mayor altura baja el ángulo de salida. Solo aparece para este tipo.",
    "heightStatesAria": "Tres alturas de ejemplo",
    "heightStates": [
      [
        "0.25 λ",
        "Cénit"
      ],
      [
        "0.50 λ",
        "Aprox. 30°"
      ],
      [
        "1.00 λ",
        "Aprox. 14.5°"
      ]
    ],
    "sliderAria": "Altura (longitudes de onda)",
    "notesHead": "Notas de lectura / NOTES",
    "scopeNoteText": "Los gráficos polares muestran el diagrama de radiación normalizado. Azimut: el plano E de un dipolo tiene forma de ocho (máxima radiación perpendicular al elemento) y el plano H es omnidireccional; una Yagi de 3 elementos tiene lóbulo principal frontal y lóbulo trasero muy suprimido, y los bucles cuadrados / triangulares son casi omnidireccionales en horizontal (muy poca directividad). Elevación: una antena vertical favorece ángulos bajos (buena para DX) y un bucle horizontal favorece ángulos altos (buena para NVIS a corta distancia). Al elegir Dipolo (altura ajustable) puedes arrastrar el control de altura y ver cómo cambia el lóbulo principal: a poca altura apunta hacia arriba y a mayor altura baja el ángulo.",
    "scopeFoot": "La curva normalizada solo muestra la forma; no es un resultado de simulación y no da lecturas de impedancia ni ganancia.",
    "estTitle": "02 BANCO DE DIMENSIONES",
    "estMeta": "3 estimadores · fórmulas locales · al instante",
    "estIntro": "Los tres estimadores son independientes y parten de 14.200 MHz; las lecturas se calculan localmente con fórmulas. Los esquemas solo indican relaciones de dimensiones; los números están en las casillas de lectura.",
    "estFoot": "Las lecturas conservan dos decimales; los tres estimadores son independientes.",
    "guardHead": "Rango de entrada",
    "guardAria": "Rango de entrada de los estimadores",
    "guardItems": [
      "Dipolo / Yagi: f ≤ 0 → «Introduce una frecuencia positiva»",
      "k del dipolo se limita a 0.50–1.00",
      "Vertical: f ≤ 0 o k fuera de rango → «Introduce una frecuencia y un factor de velocidad válidos»",
      "Directores 0–5 · con 0 solo quedan reflector + activo"
    ],
    "freqLabel": "Frecuencia (MHz)",
    "freqHint": "Por defecto 14.200",
    "kLabel": "Factor de acortamiento k",
    "directorsLabel": "Nº de directores",
    "calcs": [
      {
        "key": "dipole",
        "no": "D1",
        "tone": "accent",
        "title": "Dipolo / DIPOLE",
        "tag": "Media onda",
        "sketch": [
          "h ≈ 150/f",
          "L",
          "L/2",
          "L/2"
        ],
        "reads": [
          [
            "Longitud de media onda",
            "10.04"
          ],
          [
            "Cada brazo",
            "5.02"
          ],
          [
            "1/4 de onda",
            "5.02"
          ],
          [
            "Altura sugerida",
            "10.56"
          ]
        ],
        "note": "Calcula primero el tamaño y luego modela: un dipolo de media onda mide unos 150/f × k en total (cada brazo es la mitad); se recomienda una altura cercana a media longitud de onda.",
        "formula": "L ≈ 150/f × k · cada brazo = L/2 · altura ≈ 150/f"
      },
      {
        "key": "yagi",
        "no": "D2",
        "tone": "blue",
        "title": "Yagi / YAGI",
        "tag": "Reflector + activo + directores",
        "sketch": [
          "R",
          "D",
          "1",
          "2",
          "S1",
          "S2"
        ],
        "reads": [
          [
            "Reflector",
            "11.09"
          ],
          [
            "Elemento activo",
            "10.04"
          ],
          [
            "Director 1",
            "9.51"
          ],
          [
            "Director 2",
            "9.30"
          ],
          [
            "Reflector–activo",
            "4.23"
          ],
          [
            "Separación entre directores",
            "3.17"
          ]
        ],
        "note": "El reflector es algo más largo que media onda, el elemento activo algo más corto y los directores progresivamente más cortos; más elementos dan un lóbulo principal más agudo y menor lóbulo trasero.",
        "formula": "λ = 300/f · reflector 0.525λ · activo 0.475λ · directores desde 0.450λ"
      },
      {
        "key": "vertical",
        "no": "D3",
        "tone": "green",
        "title": "Vertical / VERTICAL",
        "tag": "1/4 λ + radiales",
        "sketch": [
          "1/4λ · k",
          "RADIAL 1/4λ · 1.05"
        ],
        "reads": [
          [
            "Radiador",
            "5.02"
          ],
          [
            "Cada radial",
            "5.55"
          ]
        ],
        "note": "Vertical de cuarto de onda + radiales: radiador de λ/4 (por factor de velocidad), radiales algo más largos; lóbulo principal de ángulo bajo, ideal para DX.",
        "formula": "Radiador 0.25λ × k · radiales 0.25λ × 1.05"
      }
    ],
    "swTitle": "03 SOFTWARE Y FLUJO",
    "swMeta": "4 programas · 4 pasos del flujo",
    "swIntro": "La izquierda responde «cuál usar» y la derecha «cómo avanzar». Los cuatro pasos son un orden habitual, no una lista de una sola vez.",
    "swTableAria": "Software habitual de modelado de antenas",
    "swCols": [
      "#",
      "Software / SOFTWARE",
      "Tipo",
      "Notas / NOTES"
    ],
    "swRows": [
      {
        "no": "01",
        "name": "EZNEC",
        "kind": "Gratuito",
        "note": "Basado en el método de los momentos (núcleo NEC) con interfaz amigable: la opción clásica; se publicó gratuitamente tras la jubilación del autor en 2022."
      },
      {
        "no": "02",
        "name": "MMANA-GAL",
        "kind": "Gratuito",
        "note": "Modelado y optimización de antenas gratuitos, con interfaz sencilla."
      },
      {
        "no": "03",
        "name": "4NEC2",
        "kind": "Gratuito",
        "note": "Herramienta de modelado gratuita con núcleo NEC2 y funciones completas."
      },
      {
        "no": "04",
        "name": "Núcleo NEC2",
        "kind": "Algoritmo",
        "note": "Código de electromagnetismo numérico que calcula el diagrama de radiación y la impedancia de la antena."
      }
    ],
    "flowAria": "Cuatro pasos de modelado",
    "flowRows": [
      {
        "no": "01",
        "tone": "blue",
        "name": "Modelado",
        "words": "Coordenadas · diámetro · material",
        "text": "Introduzca las coordenadas de los elementos, el diámetro del hilo y el material para definir la geometría de la antena."
      },
      {
        "no": "02",
        "tone": "accent",
        "name": "Configurar la banda",
        "words": "Rango de frecuencia · suelo · altura",
        "text": "Especifique el rango de frecuencia de simulación y configure el tipo de terreno y la altura de instalación."
      },
      {
        "no": "03",
        "tone": "green",
        "name": "Resolver",
        "words": "Impedancia · ROE · diagrama",
        "text": "Ejecute el solucionador para obtener impedancia, ROE y diagrama de radiación."
      },
      {
        "no": "04",
        "tone": "gold",
        "name": "Optimizar",
        "words": "Dimensiones · ROE · ganancia",
        "text": "Ajuste las dimensiones observando la ROE y la ganancia, e itere hasta quedar satisfecho."
      }
    ],
    "flowLoop": "Cambiar dimensiones → recalcular → ver ROE y ganancia, iterando hasta quedar satisfecho (paso 04).",
    "notesTitle": "04 NOTAS Y HERRAMIENTAS",
    "notesMeta": "4 entradas · 5 calculadoras",
    "tipsAria": "Cuatro notas de uso",
    "tips": [
      {
        "no": "T1",
        "key": "model-first",
        "tone": "accent",
        "name": "Primero modelar, luego construir",
        "short": "Calcular antes de cortar",
        "text": "Modele primero y construya después: la simulación reduce mucho el coste de prueba y error al ajustar la antena."
      },
      {
        "no": "T2",
        "key": "environment",
        "tone": "blue",
        "name": "El entorno cambia el resultado",
        "short": "Ajuste fino tras instalar",
        "text": "Los resultados de la simulación dependen del terreno y del entorno, por lo que tras la instalación aún hace falta un ajuste fino."
      },
      {
        "no": "T3",
        "key": "wire-segments",
        "tone": "gold",
        "name": "Diámetro y segmentos",
        "short": "Pocos segmentos pierden precisión",
        "text": "Cuide el diámetro del hilo y el número de segmentos: pocos segmentos dan resultados inexactos."
      },
      {
        "no": "T4",
        "key": "free-tools",
        "tone": "green",
        "name": "Los gratuitos bastan",
        "short": "Las herramientas gratuitas bastan",
        "text": "Las herramientas gratuitas (MMANA-GAL / 4NEC2) bastan para la inmensa mayoría de las necesidades de los radioaficionados."
      }
    ],
    "toolsAria": "Cinco calculadoras relacionadas",
    "toolsNote": "5 enlaces llevan a las anclas correspondientes de /tools.",
    "tools": [
      {
        "no": "01",
        "path": "/tools#antenna-length",
        "label": "Longitud de antena"
      },
      {
        "no": "02",
        "path": "/tools#coil-yagi",
        "label": "Bobina / Elementos Yagi"
      },
      {
        "no": "03",
        "path": "/tools#swr",
        "label": "Conversión de ROE"
      },
      {
        "no": "04",
        "path": "/tools#feedline-loss",
        "label": "Pérdidas en la línea"
      },
      {
        "no": "05",
        "path": "/tools#gain-conversion",
        "label": "Conversión de ganancia"
      }
    ]
  }
} as const;

type Locale = keyof typeof COPY;

async function openModeling(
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
  await page.goto("/antenna-modeling");
  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "tools");
  await expect(page.locator(".md-amt-page")).toBeVisible();
  await expect(page.locator("#md-amt-notes .md-amt-tip").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".md-amt-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-amt-tip-text").first().textContent(), {
        message: `${locale} 知识库译文加载`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const notes = page.locator("#md-amt-notes");
  await expect(notes).toHaveCount(1, { timeout: 10_000 });
  await notes.scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

const INK_TOKENS: Record<string, string> = {
  accent: "--md-accent-ink",
  blue: "--md-blue-ink",
  green: "--md-green-ink",
  gold: "--md-gold-ink",
};

const TONE_TOKENS: Record<string, string> = {
  accent: "--md-accent",
  blue: "--md-blue",
  green: "--md-green",
  gold: "--md-gold",
};

test("现代风天线建模软件：页头建模链路、读数、方向图台、三联估算、软件流程与要点工具", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModeling(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 导语 / 四步读法 / 范围说明 / 建模链路。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-amt-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-amt-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-amt-intro")).toHaveText(copy.intro);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
    `04${copy.readpathItems[3]}`,
  ]);
  await expect(page.locator(".md-amt-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-amt-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const intro = box(".md-amt-intro");
    const readpath = box(".md-readpath");
    const scope = box(".md-amt-scope");
    const side = box(".md-amt-head-side");
    return {
      introBottom: Math.round(intro.bottom),
      readpathTop: Math.round(readpath.top),
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
    };
  });
  expect(headOrder.readpathTop, "导语排在读法索引之前").toBeGreaterThanOrEqual(
    headOrder.introBottom,
  );
  expect(headOrder.scopeTop, "读法索引排在范围说明之前").toBeGreaterThanOrEqual(
    headOrder.readpathBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（建模链路）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );

  // 建模链路：卡片头 + 四行（微字形 / 序号 / 步骤名 / 动作词）+ 读图注。
  await expect(page.locator(".md-amt-pipe-head span")).toHaveText([copy.pipeTitle, copy.pipeMeta]);
  await expect(page.locator(".md-amt-pipe-rows")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-amt-pipe-rows")).toHaveAttribute("aria-label", copy.pipeAria);
  await expect(page.locator(".md-amt-pipe-row")).toHaveCount(4);
  for (const [index, row] of copy.pipeRows.entries()) {
    const node = page.locator(".md-amt-pipe-row").nth(index);
    await expect(node).toHaveAttribute("role", "listitem");
    await expect(node.locator(".md-amt-pipe-no")).toHaveText(row.no);
    await expect(node.locator(".md-amt-pipe-name")).toHaveText(row.name);
    await expect(node.locator(".md-amt-pipe-words")).toHaveText(row.words);
    const glyph = node.locator(".md-amt-pipe-svg");
    await expect(glyph).toHaveAttribute("viewBox", "0 0 40 24");
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
  }
  await expect(page.locator(".md-amt-pipe-note")).toHaveText(copy.pipeNote);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 方向图台。
  const scope = page.locator("#md-amt-scope");
  await expect(scope.locator(".md-panel-head-title")).toHaveText(copy.scopeTitle);
  await expect(scope.locator(".md-panel-head-meta")).toHaveText(copy.scopeMeta);
  await expect(scope).toHaveAttribute("aria-labelledby", "md-amt-scope-title");
  const rail = page.locator(".md-amt-rail");
  await expect(rail).toHaveAttribute("role", "radiogroup");
  await expect(rail).toHaveAttribute("aria-label", copy.scopeAria);
  await expect(page.locator(".md-amt-rail-head")).toHaveCount(2);
  await expect(page.locator(".md-amt-rail-head").nth(0).locator("span")).toHaveText([
    copy.railAz,
    copy.railAzMeta,
  ]);
  await expect(page.locator(".md-amt-rail-head").nth(1).locator("span")).toHaveText([
    copy.railEl,
    copy.railElMeta,
  ]);
  await expect(page.locator(".md-amt-tab")).toHaveText([...copy.tabs]);
  await expect(page.locator(".md-amt-tab-radio")).toHaveCount(11);
  const first = copy.patterns[0]!;
  await expect(page.locator(".md-amt-tab-radio[aria-checked='true']")).toHaveCount(1);
  await expect(page.locator("#md-amt-p-dipole-e")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".md-amt-tab").first()).toHaveCSS(
    "background-color",
    await tokenColor(page, "--md-accent"),
  );
  const cur = page.locator(".md-amt-cur");
  await expect(cur).toHaveAttribute("data-pattern", "dipole-e");
  await expect(cur).toHaveAttribute("data-group", "az");
  await expect(cur.locator(".md-amt-cur-name")).toHaveText(first.name);
  await expect(cur.locator(".md-amt-cur-en")).toHaveText(first.en);
  await expect(cur.locator(".md-amt-cur-en")).toHaveAttribute("aria-hidden", "true");
  await expect(cur.locator(".md-amt-plane")).toHaveText(first.plane);
  await expect(cur.locator(".md-amt-facts dt")).toHaveText([...copy.factLabels]);
  await expect(cur.locator(".md-amt-facts dd")).toHaveText([first.shape, first.peak, first.use]);
  await expect(cur.locator(".md-amt-cur-note")).toHaveText(first.note);
  await expect(cur.locator(".md-amt-switch-head")).toHaveText(copy.switchHead);
  await expect(cur.locator(".md-amt-switch span").nth(1)).toHaveText(copy.switchText);
  await expect(cur.locator(".md-amt-howto-head")).toHaveText(copy.howtoHead);
  await expect(cur.locator(".md-amt-howto")).toContainText(copy.howtoRadialLabel);
  await expect(cur.locator(".md-amt-howto")).toContainText(copy.howtoRadialText);
  await expect(cur.locator(".md-amt-howto")).toContainText("0.25 / 0.50 / 0.75 / 1.00");
  await expect(cur.locator(".md-amt-howto")).toContainText(copy.howtoRingLabel);
  await expect(cur.locator(".md-amt-howto")).toContainText(copy.howtoAngleLabel);
  await expect(cur.locator(".md-amt-height")).toHaveCount(0);
  const plot = page.locator(".md-amt-plot");
  await expect(plot).toHaveAttribute("role", "img");
  await expect(plot).toHaveAttribute("aria-label", copy.plotAria);
  await expect(plot).toHaveAttribute("viewBox", "0 0 360 360");
  await expect(plot.locator(".md-amt-axis-lab")).toHaveText(["0°", "90°", "180°", "270°"]);
  await expect(plot.locator(".md-amt-axis-ring")).toHaveCount(4);
  await expect(plot.locator(".md-amt-shape")).toHaveCount(1);
  await expect(plot.locator(".md-amt-shape")).toHaveAttribute("data-group", "az");
  await expect(plot.locator(".md-amt-shape")).toHaveAttribute("d", /^M 180\.0 180\.0 L /);
  await expect(page.locator(".md-amt-plot-legend")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-amt-plot-legend")).toHaveAttribute("aria-label", copy.legendAria);
  await expect(page.locator(".md-amt-plot-legend span")).toHaveText([...copy.legend]);
  await expect(scope.locator(".md-amt-scope-note-head")).toHaveText(copy.notesHead);
  await expect(scope.locator(".md-amt-scope-note p")).toHaveText(copy.scopeNoteText);
  await expect(scope.locator(".md-panel-foot")).toHaveText(copy.scopeFoot);

  // 02 三联尺寸估算。
  await revealAll(page);
  const est = page.locator("#md-amt-est");
  await expect(est.locator(".md-panel-head-title")).toHaveText(copy.estTitle);
  await expect(est.locator(".md-panel-head-meta")).toHaveText(copy.estMeta);
  await expect(est.locator(".md-amt-panel-intro")).toHaveText(copy.estIntro);
  await expect(est.locator(".md-amt-calc")).toHaveCount(3);
  for (const [index, card] of copy.calcs.entries()) {
    const node = page.locator(`#md-amt-calc-${card.key}`);
    await expect(node).toHaveAttribute("data-tone", card.tone);
    await expect(node.locator(".md-amt-calc-no")).toHaveText(card.no);
    await expect(node.locator(".md-amt-calc-title")).toHaveText(card.title);
    await expect(node.locator(".md-amt-calc-tag")).toHaveText(card.tag);
    const sketch = node.locator(".md-amt-sketch-svg");
    await expect(sketch).toHaveAttribute("viewBox", "0 0 160 84");
    await expect(sketch).toHaveAttribute("aria-hidden", "true");
    await expect(sketch.locator("text")).toHaveText([...card.sketch]);
    await expect(node.locator(".md-field-label")).toHaveText([
      copy.freqLabel,
      index === 1 ? copy.directorsLabel : copy.kLabel,
    ]);
    await expect(node.locator(".md-amt-fields")).toContainText(copy.freqHint);
    await expect(node.locator(".md-amt-reads div")).toHaveCount(card.reads.length);
    await expect(node.locator(".md-amt-reads dt")).toHaveText(card.reads.map((r) => r[0]));
    await expect(node.locator(".md-amt-reads dd")).toHaveText(card.reads.map((r) => `${r[1]}m`));
    await expect(node.locator(".md-amt-calc-note")).toHaveText(card.note);
    await expect(node.locator(".md-amt-formula")).toHaveText(card.formula);
    await expect(node).toHaveCSS(
      "border-top-color",
      await tokenColor(page, TONE_TOKENS[card.tone]!),
    );
    await expect(node.locator(".md-amt-calc-no")).toHaveCSS(
      "color",
      await tokenColor(page, INK_TOKENS[card.tone]!),
    );
  }
  await expect(est.locator(".md-amt-guard")).toHaveAttribute("role", "list");
  await expect(est.locator(".md-amt-guard")).toHaveAttribute("aria-label", copy.guardAria);
  await expect(est.locator(".md-amt-guard > span")).toHaveText([
    copy.guardHead,
    ...copy.guardItems,
  ]);
  await expect(est.locator(".md-panel-foot")).toHaveText(copy.estFoot);

  // 03 软件与流程。
  const sw = page.locator("#md-amt-sw");
  await expect(sw.locator(".md-panel-head-title")).toHaveText(copy.swTitle);
  await expect(sw.locator(".md-panel-head-meta")).toHaveText(copy.swMeta);
  await expect(sw.locator(".md-amt-panel-intro")).toHaveText(copy.swIntro);
  const ledger = sw.locator(".md-amt-sw");
  await expect(ledger).toHaveAttribute("role", "table");
  await expect(ledger).toHaveAttribute("aria-label", copy.swTableAria);
  await expect(ledger.locator(".md-amt-sw-head span")).toHaveText([...copy.swCols]);
  await expect(ledger.locator(".md-amt-sw-row")).toHaveCount(4);
  for (const [index, row] of copy.swRows.entries()) {
    const node = ledger.locator(".md-amt-sw-row").nth(index);
    await expect(node).toHaveAttribute("role", "row");
    await expect(node.locator(".md-amt-sw-no")).toHaveText(row.no);
    await expect(node.locator(".md-amt-sw-name")).toHaveText(row.name);
    await expect(node.locator(".md-amt-sw-type")).toHaveText(row.kind);
    await expect(node.locator(".md-amt-sw-note")).toHaveText(row.note);
  }
  await expect(sw.locator(".md-amt-flow")).toHaveAttribute("aria-label", copy.flowAria);
  await expect(sw.locator(".md-amt-flow-item")).toHaveCount(4);
  for (const [index, row] of copy.flowRows.entries()) {
    const node = sw.locator(".md-amt-flow-item").nth(index);
    await expect(node).toHaveAttribute("data-tone", row.tone);
    await expect(node.locator(".md-amt-flow-no")).toHaveText(row.no);
    await expect(node.locator(".md-amt-flow-name")).toHaveText(row.name);
    await expect(node.locator(".md-amt-flow-words")).toHaveText(row.words);
    await expect(node.locator("p")).toHaveText(row.text);
  }
  await expect(sw.locator(".md-amt-flow-note span")).toHaveAttribute("aria-hidden", "true");
  await expect(sw.locator(".md-amt-flow-note")).toContainText(copy.flowLoop);

  // 04 要点与工具。
  const notes = page.locator("#md-amt-notes");
  await expect(notes.locator(".md-panel-head-title")).toHaveText(copy.notesTitle);
  await expect(notes.locator(".md-panel-head-meta")).toHaveText(copy.notesMeta);
  await expect(notes.locator(".md-amt-tips")).toHaveAttribute("aria-label", copy.tipsAria);
  await expect(notes.locator(".md-amt-tip")).toHaveCount(4);
  for (const [index, tip] of copy.tips.entries()) {
    const card = page.locator(`#md-amt-tip-${tip.key}`);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-amt-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-amt-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-amt-tip-short")).toHaveText(tip.short);
    await expect(card.locator(".md-amt-tip-name")).toHaveText(tip.name);
    await expect(card.locator(".md-amt-tip-text")).toHaveText(tip.text);
    await expect(card).toHaveCSS(
      "border-top-color",
      await tokenColor(page, TONE_TOKENS[tip.tone]!),
    );
  }
  await expect(notes.locator(".md-amt-tools")).toHaveAttribute("aria-label", copy.toolsAria);
  await expect(notes.locator(".md-amt-tool")).toHaveCount(5);
  for (const [index, tool] of copy.tools.entries()) {
    const link = notes.locator(".md-amt-tool").nth(index);
    await expect(link).toHaveAttribute("href", tool.path);
    await expect(link.locator(".md-amt-tool-no")).toHaveText(tool.no);
    await expect(link.locator(".md-amt-tool-label")).toHaveText(tool.label);
    await expect(link.locator(".md-amt-tool-path")).toHaveText(tool.path);
    await expect(link.locator(".md-amt-tool-arrow")).toHaveAttribute("aria-hidden", "true");
  }
  await expect(notes.locator(".md-amt-tools-note")).toHaveText(copy.toolsNote);

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-amt-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "页尾",
    "STATIC",
    "SIG ·",
    "LOCAL ·",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "路由外壳",
    "不写 URL",
    "外壳追加",
    "全量上页",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-amt-page")).not.toContainText("{}");
  await expect(page.locator(".md-amt-page")).not.toContainText("undefined");
  await expect(page.locator(".md-amt-page h1")).toHaveCount(1);
  await expect(page.locator(".md-amt-page h2")).toHaveCount(4);
  await expect(page.locator(".md-amt-page h3")).toHaveCount(12);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风天线建模软件：方向图切换、架高滑杆与三个估算器的输入边界", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openModeling(page);
  const copy = COPY.zh;

  // 点「偶极子（架高可调）」整行：曲线切到仰角、右侧出现架高卡与三态小图。
  const pathBefore = await page.locator(".md-amt-shape").getAttribute("d");
  await page.locator("label[for='md-amt-p-dipole-el']").click();
  await expect(page.locator("#md-amt-p-dipole-el")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".md-amt-cur")).toHaveAttribute("data-pattern", "dipole-el");
  await expect(page.locator(".md-amt-cur")).toHaveAttribute("data-group", "el");
  await expect(page.locator(".md-amt-cur-name")).toHaveText(
    copy.patterns.find((p) => p.key === "dipole-el")!.name,
  );
  await expect(page.locator(".md-amt-plane")).toHaveText(copy.patterns[9]!.plane);
  await expect(page.locator(".md-amt-plot .md-amt-axis-lab")).toHaveText(["0°", "45°", "90°"]);
  await expect(page.locator(".md-amt-plot .md-amt-shape")).toHaveAttribute("data-group", "el");
  const height = page.locator(".md-amt-height");
  await expect(height).toBeVisible();
  await expect(height.locator(".md-amt-height-head span")).toHaveText([
    copy.heightHead,
    "0.50 λ",
  ]);
  await expect(height.locator(".md-amt-range-scale span")).toHaveText(["0.10 λ", "1.00 λ"]);
  await expect(height.locator(".md-amt-height-note")).toHaveText(copy.heightNote);
  await expect(height.locator(".md-amt-slider input[type='range']")).toHaveAttribute(
    "aria-label",
    copy.sliderAria,
  );
  await expect(height.locator(".md-amt-slider input[type='range']")).toHaveAttribute(
    "aria-valuetext",
    "0.50 λ",
  );
  await expect(height.locator(".md-amt-hstates")).toHaveAttribute(
    "aria-label",
    copy.heightStatesAria,
  );
  await expect(height.locator(".md-amt-hstate")).toHaveCount(3);
  for (const [index, [label, note]] of copy.heightStates.entries()) {
    const state = height.locator(".md-amt-hstate").nth(index);
    await expect(state.locator(".md-amt-hstate-svg")).toHaveAttribute("viewBox", "0 0 80 80");
    await expect(state.locator(".md-amt-hstate-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(state.locator("b")).toHaveText(label);
    await expect(state.locator("i")).toHaveText(note);
  }
  const pathHalf = await page.locator(".md-amt-shape").getAttribute("d");
  expect(pathHalf).not.toBe(pathBefore);
  // 拖动滑杆到 1.00 λ：读数与曲线同步变化。
  await height
    .locator(".md-amt-slider input[type='range']")
    .evaluate((el) => {
      const input = el as HTMLInputElement;
      input.value = "1";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  await expect(height.locator(".md-amt-height-head .md-mono")).toHaveText("1.00 λ");
  await expect(height.locator(".md-amt-slider input[type='range']")).toHaveAttribute(
    "aria-valuetext",
    "1.00 λ",
  );
  await expect.poll(() => page.locator(".md-amt-shape").getAttribute("d")).not.toBe(pathHalf);

  // 键盘方向键在 11 型轨道里移动选择（选中随焦点）。
  await page.locator("#md-amt-p-dipole-e").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#md-amt-p-dipole-h")).toBeFocused();
  await expect(page.locator("#md-amt-p-dipole-h")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".md-amt-cur-name")).toHaveText("偶极子 H 面");
  await expect(page.locator(".md-amt-plot .md-amt-axis-lab")).toHaveText([
    "0°",
    "90°",
    "180°",
    "270°",
  ]);
  await expect(page.locator(".md-amt-height")).toHaveCount(0);
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#md-amt-p-dipole-e")).toBeFocused();
  await expect(page.locator("#md-amt-p-dipole-e")).toHaveAttribute("aria-checked", "true");

  // D1 偶极：f ≤ 0 提示正频率；k 按 0.50–1.00 夹取。
  const dipole = page.locator("#md-amt-calc-dipole");
  const dipoleFreq = dipole.locator("input[id^='md-amt-dipole-f']");
  const dipoleK = dipole.locator("input[id^='md-amt-dipole-k']");
  await dipoleFreq.fill("0");
  await expect(dipole.locator(".md-amt-calc-warn")).toHaveText("请输入正频率");
  await expect(dipole.locator(".md-amt-reads")).toHaveCount(0);
  await dipoleFreq.fill("28.4");
  await expect(dipole.locator(".md-amt-reads dd")).toHaveText([
    "5.02m",
    "2.51m",
    "2.51m",
    "5.28m",
  ]);
  await dipoleK.fill("0.2");
  await expect(dipole.locator(".md-amt-reads dd")).toHaveText([
    "2.64m",
    "1.32m",
    "1.32m",
    "5.28m",
  ]);
  await dipoleFreq.fill("14.2");
  await dipoleK.fill("0.95");
  await expect(dipole.locator(".md-amt-reads dd").first()).toHaveText("10.04m");

  // D2 Yagi：引向器 0–5；0 时只剩反射器 + 激励；f ≤ 0 提示正频率。
  const yagi = page.locator("#md-amt-calc-yagi");
  const yagiFreq = yagi.locator("input[id^='md-amt-yagi-f']");
  const yagiDirs = yagi.locator("input[id^='md-amt-yagi-d']");
  await yagiDirs.fill("0");
  await expect(yagi.locator(".md-amt-reads div")).toHaveCount(4);
  await expect(yagi.locator(".md-amt-reads dt")).toHaveText([
    "反射器",
    "激励振子",
    "反射器–激励",
    "引向器间距",
  ]);
  await yagiDirs.fill("9");
  await yagiDirs.blur();
  await expect(yagiDirs).toHaveValue("5");
  await expect(yagi.locator(".md-amt-reads div")).toHaveCount(9);
  await yagiFreq.fill("0");
  await expect(yagi.locator(".md-amt-calc-warn")).toHaveText("请输入正频率");
  await yagiFreq.fill("14.2");
  await yagiDirs.fill("2");
  await expect(yagi.locator(".md-amt-reads div")).toHaveCount(6);

  // D3 垂直：f ≤ 0 或 k 越界提示有效频率与缩短系数。
  const vertical = page.locator("#md-amt-calc-vertical");
  const verticalK = vertical.locator("input[id^='md-amt-vertical-k']");
  await verticalK.fill("0.2");
  await expect(vertical.locator(".md-amt-calc-warn")).toHaveText("请输入有效频率与缩短系数");
  await verticalK.fill("0.95");
  await expect(vertical.locator(".md-amt-reads dd")).toHaveText(["5.02m", "5.55m"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线建模软件：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openModeling(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-amt-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-amt-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-amt-intro")).toHaveText(copy.intro);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
      `04${copy.readpathItems[3]}`,
    ]);
    await expect(page.locator(".md-amt-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-amt-pipe-row .md-amt-pipe-name")).toHaveText(
      copy.pipeRows.map((row) => row.name),
    );
    await expect(page.locator(".md-amt-pipe-row .md-amt-pipe-words")).toHaveText(
      copy.pipeRows.map((row) => row.words),
    );
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-amt-scope .md-panel-head-title")).toHaveText(copy.scopeTitle);
    await expect(page.locator("#md-amt-scope .md-panel-head-meta")).toHaveText(copy.scopeMeta);
    await expect(page.locator(".md-amt-tab")).toHaveText([...copy.tabs]);
    await expect(page.locator(".md-amt-cur-name")).toHaveText(copy.patterns[0]!.name);
    await expect(page.locator(".md-amt-facts dt")).toHaveText([...copy.factLabels]);
    await expect(page.locator(".md-amt-facts dd")).toHaveText([
      copy.patterns[0]!.shape,
      copy.patterns[0]!.peak,
      copy.patterns[0]!.use,
    ]);
    await expect(page.locator(".md-amt-cur-note")).toHaveText(copy.patterns[0]!.note);
    await expect(page.locator(".md-amt-switch span").nth(1)).toHaveText(copy.switchText);
    await expect(page.locator(".md-amt-plot-legend span")).toHaveText([...copy.legend]);
    await revealAll(page);
    await expect(page.locator("#md-amt-est .md-panel-head-title")).toHaveText(copy.estTitle);
    await expect(page.locator("#md-amt-est .md-panel-head-meta")).toHaveText(copy.estMeta);
    await expect(page.locator("#md-amt-est .md-amt-panel-intro")).toHaveText(copy.estIntro);
    await expect(page.locator(".md-amt-calc-title")).toHaveText(copy.calcs.map((c) => c.title));
    await expect(page.locator(".md-amt-calc-tag")).toHaveText(copy.calcs.map((c) => c.tag));
    await expect(page.locator(".md-amt-calc-note")).toHaveText(copy.calcs.map((c) => c.note));
    await expect(page.locator(".md-amt-formula")).toHaveText(copy.calcs.map((c) => c.formula));
    await expect(page.locator("#md-amt-est .md-amt-guard > span")).toHaveText([
      copy.guardHead,
      ...copy.guardItems,
    ]);
    await expect(page.locator("#md-amt-sw .md-panel-head-title")).toHaveText(copy.swTitle);
    await expect(page.locator("#md-amt-sw .md-panel-head-meta")).toHaveText(copy.swMeta);
    await expect(page.locator("#md-amt-sw .md-amt-panel-intro")).toHaveText(copy.swIntro);
    await expect(page.locator(".md-amt-sw-name")).toHaveText(copy.swRows.map((r) => r.name));
    await expect(page.locator(".md-amt-sw-type")).toHaveText(copy.swRows.map((r) => r.kind));
    await expect(page.locator(".md-amt-sw-note")).toHaveText(copy.swRows.map((r) => r.note));
    await expect(page.locator(".md-amt-flow-name")).toHaveText(copy.flowRows.map((r) => r.name));
    await expect(page.locator(".md-amt-flow-words")).toHaveText(copy.flowRows.map((r) => r.words));
    await expect(page.locator(".md-amt-flow-main p")).toHaveText(copy.flowRows.map((r) => r.text));
    await expect(page.locator("#md-amt-notes .md-panel-head-title")).toHaveText(copy.notesTitle);
    await expect(page.locator("#md-amt-notes .md-panel-head-meta")).toHaveText(copy.notesMeta);
    await expect(page.locator(".md-amt-tip-short")).toHaveText(copy.tips.map((t) => t.short));
    await expect(page.locator(".md-amt-tip-name")).toHaveText(copy.tips.map((t) => t.name));
    await expect(page.locator(".md-amt-tip-text")).toHaveText(copy.tips.map((t) => t.text));
    await expect(page.locator(".md-amt-tool-label")).toHaveText(copy.tools.map((t) => t.label));

    if (locale !== "zh") {
      const text = await page.locator(".md-amt-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(
          document.querySelectorAll(
            ".md-amt-intro, .md-amt-scope-text, .md-amt-pipe-name, .md-amt-pipe-words, .md-amt-pipe-note, .md-readout-band-value span, .md-readout-band-label, .md-readout-band i, .md-amt-scope-label, .md-readout-band-label, .md-amt-rail-head span, .md-amt-tab-name, .md-amt-stage-head span, .md-amt-plot-legend span, .md-amt-cur-name, .md-amt-cur-en, .md-amt-plane, .md-amt-facts dt, .md-amt-facts dd, .md-amt-cur-note, .md-amt-switch, .md-amt-howto, .md-amt-howto b, .md-amt-scope-note-head, .md-amt-scope-note p, .md-amt-panel-intro, .md-amt-calc-no, .md-amt-calc-title, .md-amt-calc-tag, .md-field-label, .md-field-hint, .md-amt-reads dt, .md-amt-reads dd, .md-amt-calc-note, .md-amt-formula, .md-amt-guard-head, .md-amt-guard span, .md-amt-sw-head span, .md-amt-sw-no, .md-amt-sw-name, .md-amt-sw-type, .md-amt-sw-note, .md-amt-flow-no, .md-amt-flow-name, .md-amt-flow-words, .md-amt-flow-main p, .md-amt-flow-note, .md-amt-tip-no, .md-amt-tip-short, .md-amt-tip-name, .md-amt-tip-text, .md-amt-tool-no, .md-amt-tool-label, .md-amt-tool-path, .md-amt-tools-note, .md-panel-foot",
          ),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-amt-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = cs(".md-readpath");
        const scope = q(".md-amt-scope").getBoundingClientRect();
        const pipe = q(".md-amt-pipe").getBoundingClientRect();
        const bench = q(".md-amt-bench");
        const rail = q(".md-amt-rail").getBoundingClientRect();
        const stage = q(".md-amt-stage").getBoundingClientRect();
        const read = q(".md-amt-read").getBoundingClientRect();
        const swRow = q(".md-amt-sw-row");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-readout-band"),
          benchCols: cols(".md-amt-bench"),
          benchW: Math.round(q(".md-amt-bench").getBoundingClientRect().width),
          legendGeometry: (() => {
            const legendEl = q(".md-amt-plot-legend");
            const style = getComputedStyle(legendEl);
            const box = legendEl.getBoundingClientRect();
            const items = Array.from(legendEl.querySelectorAll(":scope > span"), (el) =>
              el.getBoundingClientRect(),
            );
            const firstBox = items[0]!;
            const lastBox = items[items.length - 1]!;
            return {
              justify: style.justifyContent,
              firstDelta: Math.round(firstBox.left - (box.left + parseFloat(style.paddingLeft))),
              lastDelta: Math.round(box.right - parseFloat(style.paddingRight) - lastBox.right),
              oneLine: items.every((b) => Math.abs(b.top - firstBox.top) < 1),
            };
          })(),
          railGroupDisplay: cs(".md-amt-rail-group").display,
          railGroupCols:
            cs(".md-amt-rail-group").display === "grid" ? cols(".md-amt-rail-group") : 0,
          estCols: cols(".md-amt-est-grid"),
          swCols: cols(".md-amt-sw-grid"),
          notesCols: cols(".md-amt-notes-grid"),
          tipsCols: cols(".md-amt-tips"),
          swHeadDisplay: cs(".md-amt-sw-head").display,
          swRowCols: cs(".md-amt-sw-row").gridTemplateColumns.split(" ").length,
          stageHeadDir: cs(".md-amt-stage-head").flexDirection,
          readpathDisplay: readpath.display,
          readpathCols: readpath.display === "grid" ? cols(".md-readpath") : 0,
          readpathLabel: cs(".md-readpath-label").display,
          titleSize: cs(".md-article-title").fontSize,
          scopeLabelSize: cs(".md-amt-scope-label").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefores: Array.from(
            document.querySelectorAll(".md-amt-page .md-panel-head-title"),
            (el) => getComputedStyle(el, "::before").content,
          ),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          headSideLeft: Math.round(headSide.left),
          scopeRight: Math.round(scope.right),
          scopeBottom: Math.round(scope.bottom),
          pipeW: pipe.width,
          railLeft: Math.round(rail.left),
          railRight: Math.round(rail.right),
          railBottom: Math.round(rail.bottom),
          stageTop: Math.round(stage.top),
          stageBottom: Math.round(stage.bottom),
          stageLeft: Math.round(stage.left),
          stageRight: Math.round(stage.right),
          stageW: Math.round(stage.width),
          readTop: Math.round(read.top),
          readLeft: Math.round(read.left),
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      // 图例占满图卡内宽：space-between 分布，同一行时首尾两项贴到内边距两端，不留右侧空白。
      expect(layout.legendGeometry.justify, `${tag} 图例分布方式`).toBe("space-between");
      expect(Math.abs(layout.legendGeometry.firstDelta), `${tag} 图例首项贴左`).toBeLessThanOrEqual(
        1,
      );
      if (layout.legendGeometry.oneLine) {
        expect(Math.abs(layout.legendGeometry.lastDelta), `${tag} 图例末项贴右`).toBeLessThanOrEqual(
          1,
        );
      }
      expect(layout.benchCols, `${tag} 方向图台列数`).toBe(
        width >= 1024 ? 3 : width >= 900 ? 2 : 1,
      );
      if (width >= 900) {
        expect(layout.railGroupDisplay, `${tag} 轨道竖排`).toBe("flex");
      } else {
        expect(layout.railGroupDisplay, `${tag} 轨道 2 列 chips`).toBe("grid");
        expect(layout.railGroupCols, `${tag} 轨道 2 列`).toBe(2);
      }
      // 方向图台三栏排法：桌面 轨道 | 图 | 读数；900–1023 轨道 + 图、读数整行；<900 单列。
      if (width >= 1024) {
        expect(layout.readLeft, `${tag} 桌面读数在图的右侧`).toBeGreaterThanOrEqual(
          layout.stageRight - 1,
        );
        expect(layout.stageLeft, `${tag} 桌面轨道在图左侧`).toBeGreaterThanOrEqual(
          layout.railRight - 1,
        );
      } else if (width >= 900) {
        expect(layout.readTop, `${tag} 平板读数落在整行`).toBeGreaterThanOrEqual(
          layout.stageBottom - 1,
        );
        expect(layout.stageLeft, `${tag} 平板轨道在图左侧`).toBeGreaterThanOrEqual(
          layout.railRight - 1,
        );
      } else {
        expect(layout.stageTop, `${tag} 窄屏图在轨道下方`).toBeGreaterThanOrEqual(
          layout.railBottom - 1,
        );
        expect(layout.readTop, `${tag} 窄屏读数在图下方`).toBeGreaterThanOrEqual(
          layout.stageBottom - 1,
        );
        expect(layout.stageW, `${tag} 窄屏图卡铺满容器宽`).toBe(layout.benchW);
      }
      expect(layout.estCols, `${tag} 估算卡列数`).toBe(
        width >= 1024 ? 3 : width >= 900 ? 2 : 1,
      );
      expect(layout.swCols, `${tag} 软件与流程列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.notesCols, `${tag} 要点与工具列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.tipsCols, `${tag} 要点卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.swHeadDisplay, `${tag} 软件表头`).toBe(width >= 720 ? "grid" : "none");
      expect(layout.swRowCols, `${tag} 软件行格数`).toBe(width >= 720 ? 4 : 3);
      expect(layout.stageHeadDir, `${tag} 图头方向`).toBe(width < 720 ? "column" : "row");
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引两列`).toBe(2);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.scopeLabelSize, `${tag} SCOPE 标签字号`).toBe("10px");
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      for (const before of layout.panelTitleBefores) {
        expect(before, `${tag} 面板标题不应自动编号`).toBe("none");
      }
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(360);
        expect(layout.pipeW, `${tag} 建模链路宽`).toBeCloseTo(360, 0);
        expect(layout.headSideLeft, `${tag} 桌面右栏在范围说明右侧`).toBeGreaterThan(
          layout.scopeRight,
        );
      } else {
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.pipeW, `${tag} 建模链路整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideTop, `${tag} 建模链路排在范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线建模软件：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 1000 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/countdown");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const { batches, placeholders } = await page.evaluate(() => {
    const root = document.getElementById("route-content")!;
    const markers = [
      ".md-amt-page .md-page-head",
      "#md-amt-scope .md-amt-plot",
      "#md-amt-est .md-amt-calc",
      "#md-amt-sw .md-amt-sw-row",
      "#md-amt-notes .md-amt-tip",
    ];
    return new Promise<{ batches: number[]; placeholders: number[] }>((resolve) => {
      const seen = markers.map(() => 0);
      let placeholders: number[] = [];
      let batch = 0;
      const observer = new MutationObserver(() => {
        batch++;
        markers.forEach((selector, i) => {
          if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
        });
        if (seen[0] === batch) {
          placeholders = Array.from(
            root.querySelectorAll<HTMLElement>(".md-amt-page > [aria-hidden='true']"),
            (el) => el.offsetHeight,
          );
        }
        if (seen.every(Boolean)) finish();
      });
      function finish() {
        observer.disconnect();
        clearTimeout(timer);
        resolve({ batches: seen, placeholders });
      }
      const timer = setTimeout(finish, 15_000);
      observer.observe(root, { childList: true, subtree: true });
      const link = document.createElement("a");
      link.href = "/antenna-modeling";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、方向图台、估算、软件与要点都应挂载").not.toContain(0);
  expect(batches[1], "方向图台应与页头同步出现").toBe(batches[0]);
  for (const index of [2, 3, 4]) {
    expect(batches[index], `0${index} 不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  expect(placeholders).toEqual([672, 368, 304]);
  // 占位取三语全宽度最低实高下限：42rem = 672 ≤ 679、23rem = 368 ≤ 379、19rem = 304 ≤ 313。
  await expect(page.locator("#md-amt-notes .md-amt-tip").first()).toBeVisible({
    timeout: 10_000,
  });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  const ids = ["md-amt-est", "md-amt-sw", "md-amt-notes"];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    for (const [index, id] of ids.entries()) {
      const height = await page.evaluate(
        (target) => document.getElementById(target)!.offsetHeight,
        id,
      );
      expect(height, `@ ${width} ${id} 挂载后不应收缩`).toBeGreaterThanOrEqual(
        placeholders[index]!,
      );
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线建模软件：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openModeling(page, { theme, locale });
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

test("像素风天线建模：保留旧版页头、方向图卡、三个尺寸卡与软件表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-modeling");
  await expect(page.locator(".md-amt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("天线建模软件");
  expect(mainText).toContain("方向图可视化");
  expect(mainText).toContain("偶极天线尺寸估算");
  expect(mainText).toContain("常用软件");
  expect(mainText).toContain("基于矩量法（NEC 内核），界面友好，经典首选；作者 2022 年退休后已免费发布。");
});
