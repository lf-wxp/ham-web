/* S9 CONSOLE · s9/src/pages/tools_data.js · 「小工具 / 计算台」页面板数据快照
   来源：crates/app/src/pages/tools/{tools_page,tool_groups,tool_registry}.rs
        + data/i18n/zh/tools.json + 现行 /tools 的默认字段与读数（2026-12-14 抓取，仅设计板用）。
   66 个工位的标题 / 说明 / 分组 / 档位 / 默认参数 / 默认读数都是产品现值的只读快照；
   设计板只重排呈现，不新增业务数据。改产品计算器后这份快照需同步重抓（见 s9-tools-page-redesign.md §7）。 */

S9.TOOL_GROUPS_DECK = [
 {
  "id": "frequency",
  "name": "频率 / 波长",
  "reps": [
   "freq-wavelength",
   "antenna-length",
   "freq-units",
   "cw-bandwidth"
  ],
  "tools": [
   "freq-wavelength",
   "cw-bandwidth",
   "lc-resonance",
   "reactance",
   "antenna-length",
   "freq-units",
   "filter-design",
   "doppler",
   "parabolic-dish",
   "waveguide",
   "gain-conversion",
   "coil-yagi",
   "utc-clock",
   "magnetic-loop",
   "loading-coil",
   "trap",
   "oscillator",
   "tone-squelch"
  ]
 },
 {
  "id": "circuit",
  "name": "电路 / 测量",
  "reps": [
   "ohms-law",
   "swr",
   "dbm-power",
   "ip3-cascade"
  ],
  "tools": [
   "dbm-power",
   "decibel-gain",
   "dbc",
   "ohms-law",
   "swr",
   "cascade-gain",
   "resistor",
   "battery",
   "off-grid",
   "dbm-dbuv",
   "intermod",
   "duty-power",
   "ip3-cascade",
   "eirp",
   "attenuator",
   "rf-exposure"
  ]
 },
 {
  "id": "antenna",
  "name": "天线 / 馈线",
  "reps": [
   "feedline-loss",
   "toroid-winding",
   "transformer",
   "receiver-sensitivity"
  ],
  "tools": [
   "antenna-matcher",
   "smith",
   "feedline-loss",
   "receiver-sensitivity",
   "noise-cascade",
   "transformer",
   "tx-line",
   "stub-match",
   "atu-synth",
   "toroid-winding",
   "common-mode-choke",
   "wire-gauge"
  ]
 },
 {
  "id": "propagation",
  "name": "传播与链路",
  "reps": [
   "link-budget",
   "path-profile",
   "ground-wave",
   "rain-fade"
  ],
  "tools": [
   "distance-bearing",
   "propagation-muf",
   "fspl",
   "fresnel-zone",
   "path-profile",
   "rain-fade",
   "link-budget",
   "station-link",
   "external-noise",
   "ground-wave",
   "lora"
  ]
 },
 {
  "id": "reference",
  "name": "参考与表",
  "reps": [
   "capacitor-code",
   "smd-resistor",
   "callsign-lookup",
   "contest-scorer"
  ],
  "tools": [
   "callsign-lookup",
   "radiogram",
   "resistor-code",
   "smd-resistor",
   "capacitor-code",
   "contest-scorer",
   "aprs-codec",
   "soft-tnc",
   "mode-encoder"
  ]
 }
];

S9.TOOL_DECK = {
 "freq-wavelength": {
  "id": "freq-wavelength",
  "title": "频率 ↔ 波长",
  "desc": "λ = 300 / f（MHz），真空/空气中近似。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 1,
  "fields": [
   [
    "频率（MHz）",
    "145"
   ],
   [
    "波长（m）",
    "2.069"
   ]
  ],
  "results": [
   "145.00 MHz ≈ 2.07 m"
  ],
  "table": null,
  "links": [],
  "live": true
 },
 "cw-bandwidth": {
  "id": "cw-bandwidth",
  "title": "CW 必要带宽",
  "desc": "Bn = B × K，B = WPM / 1.2，K 取 5（衰落）或 3（非衰落）。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 2,
  "fields": [
   [
    "拍发速度（WPM）",
    "25"
   ]
  ],
  "results": [
   "波特率 B = 20.83 Bd，必要带宽 Bn = 104.17 Hz"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "lc-resonance": {
  "id": "lc-resonance",
  "title": "LC 谐振频率",
  "desc": "f = 1 / (2π√(LC))，用 μH、pF、MHz 单位。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 3,
  "fields": [
   [
    "电感 L（μH）",
    "10"
   ],
   [
    "电容 C（pF）",
    "100"
   ]
  ],
  "results": [
   "谐振频率 f = 5.03 MHz"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "reactance": {
  "id": "reactance",
  "title": "容抗 / 感抗",
  "desc": "Xc = 1/(2πfC)，XL = 2πfL，用 MHz、pF、μH 单位。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 4,
  "fields": [
   [
    "频率 f（MHz）",
    "7"
   ],
   [
    "电容 C（pF）",
    "100"
   ],
   [
    "电感 L（μH）",
    "10"
   ]
  ],
  "results": [
   "容抗 Xc = 227.36 Ω，感抗 XL = 439.82 Ω"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "antenna-length": {
  "id": "antenna-length",
  "title": "天线长度",
  "desc": "半波偶极 L = 143/f，1/4 波长 = 71.5/f，5/8 波长 = 187.5/f（米，f 为 MHz）。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 5,
  "fields": [
   [
    "频率（MHz）",
    "14.2"
   ]
  ],
  "results": [
   "半波偶极 ≈ 10.07 m 1/4 波长 ≈ 5.04 m 5/8 波长 ≈ 13.20 m"
  ],
  "table": null,
  "links": [],
  "live": true
 },
 "freq-units": {
  "id": "freq-units",
  "title": "频率单位换算",
  "desc": "1 MHz = 1000 kHz = 1000000 Hz。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 6,
  "fields": [
   [
    "频率（MHz）",
    "145"
   ]
  ],
  "results": [
   "145000000.0 Hz 145000.0 kHz 145.00 MHz 0.1450 GHz"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "filter-design": {
  "id": "filter-design",
  "title": "滤波器设计",
  "desc": "Butterworth 低通 / 高通 / 带通 / 带阻的 L/C 元件值。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 7,
  "fields": [
   [
    "阶数（1–5）",
    "3"
   ],
   [
    "截止频率（MHz）",
    "7.1"
   ],
   [
    "特性阻抗（Ω）",
    "50"
   ]
  ],
  "results": [],
  "table": {
   "heads": [
    "级",
    "位置",
    "臂内接法",
    "电感（μH）",
    "电容（pF）"
   ],
   "rows": [
    [
     "1",
     "串联",
     "—",
     "1.12 μH",
     "—"
    ],
    [
     "2",
     "并联",
     "—",
     "—",
     "896.65 pF"
    ],
    [
     "3",
     "串联",
     "—",
     "1.12 μH",
     "—"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "doppler": {
  "id": "doppler",
  "title": "卫星多普勒",
  "desc": "按频率与相对径向速度估算卫星通信中的多普勒频移。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 8,
  "fields": [
   [
    "下行频率（MHz）",
    "437.8"
   ],
   [
    "相对径向速度（km/s，LEO 约 7.5）",
    "7.5"
   ]
  ],
  "results": [
   "最大多普勒频移 ≈ 10.95 kHz（437.80 MHz 处）。卫星接近时频率升高、远离时降低。"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "parabolic-dish": {
  "id": "parabolic-dish",
  "title": "抛物面天线",
  "desc": "由口径、频率与孔径效率算增益与 3 dB 波束宽度，由 f/D 算焦距、凹陷深度与馈源位置；也可以量一下碗的深度，反推未知抛物面的焦点。用于 2.4 / 5.7 / 10 GHz、EME 与卫星。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 9,
  "fields": [
   [
    "频率（MHz）",
    "10368"
   ],
   [
    "口径（m）",
    "0.9"
   ],
   [
    "孔径效率（%）",
    "55"
   ],
   [
    "焦径比 f/D",
    "0.4"
   ],
   [
    "实测凹陷深度（m）",
    "0.15"
   ]
  ],
  "results": [
   "波长 0.0289 m ｜ 口径 31.13 个波长",
   "增益 37.21 dBi（5258.9 倍） ｜ 有效面积 0.3499 m²",
   "3 dB 波束宽度约 2.25°（按 70·λ/D 近似）",
   "焦距 0.3600 m ｜ 凹陷深度 0.1406 m",
   "焦点在口径平面前方 0.2194 m 处（碗外，沿天线指向方向），馈源相位中心放在这里",
   "从焦点看反射面的全张角 128.02°：馈源方向图需要覆盖这个角度",
   "焦距 0.3375 m ｜ f/D = 0.3750"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "waveguide": {
  "id": "waveguide",
  "title": "矩形波导",
  "desc": "由尺寸与填充介质算 TE / TM 截止频率、单模范围、导波波长、波阻抗、导体损耗，以及低于截止时的衰减（截止衰减器）。EIA WR 标准尺寸取自公开的波导表。只含矩形波导，不含介质损耗与表面粗糙度。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 10,
  "fields": [
   [
    "尺寸",
    "WR-90"
   ],
   [
    "填充介质相对介电常数 εr（空气 = 1）",
    "1"
   ],
   [
    "内宽 a（mm，长边）",
    "22.86"
   ],
   [
    "内高 b（mm，短边）",
    "10.16"
   ],
   [
    "工作频率（GHz）",
    "10.368"
   ],
   [
    "壁面电导率（MS/m）",
    "58"
   ]
  ],
  "results": [
   "TE10 截止频率 6.56 GHz",
   "单模范围 6.56 – 13.11 GHz（到下一个模式截止为止）",
   "公布的推荐工作频段 8.20 – 12.40 GHz",
   "最低的几个模式：TE10 6.56 GHz · TE20 13.11 GHz · TE01 14.75 GHz · TE11 16.15 GHz · TM11 16.15 GHz",
   "介质中波长 28.92 mm，导波波长 37.33 mm",
   "相速 / 光速 1.291，群速 / 光速 0.775，TE10 波阻抗 486.35 Ω",
   "导体损耗（理论下限）0.1055 dB/m"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "gain-conversion": {
  "id": "gain-conversion",
  "title": "天线增益换算",
  "desc": "dBi ↔ dBd 快速换算（相差 2.15 dB）。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 11,
  "fields": [
   [
    "增益 dBi",
    "2.15"
   ],
   [
    "增益 dBd",
    "0"
   ]
  ],
  "results": [
   "半波偶极天线相对各向同性天线的增益为 2.15 dBi，故 dBi = dBd + 2.15。"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "coil-yagi": {
  "id": "coil-yagi",
  "title": "线圈 / Yagi 计算",
  "desc": "空心线圈电感与 3 单元 Yagi 振子长度估算。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 12,
  "fields": [
   [
    "直径 D（cm）",
    "2"
   ],
   [
    "长度 l（cm）",
    "2"
   ],
   [
    "匝数 N",
    "10"
   ],
   [
    "频率（MHz）",
    "14.2"
   ]
  ],
  "results": [
   "电感 ≈ 1.38 μH",
   "反射器 ≈ 10.56 m 激励振子 ≈ 10.07 m 引向器 ≈ 9.58 m"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "utc-clock": {
  "id": "utc-clock",
  "title": "UTC 时间",
  "desc": "实时 UTC / Zulu 时钟与常用时区对照。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 13,
  "fields": [],
  "results": [],
  "table": {
   "heads": [
    "时区",
    "偏移",
    "当前时间"
   ],
   "rows": [
    [
     "北京中国标准时间 CST",
     "UTC+8",
     "09:51:17"
    ],
    [
     "东京日本标准时间 JST",
     "UTC+9",
     "10:51:17"
    ],
    [
     "伦敦格林尼治标准时间 GMT",
     "UTC+0",
     "01:51:17"
    ],
    [
     "纽约美国东部时间 EST（夏令时 -4）",
     "UTC-5",
     "20:51:17"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "magnetic-loop": {
  "id": "magnetic-loop",
  "title": "磁环小环天线",
  "desc": "圆环天线的电感、辐射 / 损耗电阻、效率、Q、带宽、调谐电容与电容端电压（铜导体，闭式估算）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 14,
  "fields": [
   [
    "环直径 D（m）",
    "1"
   ],
   [
    "导体直径（mm）",
    "10"
   ],
   [
    "频率（MHz）",
    "14.2"
   ],
   [
    "匝数",
    "1"
   ],
   [
    "发射功率（W）",
    "100"
   ]
  ],
  "results": [
   "电感 2.94 µH · 调谐电容 42.68 pF",
   "辐射电阻 0.10 Ω · 损耗电阻 0.10 Ω · 效率 50%",
   "Q 1355 · 带宽 10.5 kHz",
   "电容两端电压 6.0 kV"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "loading-coil": {
  "id": "loading-coil",
  "title": "电短天线加载线圈",
  "desc": "短单极子（车载鞭天线）谐振所需的加载线圈估算",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 15,
  "fields": [
   [
    "天线高度 h（m）",
    "2.4"
   ],
   [
    "鞭天线导体直径（mm）",
    "2"
   ],
   [
    "频率（MHz）",
    "7"
   ]
  ],
  "results": [
   "辐射电阻 1.24 Ω · 天线电容 17.86 pF",
   "容抗 1.27 kΩ · 加载电感 28.95 µH"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "trap": {
  "id": "trap",
  "title": "陷波器（trap）",
  "desc": "两波段 trap 偶极子的并联 LC 陷波器设计",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 16,
  "fields": [
   [
    "高波段频率（MHz）",
    "14.175"
   ],
   [
    "低波段频率（MHz）",
    "7.05"
   ],
   [
    "trap 电容（pF）",
    "67"
   ]
  ],
  "results": [
   "电感 1.88 µH · 内段 5.04 m · 外段 4.46 m",
   "低波段加载电抗 110.74 Ω"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "oscillator": {
  "id": "oscillator",
  "title": "晶体振荡",
  "desc": "晶体频率牵引（负载电容 → ppm）与串联谐振。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "frequency",
  "index": 17,
  "fields": [
   [
    "动态电容 C1（fF）",
    "20"
   ],
   [
    "静电容 C0（pF）",
    "5"
   ],
   [
    "负载电容 CL（pF）",
    "20"
   ],
   [
    "电感（μH）",
    "1"
   ],
   [
    "电容（pF）",
    "1000"
   ]
  ],
  "results": [
   "频率牵引 Δf/f ≈ 400.00 ppm",
   "串联谐振频率 f ≈ 5.03 MHz"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "tone-squelch": {
  "id": "tone-squelch",
  "title": "亚音与中继频差",
  "desc": "中继频差计算与 CTCSS / DCS 亚音码表。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "frequency",
  "index": 18,
  "fields": [
   [
    "接收频率（MHz）",
    "145"
   ]
  ],
  "results": [
   "频差 0.6000 MHz（多用 -600 kHz（三区），依地区约定）",
   "接收 145.00 MHz → 发射 144.40 MHz"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "dbm-power": {
  "id": "dbm-power",
  "title": "dBm ↔ 功率",
  "desc": "0 dBm = 1 mW，30 dBm = 1 W。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 19,
  "fields": [
   [
    "功率电平（dBm）",
    "30"
   ],
   [
    "功率（mW）",
    "1000"
   ],
   [
    "功率（W）",
    "1"
   ]
  ],
  "results": [],
  "table": {
   "heads": [
    "dBm",
    "功率（mW / W）"
   ],
   "rows": [
    [
     "-30",
     "1.00 μW"
    ],
    [
     "-20",
     "10.0 μW"
    ],
    [
     "-10",
     "100 μW"
    ],
    [
     "0",
     "1.00 mW"
    ]
   ]
  },
  "links": [],
  "live": true
 },
 "decibel-gain": {
  "id": "decibel-gain",
  "title": "分贝增益",
  "desc": "功率比 dB = 10·lg(P₁/P₀)，电压比 dB = 20·lg(V₁/V₀)。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 20,
  "fields": [
   [
    "增益（dB）",
    "3"
   ],
   [
    "功率倍数（倍）",
    "1.9953"
   ]
  ],
  "results": [
   "3.00 dB → 功率 ×2.00，电压 ×1.41"
  ],
  "table": {
   "heads": [
    "dB",
    "功率倍数（倍）",
    "电压倍数（倍）"
   ],
   "rows": [
    [
     "-30",
     "0.001",
     "0.03"
    ],
    [
     "-20",
     "0.01",
     "0.10"
    ],
    [
     "-10",
     "0.10",
     "0.32"
    ],
    [
     "-6",
     "0.25",
     "0.50"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "dbc": {
  "id": "dbc",
  "title": "载波相对电平（dBc）",
  "desc": "以载波为 0 dB 的电平：dBc = 10·lg(P/Pc)，谐波、杂散、互调与相位噪声都用它表示",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 21,
  "fields": [
   [
    "载波功率（dBm）",
    "50"
   ],
   [
    "相对电平（dBc）",
    "-60"
   ],
   [
    "杂散或边带功率（dBm）",
    "-10"
   ]
  ],
  "results": [
   "载波 50.00 dBm，杂散 -10.00 dBm → 相对电平 -60.00 dBc"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "ohms-law": {
  "id": "ohms-law",
  "title": "欧姆定律 / 电功率",
  "desc": "U = I·R，P = U·I = I²R = U²/R。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 22,
  "fields": [
   [
    "电压 U（V）",
    ""
   ],
   [
    "电流 I（A）",
    ""
   ],
   [
    "电阻 R（Ω）",
    ""
   ]
  ],
  "results": [
   "填写任意两项（U、I、R）后自动计算。"
  ],
  "table": null,
  "links": [],
  "live": true
 },
 "swr": {
  "id": "swr",
  "title": "驻波比 / 反射系数",
  "desc": "SWR = (1+|Γ|)/(1-|Γ|)，回波损耗 = -20·lg(|Γ|)。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 23,
  "fields": [
   [
    "驻波比 SWR",
    "1.5"
   ],
   [
    "S11（dB，负值）",
    "13.9794"
   ]
  ],
  "results": [
   "SWR 1.50 → 反射系数 |Γ| = 0.2000，S11 = 13.98 dB（回波损耗取正值为 -13.98 dB）"
  ],
  "table": null,
  "links": [],
  "live": true
 },
 "cascade-gain": {
  "id": "cascade-gain",
  "title": "级联增益",
  "desc": "各级增益 dB 直接相加。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 24,
  "fields": [
   [
    "各级增益（dB，用逗号或空格分隔）",
    "3, 6"
   ]
  ],
  "results": [
   "2 级，级联增益 = 9.00 dB，总功率倍数 ×7.94"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "resistor": {
  "id": "resistor",
  "title": "电阻串并联",
  "desc": "串联 R = ΣR，并联 1/R = Σ(1/R)。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 25,
  "fields": [
   [
    "电阻值（Ω，用逗号或空格分隔）",
    "100, 100"
   ]
  ],
  "results": [
   "串联 = 200.00 Ω，并联 = 50.00 Ω"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "battery": {
  "id": "battery",
  "title": "电池续航估算",
  "desc": "续航（小时）= 容量（mAh）÷ 电流（mA）。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 26,
  "fields": [
   [
    "电池容量（mAh）",
    "2000"
   ],
   [
    "设备电流（mA）",
    "500"
   ]
  ],
  "results": [
   "续航 ≈ 4.00 小时"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "off-grid": {
  "id": "off-grid",
  "title": "离网供电规划",
  "desc": "太阳能板 + 电池 + 负载的逐日能量平衡（按最坏月日照）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 27,
  "fields": [
   [
    "太阳能板功率（W）",
    "100"
   ],
   [
    "峰值日照时数（h/天）",
    "4"
   ],
   [
    "每日负载（Wh）",
    "300"
   ],
   [
    "电池容量（Ah）",
    "100"
   ],
   [
    "电池电压（V）",
    "12.8"
   ],
   [
    "放电深度 DOD（%）",
    "50"
   ],
   [
    "充电效率（%）",
    "90"
   ],
   [
    "控制器 / MPPT 效率（%）",
    "95"
   ]
  ],
  "results": [
   "每日发电 342 Wh · 电池可用 640 Wh",
   "每日盈余 42 Wh，可长期自持"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "dbm-dbuv": {
  "id": "dbm-dbuv",
  "title": "dBm ↔ dBμV / μV",
  "desc": "50Ω 阻抗下：dBμV = dBm + 107，dBμV = 20·lg(μV)。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 28,
  "fields": [
   [
    "功率电平（dBm）",
    "0"
   ],
   [
    "电压电平（dBμV）",
    "107"
   ],
   [
    "电压（μV）",
    "223872"
   ]
  ],
  "results": [
   "0 dBm = 107 dBμV = 223872 μV"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "intermod": {
  "id": "intermod",
  "title": "互调、谐波与镜频",
  "desc": "给定若干发射频率，列出它们的谐波与 2、3 阶互调产物会落在哪些频率，并标出落入业余波段的；再由接收频率与中频算出镜频。排查 RFI 与邻台干扰时用。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 29,
  "fields": [
   [
    "发射频率（MHz）",
    "14.200\n14.205"
   ],
   [
    "接收频率（MHz）",
    "145"
   ],
   [
    "中频（MHz）",
    "10.7"
   ]
  ],
  "results": [
   "输入频率（按升序编号）：f1 = 14.2 MHz · f2 = 14.205 MHz",
   "共 14 个产物 ｜ 其中 5 个落入业余波段",
   "高端本振（LO = 接收 + 中频）：镜频 166.4 MHz，不在业余波段内",
   "低端本振（LO = 接收 − 中频）：镜频 123.6 MHz，不在业余波段内"
  ],
  "table": {
   "heads": [
    "类型",
    "阶 / 次数",
    "表达式",
    "频率（MHz）",
    "业余波段"
   ],
   "rows": [
    [
     "互调",
     "3",
     "2·f1 − f2",
     "14.195",
     "20m"
    ],
    [
     "互调",
     "3",
     "2·f2 − f1",
     "14.21",
     "20m"
    ],
    [
     "谐波",
     "2",
     "2·f1",
     "28.4",
     "10m"
    ],
    [
     "互调",
     "2",
     "f1 + f2",
     "28.405",
     "10m"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "duty-power": {
  "id": "duty-power",
  "title": "占空比与平均功率",
  "desc": "把峰值包络功率（PEP）按模式占空比和发射时间折算成平均功率，用于射频暴露的时间平均估算。数据与算例取自 FCC OET Bulletin 65 补充 B（业余无线电）。只算功率怎么平均，不判断是否合规。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 30,
  "fields": [
   [
    "峰值包络功率 PEP（W）",
    "100"
   ],
   [
    "模式（占空比因子）",
    "SSB 通话（无语音压缩） · 20%"
   ],
   [
    "发射方式",
    "周期性发射（取最坏的滑动窗口）"
   ],
   [
    "平均时间窗",
    "6 分钟（受控暴露）"
   ],
   [
    "每次发射（秒）",
    "120"
   ],
   [
    "每次停歇（秒）",
    "120"
   ]
  ],
  "results": [
   "平均功率 13.33 W（41.25 dBm）",
   "最坏窗内发射时间 66.67%，总占空比 13.33%",
   "距离折算系数 0.37（把 OET-65 附录按连续发射算出的安全距离乘以它）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "ip3-cascade": {
  "id": "ip3-cascade",
  "title": "三阶截点（IP3）级联",
  "desc": "多级放大、衰减、混频链路的总增益、总 IIP3 / OIP3，以及每一级对互调的贡献，找出瓶颈。衰减器、滤波器、线缆填负增益、IP3 留空。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "circuit",
  "index": 31,
  "fields": [
   [
    "每级的 IP3 按哪一端给",
    "IIP3（折算到本级输入）"
   ],
   [
    "第 1 级增益（dB）",
    "-3"
   ],
   [
    "第 1 级 IIP3（dBm，留空 = 无源）",
    ""
   ],
   [
    "第 2 级增益（dB）",
    "20"
   ],
   [
    "第 2 级 IIP3（dBm，留空 = 无源）",
    "5"
   ],
   [
    "第 3 级增益（dB）",
    "-6"
   ],
   [
    "第 3 级 IIP3（dBm，留空 = 无源）",
    ""
   ],
   [
    "第 4 级增益（dB）",
    "15"
   ],
   [
    "第 4 级 IIP3（dBm，留空 = 无源）",
    "15"
   ],
   [
    "第 5 级增益（dB）",
    "10"
   ],
   [
    "第 5 级 IIP3（dBm，留空 = 无源）",
    "25"
   ]
  ],
  "results": [
   "总增益 36.00 dB，总 IIP3 -2.59 dBm，总 OIP3 33.41 dBm",
   "瓶颈：第 5 级，占总互调的 69.34%"
  ],
  "table": {
   "heads": [
    "级",
    "入口累计增益（dB）",
    "折算到本级输入的 IIP3（dBm）",
    "对总互调的贡献"
   ],
   "rows": [
    [
     "1",
     "0",
     "—",
     "—"
    ],
    [
     "2",
     "-3.00",
     "5.00",
     "8.73%"
    ],
    [
     "3",
     "17.00",
     "—",
     "—"
    ],
    [
     "4",
     "11.00",
     "15.00",
     "21.93%"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "eirp": {
  "id": "eirp",
  "title": "EIRP 有效辐射功率",
  "desc": "发射功率 + 天线增益 − 馈线损耗。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 32,
  "fields": [
   [
    "发射功率（W）",
    "50"
   ],
   [
    "天线增益（dBi）",
    "3"
   ],
   [
    "馈线损耗（dB）",
    "1"
   ]
  ],
  "results": [
   "EIRP ≈ 48.99 dBm（46.99 dBm + 3.00 dBi − 1.00 dB）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "attenuator": {
  "id": "attenuator",
  "title": "衰减器",
  "desc": "对称 T 型 / π 型电阻衰减器，按指定衰减量与特性阻抗计算元件值。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 33,
  "fields": [
   [
    "特性阻抗（Ω）",
    "50"
   ],
   [
    "衰减（dB）",
    "10"
   ]
  ],
  "results": [
   "T 型：两臂 25.97 Ω × 2，并联 35.14 Ω",
   "π 型：两臂 71.15 Ω × 2，串联 96.25 Ω"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "rf-exposure": {
  "id": "rf-exposure",
  "title": "射频暴露评估",
  "desc": "按 GB 8702-2014 估算公众曝露的功率密度与最小安全距离（30–3000 MHz），并附 FCC OET-65 对照。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "circuit",
  "index": 34,
  "fields": [
   [
    "发射功率（W）",
    "100"
   ],
   [
    "频率（MHz）",
    "14"
   ],
   [
    "天线增益（dBi）",
    "2.15"
   ],
   [
    "评估距离（m）",
    "10"
   ]
  ],
  "results": [
   "GB 8702-2014 公众曝露（国内合规以此为准）",
   "GB 8702 公众限值这里只收 30–3000 MHz；其余频段（含 HF）不给国内结论，请查标准原文。",
   "FCC 47 CFR §1.1310 对照（限值口径不同，不能用于国内合规判定）",
   "功率密度：0.0131 mW/cm²",
   "公众限值 0.9184 mW/cm²，受控限值 4.59 mW/cm²",
   "最小安全距离：公众 1.19 m，受控 0.5332 m",
   "当前距离下满足公众环境限值。"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "antenna-matcher": {
  "id": "antenna-matcher",
  "title": "天线匹配网络",
  "desc": "L 型网络把负载电阻匹配到 50Ω，计算电感 / 电容元件值。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "antenna",
  "index": 35,
  "fields": [
   [
    "负载电阻（Ω，谐振点）",
    "12"
   ],
   [
    "频率（MHz）",
    "7.1"
   ]
  ],
  "results": [
   "低通型：并联 0.6298 μH + 串联 1049.7 pF ｜ 高通型：并联 797.80 pF + 串联 0.4787 μH"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "smith": {
  "id": "smith",
  "title": "史密斯圆图",
  "desc": "输入复阻抗（R ± jX），在圆图上定位并显示驻波比 / 反射系数 / 回波损耗。",
  "tier": "C1",
  "short": "图联动",
  "group": "antenna",
  "index": 36,
  "fields": [
   [
    "电阻 R（Ω）",
    "50"
   ],
   [
    "电抗 X（Ω，感性为正）",
    "0"
   ]
  ],
  "results": [
   "Γ = 0 + j0 ｜ SWR = 1.00 ｜ 回波损耗 180.00 dB"
  ],
  "table": null,
  "links": [
   [
    "史密斯圆图与匹配",
    "/smith"
   ]
  ],
  "live": true
 },
 "feedline-loss": {
  "id": "feedline-loss",
  "title": "馈线损耗",
  "desc": "总损耗 = 每百米损耗 × 长度 / 100；功率损耗 = 1 − 10^(−dB/10)。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 37,
  "fields": [
   [
    "馈线型号",
    "RG-58"
   ],
   [
    "频率（MHz）",
    "14"
   ],
   [
    "馈线长度（m）",
    "30"
   ]
  ],
  "results": [
   "总损耗 1.86 dB 功率损耗 34.8% （RG-58，速度因子 0.6600）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "receiver-sensitivity": {
  "id": "receiver-sensitivity",
  "title": "接收机灵敏度",
  "desc": "由噪声底线 + 带宽 + 噪声系数估算灵敏度。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "antenna",
  "index": 38,
  "fields": [
   [
    "带宽（Hz，SSB 约 2700）",
    "2700"
   ],
   [
    "噪声系数 NF（dB）",
    "8"
   ]
  ],
  "results": [
   "接收灵敏度 ≈ -131.69 dBm（噪声底线 -139.69 dBm + NF 8.00 dB）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "noise-cascade": {
  "id": "noise-cascade",
  "title": "噪声系数级联",
  "desc": "Friis 公式计算三级接收链的总噪声系数。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 39,
  "fields": [
   [
    "第 1 级 NF（dB）",
    "2"
   ],
   [
    "第 1 级增益（dB）",
    "15"
   ],
   [
    "第 2 级 NF（dB）",
    "6"
   ],
   [
    "第 2 级增益（dB）",
    "20"
   ],
   [
    "第 3 级 NF（dB）",
    "10"
   ]
  ],
  "results": [
   "总噪声系数 ≈ 2.26 dB"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "transformer": {
  "id": "transformer",
  "title": "变压器阻抗",
  "desc": "按初级 / 次级阻抗计算变压器匝数比与阻抗比。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "antenna",
  "index": 40,
  "fields": [
   [
    "初级阻抗 Zp（Ω）",
    "200"
   ],
   [
    "次级阻抗 Zs（Ω）",
    "50"
   ]
  ],
  "results": [
   "匝数比 Np:Ns = 2.000:1 · 阻抗比 Zp:Zs = 4.000:1"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "tx-line": {
  "id": "tx-line",
  "title": "传输线阻抗",
  "desc": "同轴 / 平行双线 / 微带线的特性阻抗。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 41,
  "fields": [
   [
    "介质常数 εr",
    "2.25"
   ],
   [
    "同轴外导体内径（mm）",
    "3.5"
   ],
   [
    "同轴内导体外径（mm）",
    "1"
   ],
   [
    "平行双线中心距（mm）",
    "6.1"
   ],
   [
    "导线直径（mm）",
    "1"
   ],
   [
    "微带走线宽度（mm）",
    "1.9"
   ],
   [
    "介质厚度（mm）",
    "1"
   ],
   [
    "带状线走线宽度（mm）",
    "1"
   ],
   [
    "地平面间距 b（mm）",
    "1"
   ]
  ],
  "results": [
   "同轴线特性阻抗 ≈ 50.05 Ω",
   "平行双线特性阻抗 ≈ 199.89 Ω",
   "微带线特性阻抗 ≈ 67.52 Ω",
   "εeff ≈ 1.86",
   "带状线特性阻抗 ≈ 43.60 Ω"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "stub-match": {
  "id": "stub-match",
  "title": "单短截线匹配",
  "desc": "在馈线上某点并联一段开路 / 短路线，把负载匹配到特性阻抗（取短截线较短的一个解）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 42,
  "fields": [
   [
    "负载电阻 R（Ω）",
    "100"
   ],
   [
    "负载电抗 X（Ω）",
    "0"
   ],
   [
    "特性阻抗 Z0（Ω）",
    "50"
   ],
   [
    "频率（MHz）",
    "14.2"
   ],
   [
    "速率因子 vf",
    "0.66"
   ]
  ],
  "results": [
   "接入点距负载 0.152λ（2.12 m）· 短截线长 0.152λ（2.12 m）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "atu-synth": {
  "id": "atu-synth",
  "title": "ATU 覆盖综合",
  "desc": "给定天线阻抗范围与调谐器的电容 / 电感范围，逐波段（160–6 m）检查 Pi / T 网络能否把整片区域都匹配到 Z0，并给出所需元件值的必要下限",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 43,
  "fields": [
   [
    "电台侧目标阻抗 Z0（Ω）",
    "50"
   ],
   [
    "负载电阻下限 R（Ω）",
    "10"
   ],
   [
    "负载电阻上限 R（Ω）",
    "500"
   ],
   [
    "负载电抗下限 X（Ω）",
    "-200"
   ],
   [
    "负载电抗上限 X（Ω）",
    "200"
   ],
   [
    "电容下限（pF）",
    "10"
   ],
   [
    "电容上限（pF）",
    "500"
   ],
   [
    "电感下限（μH）",
    "0.3"
   ],
   [
    "电感上限（μH）",
    "30"
   ]
  ],
  "results": [
   "覆盖 551 / 693 个（波段 × 负载点）组合 · 完全覆盖的波段 0 / 11"
  ],
  "table": {
   "heads": [
    "波段",
    "覆盖点数",
    "C 必要下限（pF）",
    "L 必要下限（μH）"
   ],
   "rows": [
    [
     "160m",
     "12 / 63",
     "3536.8",
     "1.39"
    ],
    [
     "80m",
     "35 / 63",
     "1818.9",
     "0.72"
    ],
    [
     "60m",
     "49 / 63",
     "1189.6",
     "0.47"
    ],
    [
     "40m",
     "50 / 63",
     "909.5",
     "0.36"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "toroid-winding": {
  "id": "toroid-winding",
  "title": "磁环绕线",
  "desc": "由目标电感反推磁环要绕几匝，给出取整后的实际电感、出厂公差范围和所需导线长度；可选已核对过的厂商磁环，或自己输入 AL。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 44,
  "fields": [
   [
    "磁环",
    "5943000301 · 43 — 12.7 × 7.15 "
   ],
   [
    "目标电感（µH）",
    "50"
   ],
   [
    "导线外径（mm，含漆层）",
    "0.6"
   ]
  ],
  "results": [
   "5943000301 · 43 材料 · 12.70 × 7.15 × 4.90 mm · AL 440.00 nH/匝²（±20.00%）· µi 800.00",
   "需要绕 11 匝（计算值 10.66，向上取整，保证电感不低于目标）",
   "按标称 AL 实际约 53.24 µH；计入出厂公差在 42.59 – 63.89 µH 之间",
   "导线至少 0.1689 m（只算绕过磁环截面的长度，不含引脚）",
   "内圈单层最多约 37 匝：放得下",
   "绕 1 匝约 0.4400 µH，电感与匝数的平方成正比"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "common-mode-choke": {
  "id": "common-mode-choke",
  "title": "共模扼流圈（铁氧体）",
  "desc": "选一个磁环和匝数，按 Fair-Rite 官方公布的复磁导率估算 160–6 m 各波段的串联阻抗、电阻占比与插入损耗——馈线上套磁环到底挡得住多少，看这张表。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 45,
  "fields": [
   [
    "扼流磁环",
    "5943003801 · 43 — 61 × 35.55 ×"
   ],
   [
    "穿孔匝数",
    "10"
   ],
   [
    "共模回路阻抗 (Ω)",
    "50"
   ]
  ],
  "results": [
   "5943003801 · 43 号材料 · Ae 1.58 cm² · le 14.50 cm",
   "复磁导率取自 Fair-Rite 官方 CSV（43 号材料，2026-11-10 取回），小信号、25 °C。"
  ],
  "table": {
   "heads": [
    "波段",
    "频率 MHz",
    "|Z| (Ω)",
    "R (Ω)",
    "X (Ω)",
    "电阻占比 (%)",
    "插损 (dB)"
   ],
   "rows": [
    [
     "160m",
     "1.90",
     "1523.0",
     "327.39",
     "1487.4",
     "21",
     "29.74"
    ],
    [
     "80m",
     "3.70",
     "2538.3",
     "1357.7",
     "2144.6",
     "53",
     "34.20"
    ],
    [
     "60m",
     "5.36",
     "3029.1",
     "1966.4",
     "2304.1",
     "65",
     "35.74"
    ],
    [
     "40m",
     "7.10",
     "3408.2",
     "2410.2",
     "2409.8",
     "71",
     "36.76"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "wire-gauge": {
  "id": "wire-gauge",
  "title": "线径压降",
  "desc": "按电流与长度估算直流供电线径与回路压降。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "antenna",
  "index": 46,
  "fields": [
   [
    "电流（A）",
    "10"
   ],
   [
    "单程长度（m）",
    "5"
   ],
   [
    "导线直径（mm）",
    "1.628"
   ]
  ],
  "results": [
   "单根导线电阻 0.0404 Ω（回路 ×2）",
   "回路压降 0.8071 V"
  ],
  "table": {
   "heads": [
    "AWG",
    "直径 mm",
    "截面积 mm²",
    "Ω/100m"
   ],
   "rows": [
    [
     "10",
     "2.588",
     "5.26",
     "0.32"
    ],
    [
     "12",
     "2.053",
     "3.31",
     "0.51"
    ],
    [
     "14",
     "1.628",
     "2.08",
     "0.81"
    ],
    [
     "16",
     "1.291",
     "1.31",
     "1.28"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "distance-bearing": {
  "id": "distance-bearing",
  "title": "两点距离 / 方位角",
  "desc": "输入两个 Maidenhead 网格，计算大圆距离与初始方位角。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "propagation",
  "index": 47,
  "fields": [
   [
    "起点网格（如 OM89EW）",
    ""
   ],
   [
    "终点网格（如 JN18EU）",
    ""
   ]
  ],
  "results": [
   "请输入两个至少 4 位的网格码。"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "propagation-muf": {
  "id": "propagation-muf",
  "title": "传播预测 MUF",
  "desc": "由太阳通量 SFI 估算 foF2 / 单跳 MUF / OWF，并标注可用波段。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "propagation",
  "index": 48,
  "fields": [
   [
    "太阳通量 SFI",
    "150"
   ],
   [
    "K 指数（0–9）",
    "2"
   ]
  ],
  "results": [
   "foF2 ≈ 11.5 MHz 单跳 MUF ≈ 34.6 MHz OWF ≈ 29.4 MHz （K = 2，磁情活跃）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "fspl": {
  "id": "fspl",
  "title": "自由空间路径损耗",
  "desc": "按距离与频率计算电磁波在自由空间传播的损耗。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "propagation",
  "index": 49,
  "fields": [
   [
    "距离（km）",
    "100"
   ],
   [
    "频率（MHz）",
    "145"
   ]
  ],
  "results": [
   "自由空间路径损耗 ≈ 115.68 dB"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "fresnel-zone": {
  "id": "fresnel-zone",
  "title": "菲涅尔区与视距",
  "desc": "估算障碍物是否侵入第一菲涅尔区，并计入地球曲率；净空达到第一菲涅尔区半径的 60% 以上，损耗就接近自由空间。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 50,
  "fields": [
   [
    "频率（MHz）",
    "145"
   ],
   [
    "距离（km）",
    "30"
   ],
   [
    "天线 A 高度（m）",
    "100"
   ],
   [
    "天线 B 高度（m）",
    "100"
   ],
   [
    "障碍物距 A 端（km）",
    "15"
   ],
   [
    "障碍物顶高度（m）",
    "0"
   ],
   [
    "等效地球半径系数 K",
    "1.3333"
   ]
  ],
  "results": [
   "净空达标：侵入不超过 40%，损耗接近自由空间",
   "波长 2.07 m ｜ 障碍物处第一菲涅尔区半径 124.53 m ｜ 路径中点 124.53 m",
   "地球曲率隆起 13.24 m ｜ 视线高度 100.00 m ｜ 障碍物顶（含隆起）13.24 m",
   "净空 86.76 m，占第一菲涅尔区半径的 70%（达标线 60%，完全通畅线 100%）",
   "距达标线还有 12.04 m 余量（障碍物还可再高这么多）",
   "两端天线之间无障碍时的最大视距 ≈ 82.44 km（K = 1.33）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "path-profile": {
  "id": "path-profile",
  "title": "路径剖面",
  "desc": "粘贴沿路径的高程点，逐点计算地球曲率与第一菲涅尔区净空，找出最危险的一点，并给出两端天线需要抬高多少。",
  "tier": "C1",
  "short": "图联动",
  "group": "propagation",
  "index": 51,
  "fields": [
   [
    "剖面采样点",
    "0, 120\n5, 180\n10, 260\n15, 310\n20, 240\n25, 170\n30, 130"
   ],
   [
    "频率（MHz）",
    "145"
   ],
   [
    "等效地球半径系数 K",
    "1.3333"
   ],
   [
    "天线 A 高度（m）",
    "30"
   ],
   [
    "天线 B 高度（m）",
    "30"
   ]
  ],
  "results": [
   "视线被挡：障碍物高过视线，需要抬高天线或换路径，信号只能靠衍射传播",
   "路径长 30.00 km ｜ A 端天线海拔 150.00 m ｜ B 端天线海拔 160.00 m ｜ 波长 2.07 m",
   "最危险的点：距 A 端 15.00 km，海拔 310.00 m，净空 -168.24 m（第一菲涅尔区半径的 -135%）",
   "两端天线同时抬高 242.96 m 可达到 60% 净空线；抬高 292.77 m 整个第一菲涅尔区才完全通畅；仅保证视线不被挡需抬高 168.24 m（已通则为 0）",
   "单刃绕射：ν 最大的点在距 A 端 15.00 km，ν = 1.91，附加损耗约 18.7 dB。",
   "挡住视线的采样点数：5。只按 ν 最大的那个点算一个刃；这些点若分属不同的山头，实际总损耗比这个数大。"
  ],
  "table": {
   "heads": [
    "距离（km）",
    "海拔（m）",
    "曲率隆起（m）",
    "第一菲涅尔区半径（m）",
    "净空（m）",
    "净空比"
   ],
   "rows": [
    [
     "0",
     "120.00",
     "—",
     "—",
     "—",
     "—"
    ],
    [
     "5.00",
     "180.00",
     "7.36",
     "92.82",
     "-35.69",
     "-38%"
    ],
    [
     "10.00",
     "260.00",
     "11.77",
     "117.40",
     "-118.44",
     "-101%"
    ],
    [
     "15.00",
     "310.00",
     "13.24",
     "124.53",
     "-168.24",
     "-135%"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "rain-fade": {
  "id": "rain-fade",
  "title": "雨衰",
  "desc": "地面微波链路在降雨时的衰落：由频率、极化与 0.01% 降雨率算单位长度雨衰、有效路径长度，并换算到 0.001%–1% 的时间百分比（ITU-R P.838-3 / P.530-17）。5.7 GHz 以上才明显，越高越严重。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "propagation",
  "index": 52,
  "fields": [
   [
    "频率（GHz，1–1000）",
    "10.368"
   ],
   [
    "距离（km）",
    "20"
   ],
   [
    "0.01% 降雨率 R0.01（mm/h）",
    "40"
   ],
   [
    "极化",
    "水平极化"
   ],
   [
    "时间百分比 p（%，0.001–1）",
    "0.01"
   ]
  ],
  "results": [
   "雨衰 14.50 dB（一年里 0.01% 的时间会被超过）",
   "0.01% 时间被超过：14.53 dB",
   "单位长度雨衰 1.37 dB/km（k = 0.0141，α = 1.240）",
   "路径因子 r = 0.531，有效路径长度 10.62 km"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "link-budget": {
  "id": "link-budget",
  "title": "链路预算",
  "desc": "EIRP − 路径损耗 + 接收增益 → 到达功率。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 53,
  "fields": [
   [
    "发射功率（W）",
    "50"
   ],
   [
    "发射天线增益（dBi）",
    "3"
   ],
   [
    "距离（km）",
    "500"
   ],
   [
    "频率（MHz）",
    "145"
   ],
   [
    "接收天线增益（dBi）",
    "3"
   ]
  ],
  "results": [
   "到达功率 ≈ -76.67 dBm（EIRP 49.99 − 路径损耗 129.66 + 接收增益 3.00）"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "station-link": {
  "id": "station-link",
  "title": "台站链路预算",
  "desc": "把发射机、馈线、天线、路径、接收馈线、接收机与外部噪声串成一条链，给出余量、可达距离与最先该改的环节",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 54,
  "fields": [
   [
    "频率（MHz）",
    "145.5"
   ],
   [
    "距离（km）",
    "200"
   ],
   [
    "路径附加损耗（dB）",
    "0"
   ],
   [
    "发射功率（W）",
    "5"
   ],
   [
    "发射馈线型号",
    "RG-213"
   ],
   [
    "发射馈线长度（m）",
    "10"
   ],
   [
    "发射天线增益（dBi）",
    "3"
   ],
   [
    "接收天线增益（dBi）",
    "3"
   ],
   [
    "接收馈线型号",
    "RG-213"
   ],
   [
    "接收馈线长度（m）",
    "10"
   ],
   [
    "其他附加损耗（dB）",
    "1"
   ],
   [
    "噪声系数 NF（dB）",
    "2"
   ],
   [
    "外部噪声来源",
    "自填（在下面输入 Fa）"
   ],
   [
    "外部噪声 Fa（dB）",
    "0"
   ],
   [
    "噪声带宽（Hz）",
    "12500"
   ],
   [
    "所需 SNR（dB）",
    "12"
   ]
  ],
  "results": [
   "余量 37.24 dB：到达 SNR 49.24 dB，所需 SNR 为 12.00 dB",
   "EIRP 38.96 dBm · 路径损耗 121.73 dB · 天线端子信号 -80.76 dBm · 折算到天线端子的噪声 -130.01 dBm",
   "超出热噪声的部分：外部噪声占 0.0%，接收链（馈线 + 接收机）占 100.0%",
   "馈线损耗：发射 1.03 dB · 接收 1.03 dB（按所选型号与频率估算）",
   "只动距离：最远约 14557 km（自由空间，不管地平线）· 只动功率：约需 944 μW",
   "最先该改：接收机噪声系数，单独做到理想可多出 2.00 dB"
  ],
  "table": {
   "heads": [
    "环节",
    "可多出余量（dB）"
   ],
   "rows": [
    [
     "接收机噪声系数",
     "2.00"
    ],
    [
     "发射馈线损耗",
     "1.03"
    ],
    [
     "接收馈线损耗",
     "1.03"
    ],
    [
     "附加损耗",
     "1.00"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "external-noise": {
  "id": "external-noise",
  "title": "外部噪声（P.372）",
  "desc": "按业余波段列出大气、人为、银河三种噪声及其合成值（ITU-R P.372，与官方程序逐位一致），并指出哪一种在主导 —— 合成值远高于接收机的噪声系数时，再压低接收机噪声系数没有意义",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 55,
  "fields": [
   [
    "外部噪声来源",
    "住宅（P.372 曲线 B）"
   ],
   [
    "月份（1–12）",
    "7"
   ],
   [
    "UTC 小时（0–23）",
    "12"
   ],
   [
    "纬度（°，北正）",
    "40"
   ],
   [
    "经度（°，东正）",
    "116"
   ]
  ],
  "results": [],
  "table": {
   "heads": [
    "频率 MHz",
    "大气 dB",
    "人为 dB",
    "银河 dB",
    "合成 dB",
    "十分位 +上 / −下 dB",
    "主导"
   ],
   "rows": [
    [
     "0.475",
     "78.0",
     "81.5",
     "59.4",
     "81.0",
     "+11.4 / −10.5",
     "人为"
    ],
    [
     "1.85",
     "56.8",
     "65.1",
     "45.9",
     "65.1",
     "+10.2 / −7.5",
     "人为"
    ],
    [
     "3.65",
     "51.6",
     "56.9",
     "39.1",
     "58.5",
     "+10.1 / −6.0",
     "人为"
    ],
    [
     "5.36",
     "48.9",
     "52.3",
     "35.2",
     "54.0",
     "+10.0 / −5.2",
     "人为"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "ground-wave": {
  "id": "ground-wave",
  "title": "地波场强（P.368）",
  "desc": "ITU-R P.368 平滑地球地波：算 10 kHz–30 MHz 一点的场强与基本传输损耗，并列出 1–1000 km 的衰减（中长波、630 m / 160 m 的地波覆盖，海上与沿海电台）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 56,
  "fields": [
   [
    "频率（MHz）",
    "1"
   ],
   [
    "距离（km）",
    "100"
   ],
   [
    "地面类型",
    "中等干燥地"
   ],
   [
    "极化",
    "垂直"
   ],
   [
    "发射天线高度（m）",
    "0"
   ],
   [
    "接收天线高度（m）",
    "0"
   ],
   [
    "发射功率（W）",
    "1000"
   ],
   [
    "地面折射率 Ns",
    "315"
   ]
  ],
  "results": [
   "场强 29.39 dB(µV/m)；基本传输损耗 112.60 dB；接收功率 -43.04 dBm（4.77 dBi 参考天线）",
   "解法：残留级数（绕射区）",
   "地面常数：εr = 15，σ = 0.001 S/m"
  ],
  "table": {
   "heads": [
    "距离（km）",
    "场强 dB(µV/m)",
    "传输损耗 dB",
    "解法"
   ],
   "rows": [
    [
     "1",
     "104.89",
     "37.09",
     "平地近似 + 曲率修正"
    ],
    [
     "2",
     "96.51",
     "45.48",
     "平地近似 + 曲率修正"
    ],
    [
     "5",
     "83.56",
     "58.43",
     "平地近似 + 曲率修正"
    ],
    [
     "10",
     "72.08",
     "69.91",
     "平地近似 + 曲率修正"
    ]
   ]
  },
  "links": [],
  "live": false
 },
 "lora": {
  "id": "lora",
  "title": "LoRa 链路",
  "desc": "空中时间、接收灵敏度与链路预算（Semtech AN1200.13 口径）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "propagation",
  "index": 57,
  "fields": [
   [
    "扩频因子 SF",
    "SF7"
   ],
   [
    "带宽（kHz）",
    "125 kHz"
   ],
   [
    "编码率 CR",
    "4/5"
   ],
   [
    "有效载荷（字节）",
    "12"
   ],
   [
    "前导码符号数",
    "8"
   ],
   [
    "报头模式",
    "显式报头"
   ],
   [
    "循环冗余校验 CRC",
    "启用 CRC"
   ],
   [
    "低速率优化",
    "自动（符号时间 > 16 ms）"
   ],
   [
    "噪声系数 NF（dB）",
    "6"
   ],
   [
    "频率（MHz）",
    "470"
   ],
   [
    "发射功率（dBm）",
    "14"
   ],
   [
    "发射天线增益（dBi）",
    "3"
   ],
   [
    "接收天线增益（dBi）",
    "3"
   ],
   [
    "附加损耗（dB）",
    "0"
   ],
   [
    "距离（km）",
    "500"
   ]
  ],
  "results": [
   "符号时间 1.024 ms / 前导码 12.544 ms / 有效载荷 28 个符号 / 空中时间 41.216 ms / 有效数据速率 2329.2 bps",
   "灵敏度 -124.53 dBm / 接收功率 -119.87 dBm / 链路裕量 4.66 dB / 最大距离 854.96 km"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "callsign-lookup": {
  "id": "callsign-lookup",
  "title": "呼号查询",
  "desc": "按呼号前缀识别 DXCC 实体与是否稀有实体。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 58,
  "fields": [
   [
    "呼号",
    ""
   ]
  ],
  "results": [
   "输入呼号查询其 DXCC 实体与稀有度。"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "radiogram": {
  "id": "radiogram",
  "title": "NTS Radiogram / ICS-213",
  "desc": "应急通信报文生成与格式训练",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "reference",
  "index": 59,
  "fields": [
   [
    "格式",
    "NTS Radiogram"
   ],
   [
    "编号",
    ""
   ],
   [
    "优先级",
    "常规 R"
   ],
   [
    "处理指令",
    "无"
   ],
   [
    "台站",
    ""
   ],
   [
    "地点",
    ""
   ],
   [
    "日期",
    ""
   ],
   [
    "时间",
    ""
   ],
   [
    "收件人",
    ""
   ],
   [
    "电话",
    ""
   ],
   [
    "地址",
    ""
   ],
   [
    "正文",
    ""
   ],
   [
    "签名",
    ""
   ]
  ],
  "results": [],
  "table": null,
  "links": [],
  "live": false
 },
 "resistor-code": {
  "id": "resistor-code",
  "title": "电阻色环",
  "desc": "4 色环电阻：前两环数字 + 乘数 + 容差。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 60,
  "fields": [
   [
    "第 1 环（十位，0–9）",
    "4"
   ],
   [
    "第 2 环（个位，0–9）",
    "7"
   ],
   [
    "乘数（10 的指数）",
    "3"
   ],
   [
    "容差（%）",
    "5"
   ]
  ],
  "results": [
   "阻值 = 47.00 kΩ ± 5.00%"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "smd-resistor": {
  "id": "smd-resistor",
  "title": "SMD 电阻代码",
  "desc": "读贴片电阻上的三位 / 四位 / EIA-96 / R 小数点代码，得到阻值",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 61,
  "fields": [
   [
    "丝印代码",
    "472"
   ]
  ],
  "results": [
   "4.70 kΩ"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "capacitor-code": {
  "id": "capacitor-code",
  "title": "瓷片电容代码",
  "desc": "读瓷片电容上的两位 / 三位 pF 代码与容差字母，得到容值",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 62,
  "fields": [
   [
    "丝印代码",
    "104"
   ]
  ],
  "results": [
   "100.00 nF"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "contest-scorer": {
  "id": "contest-scorer",
  "title": "竞赛记分",
  "desc": "CQ WPX / CQ WW / ARRL DX 的分数快速计算。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 63,
  "fields": [
   [
    "竞赛",
    "CQ WPX"
   ],
   [
    "QSO 数",
    "100"
   ],
   [
    "前缀数",
    "30"
   ],
   [
    "CQ 分区数",
    "20"
   ]
  ],
  "results": [
   "总分 = 3000 分"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "aprs-codec": {
  "id": "aprs-codec",
  "title": "APRS 编解码",
  "desc": "APRS 未压缩位置报文的编解码。",
  "tier": "A",
  "short": "单值 / 双值",
  "group": "reference",
  "index": 64,
  "fields": [
   [
    "纬度（度，±90）",
    "31.2417"
   ],
   [
    "经度（度，±180）",
    "121.475"
   ],
   [
    "APRS 位置字段（如 3114.50N/12128.50E）",
    "3114.50N/12128.50E"
   ]
  ],
  "results": [
   "APRS 位置字段：3114.50N/12128.50E",
   "解码：纬度 31.24°，经度 121.47°"
  ],
  "table": null,
  "links": [],
  "live": false
 },
 "soft-tnc": {
  "id": "soft-tnc",
  "title": "AX.25 软 TNC",
  "desc": "Bell 202 AFSK1200：AX.25 帧 ↔ 基带音频（HDLC + NRZI）",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "reference",
  "index": 65,
  "fields": [
   [
    "目的呼号",
    "APRS"
   ],
   [
    "源呼号",
    "BG1AAA-7"
   ],
   [
    "信息",
    ">hello"
   ]
  ],
  "results": [],
  "table": null,
  "links": [],
  "live": false
 },
 "mode-encoder": {
  "id": "mode-encoder",
  "title": "数字模式编码",
  "desc": "文本 → 摩尔斯（CW）与 RTTY（ITA2）比特流。",
  "tier": "B",
  "short": "多参数 / 多结果",
  "group": "reference",
  "index": 66,
  "fields": [
   [
    "报文内容",
    "CQ CQ DE BG1AAA"
   ],
   [
    "WSPR 发端呼号",
    "BG1AAA"
   ],
   [
    "WSPR 发端网格",
    "OM89"
   ],
   [
    "WSPR 发端功率",
    "20 dBm"
   ],
   [
    "NAVTEX 台站字母",
    "F"
   ],
   [
    "NAVTEX 电报类型",
    "A"
   ],
   [
    "NAVTEX 序号",
    "79"
   ],
   [
    "FT8 发端报文",
    "CQ BG1AAA OM89"
   ],
   [
    "Olivia 子模式（音调数 / 带宽 Hz）",
    "32/1000"
   ],
   [
    "MFSK 发端子模式",
    "MFSK16"
   ],
   [
    "THOR 发端子模式",
    "THOR 16"
   ],
   [
    "DominoEX 发端子模式",
    "DominoEX 8"
   ],
   [
    "MFSK / THOR 中心频率（Hz）",
    ""
   ],
   [
    "THOR ID 信标（二次信道）",
    ""
   ],
   [
    "MFSK 图片最大边长",
    "160 px"
   ],
   [
    "MFSK 图片速度",
    "标准（8 样本 / 像素）"
   ],
   [
    "THOR 图片尺寸",
    "160 × 120"
   ],
   [
    "SSTV 模式",
    "Robot 36 · 320 × 240"
   ]
  ],
  "results": [
   "CW 摩尔斯电码",
   "-.-. --.- / -.-. --.- / -.. . / -... --. .---- .- .- .-",
   "RTTY（ITA2）比特流",
   "01110 10111 00100 01110 10111 00100 01001 00001 00100 11001 11010 11011 10111 11111 00011 00011 00011"
  ],
  "table": null,
  "links": [],
  "live": false
 }
};

S9.TOOL_WORKBENCHES = [
 {
  "path": "/nec",
  "board": "nec",
  "title": "天线矩量法求解",
  "note": "多面板 · 3D 方向图与增益曲线"
 },
 {
  "path": "/smith",
  "board": "smith",
  "title": "史密斯圆图与匹配",
  "note": "阻抗轨迹 · 指针拖拽 · 匹配网络"
 },
 {
  "path": "/waveform-lab",
  "board": "toolworkbench",
  "title": "波形实验室",
  "note": "波形 · 星座眼图 · 滤波器 · 香农容量"
 },
 {
  "path": "/sdr-waterfall",
  "board": "lab",
  "title": "SDR 瀑布图",
  "note": "频谱 · 瀑布 · 解码日志"
 }
];

/* 档位只决定读数区形态；计数由 S9.TOOL_DECK 现算（A 34 / B 30 / C1 2 / C2 4）。 */
S9.TOOL_TIER_META = [
 {
  "code": "A",
  "title": "单值 / 双值",
  "note": "参数列 + 一条结果条"
 },
 {
  "code": "B",
  "title": "多参数 / 多结果",
  "note": "参数列 + 多条读数 / 紧凑表"
 },
 {
  "code": "C1",
  "title": "图联动",
  "note": "参数列 + 图 + 结论"
 },
 {
  "code": "C2",
  "title": "工作台",
  "note": "独立路由 · 多面板 / 拖拽"
 }
];
