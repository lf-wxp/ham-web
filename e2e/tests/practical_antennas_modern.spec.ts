import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风实用天线专题（`/practical-antennas`，S9 天线选型盘 THE SHORTLIST）。
 *
 * 覆盖：页头派生计数、三档读法索引、`2.5–3.2 kΩ → 50 Ω` 领域标签（小写 k）与 340px
 * 场景选型盘（4 车道 → 5 候选，2 个实心点）/ 4 项读数 / 01 候选盘（5 行矩阵，≤1024 台账）/
 * 02 原理注记（4 卡 + 链路 / 小环 / 接收 / 阻抗条）/ 03 要点（发射侧 2 + 接收侧 2，F2 两档电压）/
 * 2 个 `.nec` 模板一次性交接；三语 × 多档宽度版式与不溢出、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版核心概念 + 对比表 + 要点。
 */

const COPY = {
  "zh": {
    "title": "实用天线专题",
    "kicker": "ANTENNAS / PRACTICAL",
    "suffix": "PRACTICAL ANTENNAS",
    "count": "4 概念 · 5 方案 · 2 模型 · 27 段文字",
    "subtitle": "EFHW、磁环小环、接收天线与倒 V 的选型要点",
    "scope": "只做速查：先从场景找到候选，再读原理注记，最后用要点确认匹配、耐压与接收策略。不提供选型计算器、材料采购、施工步骤，也不联网取器件参数。",
    "readpathLabel": "读法索引",
    "readpathAria": "本页读法顺序",
    "readpathItems": [
      "按场景选",
      "读原理",
      "查要点"
    ],
    "tag": "2.5–3.2 kΩ → 50 Ω",
    "figTitle": "选型盘 / SCENE → PICK",
    "figMeta": "4 场景 · 5 候选",
    "lanesAria": "按使用场景归拢候选方案",
    "lanes": [
      {
        "label": "便携 / SOTA·POTA",
        "note": "空间受限"
      },
      {
        "label": "阳台 / 室内",
        "note": "强干扰市区"
      },
      {
        "label": "低波段 DX 接收",
        "note": "160/80m · 空间有限"
      },
      {
        "label": "野外架设 / 应急",
        "note": "单支撑杆 · 半波偶极变体"
      }
    ],
    "pickReady": "可加载求解器模型",
    "figLegend": [
      "候选",
      "可加载 .nec 模板"
    ],
    "figNote": "候选只按场景归拢，顺序同 01，不表示推荐排序。",
    "readoutValues": [
      "4",
      "5",
      "2",
      "4"
    ],
    "readoutUnits": [
      "条",
      "个",
      "个",
      "条"
    ],
    "readoutLabels": [
      "核心概念",
      "候选方案",
      "可加载模型",
      "制作与使用要点"
    ],
    "readoutSubs": [
      "端馈 · 小环 · 接收 · 倒 V",
      "4 条场景车道归拢",
      "2/5 挂 .nec 模板",
      "发射侧 2 · 接收侧 2"
    ],
    "shortlistTitle": "01 候选盘 / SHORTLIST",
    "shortlistMeta": "5 种 · 3 字段 + 模型 · 2/5 可加载",
    "shortlistIntro": "每个候选列出特点、适用场景与求解器模型；拓扑图标与 P1–P5 只服务扫读，模型列只区分「可加载」与「暂无可用模型」。",
    "shortlistNote": "拓扑图标只是示意，不按比例，也不改写方案名称。",
    "cols": [
      "候选",
      "方案 / 拓扑",
      "特点",
      "适用场景",
      "求解器模型"
    ],
    "modelReady": "可加载",
    "modelNone": "暂无可用模型",
    "modelNames": [
      "EFHW 端馈半波（40 m 段）",
      "倒 V（14 MHz，120° 夹角）"
    ],
    "openText": "在求解器中打开",
    "openAria": "在求解器中打开：",
    "names": [
      "EFHW 端馈半波",
      "磁环小环",
      "Beverage",
      "K9AY loop",
      "倒 V"
    ],
    "features": [
      "单端馈电、架设简单、多波段",
      "体积极小、低噪、带宽极窄需频繁调谐",
      "超长行波天线、方向性强、低噪",
      "小型环形、可切换方向",
      "单支撑杆、半波偶极变体"
    ],
    "scenes": [
      "便携、SOTA/POTA、空间受限",
      "阳台/室内、强干扰市区接收",
      "160/80m 低波段 DX 接收",
      "低波段接收、空间有限",
      "野外架设、应急通信"
    ],
    "noteTerms": [
      "EFHW 端馈半波",
      "磁环天线 Mag Loop",
      "接收天线",
      "倒 V / 正 V"
    ],
    "noteTexts": [
      "一根半波长导线，一端馈电约 2.5–3.2 kΩ，需经 49:1 或 64:1 不平衡变压器（unun）匹配到 50Ω。严格说它不是巴伦（balun）而是 unun；实际还常需馈线侧共模扼流圈与短线地网 / counterpoise，否则高频电流会沿馈线外皮回流。",
      "小直径环形 + 高压可调电容，体积小、Q 值高，适合阳台/楼顶与低噪声接收。",
      "Beverage、K9AY loop 等专为低波段 DX 设计的低噪声接收天线。",
      "偶极子两臂下垂（或上扬）成夹角，减少架设空间。阻抗随夹角减小而下降：约 120° 时约 50Ω、90° 时约 42Ω，明显低于水平偶极的 73Ω —— 这正是倒 V 可以直接用 50Ω 同轴馈电的原因。方向图也由「8」字趋于近全向。"
    ],
    "noteEns": [
      "END-FED HALF-WAVE",
      "MAG LOOP",
      "RX ONLY",
      "INVERTED V"
    ],
    "noteTags": [
      "端馈",
      "小环",
      "只收",
      "偶极变体"
    ],
    "noteChips": [
      [
        "不是 balun，是 unun",
        "共模扼流圈",
        "短线地网 / counterpoise"
      ],
      [
        "体积小",
        "Q 值高",
        "阳台 / 楼顶",
        "低噪声接收"
      ],
      [
        "低波段 DX",
        "低噪声接收"
      ],
      [
        "50Ω 同轴可直接馈电",
        "方向图：8 字 → 近全向"
      ]
    ],
    "notesTitle": "02 原理注记 / WHY IT WORKS",
    "notesMeta": "4 条 · 4 图",
    "notesIntro": "四条概念各带一张读图：EFHW 讲端馈阻抗与 unun，磁环讲高压调谐，接收天线讲低噪声，倒 V 讲角度与阻抗；读图只摘概念里的数字，完整说明在正文。",
    "notesNote": "读图只摘录概念里的数字；EFHW 的 2.5–3.2 kΩ 与 50 Ω 不同量级，用链路表达而不画同尺长条；倒 V 三条只做电阻值对照，不画角度曲线。",
    "chainAria": "端馈阻抗约 2.5 到 3.2 千欧，经 49:1 或 64:1 unun 匹配到 50 欧",
    "chainLabels": [
      "端馈阻抗",
      "unun",
      "同轴线"
    ],
    "loopAria": "小直径环形加高压可调电容的环形天线示意",
    "loopTexts": [
      "小直径环形",
      "+ 高压可调电容"
    ],
    "rxNames": [
      "Beverage",
      "K9AY loop"
    ],
    "rxTag": "低波段 DX · 低噪声接收",
    "barLabels": [
      "90° 夹角",
      "120° 夹角",
      "水平偶极"
    ],
    "barsAria": "阻抗对照：90 度约 42 欧，120 度约 50 欧，水平偶极 73 欧",
    "tipsTitle": "03 要点 / FIELD NOTES",
    "tipsMeta": "4 条 · 发射侧 2 + 接收侧 2",
    "tipsIntro": "四条要点分两组：F1 / F2 是发射侧的匹配与耐压，F3 / F4 是接收侧的信噪比与低波段。",
    "tipsNote": "电压只列两档，不画连续曲线，也不推算中间功率。",
    "groupTitles": [
      "发射与调谐 / TX SIDE",
      "接收与低波段 / RX SIDE"
    ],
    "groupMetas": [
      "2 条 · F1–F2",
      "2 条 · F3–F4"
    ],
    "tipTitles": [
      "EFHW 的 unun 与远端",
      "磁环电容的耐压",
      "接收天线不按 SWR 优化",
      "160/80m 优先接收天线"
    ],
    "tipTags": [
      "unun 匹配",
      "高压",
      "接收侧",
      "低波段"
    ],
    "tipTexts": [
      "EFHW 需 49:1 或 64:1 不平衡变压器，长线对端应远离人体与导电物。",
      "磁环天线调谐电容两端电压极高：100W 时可达数千伏（kV 量级），数百伏只适用于 QRP 几瓦的场景。必须按功率留足电容耐压与间距，调谐时勿触碰。",
      "接收天线不承担发射，可与发射天线分离，重点优化信噪比而非驻波比。",
      "低波段（160/80m）DX 收听优先上接收天线，效果常优于发射天线加前置放大。"
    ],
    "tipChips": [
      [
        "49:1 / 64:1",
        "长线对端远离人体与导电物"
      ],
      [
        "按功率留足耐压与间距",
        "调谐时勿触碰"
      ],
      [
        "不承担发射",
        "可与发射天线分离",
        "优化信噪比而非驻波比"
      ],
      [
        "160/80m DX 收听",
        "常优于发射天线 + 前置放大"
      ]
    ],
    "hvHead": "电容两端电压 / 两档",
    "hvFlag": "高压",
    "hvQrp": "QRP 几瓦",
    "hvQrpValue": "数百伏",
    "hv100Label": "100 W",
    "hv100Value": "数千伏（kV 量级）"
  },
  "en": {
    "title": "Practical Antenna Topics",
    "kicker": "ANTENNAS / PRACTICAL",
    "suffix": "PRACTICAL ANTENNAS",
    "count": "4 concepts · 5 schemes · 2 models · 27 text blocks",
    "subtitle": "How to choose between EFHW, magnetic loops, receive antennas and inverted-Vs",
    "scope": "Quick reference only: find a candidate by scene first, then read the concept notes, and finally check the tips on matching, voltage rating and receive strategy. No selection calculator, shopping list or construction steps, and no online device data.",
    "readpathLabel": "READ PATH",
    "readpathAria": "Reading order for this page",
    "readpathItems": [
      "Pick by scene",
      "Read why",
      "Check tips"
    ],
    "tag": "2.5–3.2 kΩ → 50 Ω",
    "figTitle": "Scene → pick / SCENE → PICK",
    "figMeta": "4 scenes · 5 picks",
    "lanesAria": "Candidate schemes grouped by use scene",
    "lanes": [
      {
        "label": "Portable / SOTA·POTA",
        "note": "Limited space"
      },
      {
        "label": "Balcony / indoor",
        "note": "High-interference urban"
      },
      {
        "label": "Low-band DX receive",
        "note": "160/80 m · limited space"
      },
      {
        "label": "Field deploy / emergency",
        "note": "Single mast · half-wave dipole variant"
      }
    ],
    "pickReady": "Loadable solver model",
    "figLegend": [
      "Candidate",
      "Loadable .nec template"
    ],
    "figNote": "Candidates are only grouped by scene in the same order as 01; this is not a ranking.",
    "readoutValues": [
      "4",
      "5",
      "2",
      "4"
    ],
    "readoutUnits": [
      "items",
      "",
      "",
      "items"
    ],
    "readoutLabels": [
      "Key concepts",
      "Candidate schemes",
      "Loadable models",
      "Key points for building and using"
    ],
    "readoutSubs": [
      "End-fed · loop · RX · inverted V",
      "Grouped into 4 scene lanes",
      "2/5 with a .nec template",
      "TX side 2 · RX side 2"
    ],
    "shortlistTitle": "01 SHORTLIST",
    "shortlistMeta": "5 kinds · 3 fields + model · 2/5 loadable",
    "shortlistIntro": "Each candidate lists features, best use and solver model; topology icons and P1–P5 are only for scanning, and the model column only distinguishes “loadable” from “no model available”.",
    "shortlistNote": "Topology icons are illustrative only — not to scale, and they do not rename the scheme.",
    "cols": [
      "Candidate",
      "Scheme / topology",
      "Features",
      "Best for",
      "Solver model"
    ],
    "modelReady": "Loadable",
    "modelNone": "No model available",
    "modelNames": [
      "EFHW end-fed half-wave (40 m band)",
      "Inverted V (14 MHz, 120° angle)"
    ],
    "openText": "Open in the solver",
    "openAria": "Open in the solver: ",
    "names": [
      "EFHW end-fed half-wave",
      "Small magnetic loop",
      "Beverage",
      "K9AY loop",
      "Inverted V"
    ],
    "features": [
      "Single-end feed, simple to erect, multiband",
      "Very small size, low noise, extremely narrow bandwidth needing frequent retuning",
      "Very long travelling-wave antenna, strongly directional, low noise",
      "Small loop with switchable direction",
      "Single support mast, half-wave dipole variant"
    ],
    "scenes": [
      "Portable use, SOTA/POTA, limited space",
      "Balcony / indoor, reception in high-interference urban areas",
      "Low-band (160/80 m) DX reception",
      "Low-band reception, limited space",
      "Field deployments, emergency communications"
    ],
    "noteTerms": [
      "EFHW end-fed half-wave",
      "Magnetic loop antenna",
      "Receiving antenna",
      "Inverted V / upright V"
    ],
    "noteTexts": [
      "A half-wavelength of wire fed at one end, presenting about 2.5–3.2 kΩ, which must be matched to 50 Ω through a 49:1 or 64:1 unun. Strictly speaking it is not a balun but an unun; in practice a common-mode choke at the feedline and a short counterpoise are usually needed as well, otherwise RF current returns along the outside of the feedline.",
      "A small-diameter loop with a high-voltage variable capacitor; compact and high-Q, suited to balconies / rooftops and low-noise reception.",
      "Low-noise receiving antennas designed for low-band DX, such as the Beverage and the K9AY loop.",
      "The two arms of the dipole droop (or rise) to form an angle, reducing the space needed for installation. Impedance falls as the angle decreases: about 50 Ω at 120° and about 42 Ω at 90°, clearly below the 73 Ω of a horizontal dipole — which is exactly why an inverted V can be fed directly with 50 Ω coax. The pattern also changes from a figure of eight towards nearly omnidirectional."
    ],
    "noteEns": [
      "END-FED HALF-WAVE",
      "MAG LOOP",
      "RX ONLY",
      "INVERTED V"
    ],
    "noteTags": [
      "End-fed",
      "Small loop",
      "Receive only",
      "Dipole variant"
    ],
    "noteChips": [
      [
        "Not a balun, an unun",
        "Common-mode choke",
        "Short counterpoise"
      ],
      [
        "Compact",
        "High Q",
        "Balcony / rooftop",
        "Low-noise reception"
      ],
      [
        "Low-band DX",
        "Low-noise reception"
      ],
      [
        "Direct 50 Ω coax feed",
        "Pattern: figure-eight → near omnidirectional"
      ]
    ],
    "notesTitle": "02 WHY IT WORKS",
    "notesMeta": "4 items · 4 figures",
    "notesIntro": "Each of the four concepts comes with a figure: EFHW covers end-feed impedance and the unun, the magnetic loop covers high-voltage tuning, receive antennas cover low noise, and the inverted V covers angle and impedance. Figures only extract the numbers from the concept; the full explanation stays in the text.",
    "notesNote": "Figures only extract the numbers from each concept; the EFHW 2.5–3.2 kΩ and 50 Ω differ in order of magnitude and are shown as a chain rather than bars on one scale; the three inverted-V bars only compare resistance values and do not draw an angle curve.",
    "chainAria": "Feed impedance about 2.5 to 3.2 kilohms, matched to 50 ohms through a 49:1 or 64:1 unun",
    "chainLabels": [
      "Feed impedance",
      "unun",
      "Coax"
    ],
    "loopAria": "Sketch of a small-diameter loop with a high-voltage variable capacitor",
    "loopTexts": [
      "Small-diameter loop",
      "+ high-voltage variable capacitor"
    ],
    "rxNames": [
      "Beverage",
      "K9AY loop"
    ],
    "rxTag": "Low-band DX · low-noise reception",
    "barLabels": [
      "90° angle",
      "120° angle",
      "Horizontal dipole"
    ],
    "barsAria": "Impedance comparison: about 42 Ω at 90°, about 50 Ω at 120°, and 73 Ω for a horizontal dipole",
    "tipsTitle": "03 FIELD NOTES",
    "tipsMeta": "4 tips · TX 2 + RX 2",
    "tipsIntro": "Four tips in two groups: F1 / F2 cover TX-side matching and voltage rating, F3 / F4 cover RX-side SNR and low bands.",
    "tipsNote": "Voltage is listed as two tiers only — no continuous curve and no interpolated power levels.",
    "groupTitles": [
      "TX side / TX SIDE",
      "RX side / RX SIDE"
    ],
    "groupMetas": [
      "2 tips · F1–F2",
      "2 tips · F3–F4"
    ],
    "tipTitles": [
      "EFHW unun and far end",
      "Loop capacitor voltage rating",
      "Receive antennas are not tuned for SWR",
      "Prefer a receive antenna on 160/80 m"
    ],
    "tipTags": [
      "Unun match",
      "High voltage",
      "RX side",
      "Low band"
    ],
    "tipTexts": [
      "An EFHW needs a 49:1 or 64:1 unun, and the far end of the wire should be kept away from people and conductive objects.",
      "The voltage across a magnetic loop's tuning capacitor is extremely high: at 100 W it can reach several kilovolts (kV range), a few hundred volts applies only to QRP at a few watts. Allow enough capacitor voltage rating and spacing for the power, and do not touch it while tuning.",
      "A receive antenna carries no transmit current, so it can be separate from the transmit antenna; optimise it for SNR rather than SWR.",
      "For low-band (160/80 m) DX listening, prefer a dedicated receive antenna — it usually beats a transmit antenna with a preamplifier."
    ],
    "tipChips": [
      [
        "49:1 / 64:1",
        "Keep the far end away from people and conductors"
      ],
      [
        "Allow voltage rating and spacing for the power",
        "Do not touch while tuning"
      ],
      [
        "No transmit duty",
        "Can be separate from the TX antenna",
        "Optimise SNR, not SWR"
      ],
      [
        "160/80 m DX listening",
        "Often beats a TX antenna + preamp"
      ]
    ],
    "hvHead": "Capacitor voltage / two tiers",
    "hvFlag": "High voltage",
    "hvQrp": "QRP, a few watts",
    "hvQrpValue": "A few hundred volts",
    "hv100Label": "100 W",
    "hv100Value": "Several kilovolts (kV range)"
  },
  "es": {
    "title": "Temas prácticos de antenas",
    "kicker": "ANTENAS / PRÁCTICA",
    "suffix": "PRACTICAL ANTENNAS",
    "count": "4 conceptos · 5 esquemas · 2 modelos · 27 bloques de texto",
    "subtitle": "Claves para elegir entre EFHW, bucles magnéticos, antenas de recepción y V invertida",
    "scope": "Solo consulta rápida: primero encuentra un candidato por escenario, luego lee las notas de principio y por último revisa las claves de adaptación, tensión y estrategia de recepción. Sin calculadora de selección, lista de compras ni pasos de montaje, y sin consultar datos de dispositivos en línea.",
    "readpathLabel": "RUTA DE LECTURA",
    "readpathAria": "Orden de lectura de la página",
    "readpathItems": [
      "Elegir por escenario",
      "Leer el porqué",
      "Ver claves"
    ],
    "tag": "2.5–3.2 kΩ → 50 Ω",
    "figTitle": "Selector / SCENE → PICK",
    "figMeta": "4 escenarios · 5 candidatos",
    "lanesAria": "Candidatos agrupados por escenario de uso",
    "lanes": [
      {
        "label": "Portátil / SOTA·POTA",
        "note": "Espacio limitado"
      },
      {
        "label": "Balcón / interior",
        "note": "Urbano con mucha interferencia"
      },
      {
        "label": "Recepción DX en bandas bajas",
        "note": "160/80 m · espacio limitado"
      },
      {
        "label": "Campo / emergencia",
        "note": "Un solo mástil · variante de dipolo de media onda"
      }
    ],
    "pickReady": "Modelo del solucionador cargable",
    "figLegend": [
      "Candidato",
      "Plantilla .nec cargable"
    ],
    "figNote": "Los candidatos solo se agrupan por escenario en el mismo orden que 01; no es una clasificación.",
    "readoutValues": [
      "4",
      "5",
      "2",
      "4"
    ],
    "readoutUnits": [
      "entradas",
      "",
      "",
      "entradas"
    ],
    "readoutLabels": [
      "Conceptos clave",
      "Candidatos",
      "Modelos cargables",
      "Puntos clave de construcción y uso"
    ],
    "readoutSubs": [
      "Extremo · bucle · RX · V invertida",
      "Agrupados en 4 carriles de escenario",
      "2/5 con plantilla .nec",
      "TX 2 · RX 2"
    ],
    "shortlistTitle": "01 LISTA CORTA",
    "shortlistMeta": "5 clases · 3 campos + modelo · 2/5 cargables",
    "shortlistIntro": "Cada candidato muestra características, uso recomendado y modelo del solucionador; los iconos de topología y P1–P5 solo sirven para ojear, y la columna de modelo solo distingue «cargable» de «sin modelo disponible».",
    "shortlistNote": "Los iconos de topología son solo ilustrativos: no están a escala ni renombran el esquema.",
    "cols": [
      "Candidato",
      "Esquema / topología",
      "Características",
      "Uso recomendado",
      "Modelo del solucionador"
    ],
    "modelReady": "Cargable",
    "modelNone": "Sin modelo disponible",
    "modelNames": [
      "EFHW de media onda alimentada por el extremo (banda de 40 m)",
      "V invertida (14 MHz, ángulo de 120°)"
    ],
    "openText": "Abrir en el solucionador",
    "openAria": "Abrir en el solucionador: ",
    "names": [
      "EFHW de media onda alimentada por el extremo",
      "Bucle magnético pequeño",
      "Beverage",
      "K9AY loop",
      "V invertida"
    ],
    "features": [
      "Alimentación por un extremo, montaje sencillo y multibanda",
      "Tamaño mínimo, bajo ruido y ancho de banda muy estrecho que exige reajustes frecuentes",
      "Antena de onda viajera muy larga, muy direccional y de bajo ruido",
      "Bucle pequeño de dirección conmutable",
      "Un solo mástil de soporte; variante del dipolo de media onda"
    ],
    "scenes": [
      "Portátil, SOTA/POTA y espacios reducidos",
      "Balcón / interior y recepción urbana con mucha interferencia",
      "Recepción DX en bandas bajas (160/80 m)",
      "Recepción en bandas bajas y espacios reducidos",
      "Instalación en campo y comunicaciones de emergencia"
    ],
    "noteTerms": [
      "EFHW de media onda alimentada por el extremo",
      "Antena de bucle magnético",
      "Antena de recepción",
      "V invertida / V normal"
    ],
    "noteTexts": [
      "Un hilo de media longitud de onda alimentado por un extremo, con unos 2,5–3,2 kΩ, que debe adaptarse a 50 Ω mediante un unun 49:1 o 64:1. En rigor no es un balún sino un unun; en la práctica suele necesitarse además un choque de modo común en la línea y un contrapeso corto, de lo contrario la corriente de RF vuelve por el exterior de la línea.",
      "Bucle de pequeño diámetro con condensador variable de alta tensión; compacta y de Q elevado, adecuada para balcones / azoteas y recepción de bajo ruido.",
      "Antenas de recepción de bajo ruido diseñadas para DX en bandas bajas, como la Beverage y el bucle K9AY.",
      "Los dos brazos del dipolo se inclinan hacia abajo (o hacia arriba) formando un ángulo, lo que reduce el espacio necesario. La impedancia baja al reducirse el ángulo: unos 50 Ω a 120° y unos 42 Ω a 90°, claramente por debajo de los 73 Ω del dipolo horizontal — que es justamente por lo que la V invertida puede alimentarse directamente con coaxial de 50 Ω. El diagrama también pasa de un ocho a casi omnidireccional."
    ],
    "noteEns": [
      "END-FED HALF-WAVE",
      "MAG LOOP",
      "RX ONLY",
      "INVERTED V"
    ],
    "noteTags": [
      "Extremo",
      "Bucle",
      "Solo recepción",
      "Variante de dipolo"
    ],
    "noteChips": [
      [
        "No es un balún, es un unun",
        "Choque de modo común",
        "Contrapeso corto"
      ],
      [
        "Compacta",
        "Q elevado",
        "Balcón / azotea",
        "Recepción de bajo ruido"
      ],
      [
        "DX en bandas bajas",
        "Recepción de bajo ruido"
      ],
      [
        "Alimentación directa con coaxial de 50 Ω",
        "Diagrama: ocho → casi omnidireccional"
      ]
    ],
    "notesTitle": "02 POR QUÉ FUNCIONA",
    "notesMeta": "4 entradas · 4 figuras",
    "notesIntro": "Cada uno de los cuatro conceptos incluye una figura: la EFHW explica la impedancia de alimentación por el extremo y el unun, el bucle magnético la sintonía de alta tensión, las antenas de recepción el bajo ruido y la V invertida el ángulo y la impedancia. Las figuras solo extraen los números del concepto; la explicación completa está en el texto.",
    "notesNote": "Las figuras solo extraen los números de cada concepto; los 2,5–3,2 kΩ y 50 Ω de la EFHW son de distinto orden de magnitud y se muestran como cadena en lugar de barras en la misma escala; las tres barras de la V invertida solo comparan valores de resistencia y no trazan una curva de ángulo.",
    "chainAria": "Impedancia de alimentación de unos 2,5 a 3,2 kilohmios, adaptada a 50 ohmios mediante un unun 49:1 o 64:1",
    "chainLabels": [
      "Impedancia de alimentación",
      "unun",
      "Coaxial"
    ],
    "loopAria": "Esquema de un bucle de pequeño diámetro con condensador variable de alta tensión",
    "loopTexts": [
      "Bucle de pequeño diámetro",
      "+ condensador variable de alta tensión"
    ],
    "rxNames": [
      "Beverage",
      "K9AY loop"
    ],
    "rxTag": "DX en bandas bajas · recepción de bajo ruido",
    "barLabels": [
      "Ángulo de 90°",
      "Ángulo de 120°",
      "Dipolo horizontal"
    ],
    "barsAria": "Comparación de impedancia: unos 42 Ω a 90°, unos 50 Ω a 120° y 73 Ω para un dipolo horizontal",
    "tipsTitle": "03 NOTAS DE CAMPO",
    "tipsMeta": "4 claves · TX 2 + RX 2",
    "tipsIntro": "Cuatro claves en dos grupos: F1 / F2 tratan la adaptación y la tensión en el lado transmisor, F3 / F4 la SNR y las bandas bajas en el lado receptor.",
    "tipsNote": "La tensión solo se da en dos niveles: sin curva continua ni potencias intermedias calculadas.",
    "groupTitles": [
      "Lado TX / TX SIDE",
      "Lado RX / RX SIDE"
    ],
    "groupMetas": [
      "2 claves · F1–F2",
      "2 claves · F3–F4"
    ],
    "tipTitles": [
      "Unun y extremo lejano de la EFHW",
      "Tensión del condensador del bucle",
      "Las antenas de recepción no se optimizan por ROE",
      "Prioriza una antena de recepción en 160/80 m"
    ],
    "tipTags": [
      "Adaptación unun",
      "Alta tensión",
      "Lado RX",
      "Banda baja"
    ],
    "tipTexts": [
      "La EFHW necesita un unun 49:1 o 64:1, y el extremo alejado del hilo debe mantenerse apartado de personas y objetos conductores.",
      "La tensión en el condensador de sintonía de un bucle magnético es altísima: a 100 W puede alcanzar varios kilovolts (orden de kV), unos cientos de voltios solo valen para QRP de pocos vatios. Deje margen suficiente de tensión y separación según la potencia, y no lo toque al sintonizar.",
      "Una antena de recepción no transporta corriente de transmisión, por lo que puede estar separada de la de transmisión; optimícela para la SNR, no para la ROE.",
      "Para escuchar DX en bandas bajas (160/80 m), dé prioridad a una antena de recepción específica: suele superar a la antena de transmisión con preamplificador."
    ],
    "tipChips": [
      [
        "49:1 / 64:1",
        "Mantén el extremo lejano lejos de personas y objetos conductores"
      ],
      [
        "Deja margen de tensión y separación según la potencia",
        "No lo toques al sintonizar"
      ],
      [
        "No transmite",
        "Puede separarse de la antena de transmisión",
        "Optimizar la SNR, no la ROE"
      ],
      [
        "Escucha DX en 160/80 m",
        "A menudo supera a la antena emisora + preamplificador"
      ]
    ],
    "hvHead": "Tensión en el condensador / dos niveles",
    "hvFlag": "Alta tensión",
    "hvQrp": "QRP, pocos vatios",
    "hvQrpValue": "Unos cientos de voltios",
    "hv100Label": "100 W",
    "hv100Value": "Varios kilovoltios (orden de kV)"
  }
} as const;

type Locale = keyof typeof COPY;

const ROWS = [
  { no: "P1", key: "efhw", tone: "accent", glyph: "efhw", en: "EFHW", template: "efhw-40m", model: 0 },
  { no: "P2", key: "loop", tone: "blue", glyph: "loop", en: "MAG LOOP", template: "", model: -1 },
  { no: "P3", key: "beverage", tone: "green", glyph: "beverage", en: "BEVERAGE", template: "", model: -1 },
  { no: "P4", key: "k9ay", tone: "gold", glyph: "k9ay", en: "K9AY", template: "", model: -1 },
  { no: "P5", key: "invv", tone: "accent", glyph: "invv", en: "INVERTED V", template: "inverted-v-14mhz", model: 1 },
];

const NOTE_KEYS = ["efhw", "loop", "receive", "invv"];
const NOTE_TONES = ["accent", "blue", "green", "gold"];
const TIP_TONES = ["accent", "blue", "green", "gold"];

async function openPage(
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
  await page.goto("/practical-antennas");
  await expect(page.locator(".md-pt-page")).toBeVisible();
  await expect(page.locator(".md-pt-row").first()).toBeVisible();
  await expect(page.locator(".md-pt-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-pt-row .md-pt-id-text b").first().textContent(), {
        message: `${locale} 候选名译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-pt-notes", "#md-pt-tips"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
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

test("现代风实用天线专题：页头选型盘、读数、候选盘、原理注记与要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 读法 / 范围说明 / 领域标签 / 场景选型盘。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-pt-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-pt-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
  ]);
  await expect(page.locator(".md-pt-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-pt-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const readpath = document.querySelector(".md-readpath")!.getBoundingClientRect();
    const scope = document.querySelector(".md-pt-scope")!.getBoundingClientRect();
    const side = document.querySelector(".md-pt-head-side")!.getBoundingClientRect();
    return {
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
    };
  });
  expect(headOrder.scopeTop, "读法索引排在范围说明之前").toBeGreaterThanOrEqual(
    headOrder.readpathBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（标签 + 选型盘）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );
  const tag = page.locator(".md-domain-tag");
  await expect(tag).toHaveText(copy.tag);
  await expect(tag).toHaveCSS("text-transform", "none");

  // 选型盘：4 条车道 → 5 个候选，EFHW 与倒 V 是实心点。
  await expect(page.locator(".md-pt-figure-head span")).toHaveText([
    copy.figTitle,
    copy.figMeta,
  ]);
  await expect(page.locator(".md-pt-lanes")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-pt-lanes")).toHaveAttribute("aria-label", copy.lanesAria);
  await expect(page.locator(".md-pt-lane")).toHaveCount(4);
  await expect(page.locator(".md-pt-lane[role='listitem']")).toHaveCount(4);
  await expect(page.locator(".md-pt-lane-scene b")).toHaveText(
    copy.lanes.map((lane) => lane.label),
  );
  await expect(page.locator(".md-pt-lane-scene i")).toHaveText(
    copy.lanes.map((lane) => lane.note),
  );
  await expect(page.locator(".md-pt-lane").nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(page.locator(".md-pt-lane").nth(1)).toHaveAttribute("data-tone", "blue");
  await expect(page.locator(".md-pt-lane").nth(2)).toHaveAttribute("data-tone", "green");
  await expect(page.locator(".md-pt-lane").nth(3)).toHaveAttribute("data-tone", "gold");
  await expect(page.locator(".md-pt-lane .md-pt-lane-link")).toHaveCount(4);
  await expect(page.locator(".md-pt-lane .md-pt-lane-link").first()).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  const picks = page.locator(".md-pt-lane .md-pt-pick");
  await expect(picks).toHaveCount(5);
  await expect(page.locator(".md-pt-pick[data-ready='1']")).toHaveCount(2);
  const lanePickNames = await picks.evaluateAll((els) =>
    els.map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim()),
  );
  expect(lanePickNames).toEqual([
    `${copy.names[0]} ${copy.pickReady}`,
    copy.names[1],
    copy.names[2],
    copy.names[3],
    `${copy.names[4]} ${copy.pickReady}`,
  ]);
  await expect(page.locator(".md-pt-figure-legend")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-pt-figure-legend span")).toHaveText([...copy.figLegend]);
  await expect(page.locator(".md-pt-figure-note")).toHaveText(copy.figNote);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 候选盘：5 行矩阵、模型状态与两个「在求解器中打开」入口。
  const shortlist = page.locator("#md-pt-shortlist");
  await expect(shortlist.locator(".md-panel-head-title")).toHaveText(copy.shortlistTitle);
  await expect(shortlist.locator(".md-panel-head-meta")).toHaveText(copy.shortlistMeta);
  await expect(shortlist.locator(".md-pt-intro")).toHaveText(copy.shortlistIntro);
  await expect(shortlist.locator(".md-panel-foot")).toHaveText(copy.shortlistNote);
  const matrix = shortlist.locator(".md-pt-matrix");
  await expect(matrix).toHaveAttribute("role", "table");
  await expect(matrix).toHaveAttribute("aria-label", "天线对比");
  await expect(matrix.locator(".md-pt-mhead")).toHaveAttribute("role", "row");
  await expect(matrix.locator(".md-pt-mhead [role='columnheader']")).toHaveText([...copy.cols]);
  await expect(matrix.locator(".md-pt-row")).toHaveCount(5);
  await expect(matrix.locator(".md-pt-row[role='row']")).toHaveCount(5);
  for (const [index, row] of ROWS.entries()) {
    const rowEl = page.locator(`#md-pt-row-${row.key}`);
    await expect(rowEl).toHaveCount(1);
    await expect(rowEl).toHaveAttribute("data-tone", row.tone);
    await expect(rowEl.locator(".md-pt-no span")).toHaveText(row.no);
    await expect(rowEl.locator(".md-pt-glyph-svg")).toHaveAttribute("viewBox", "0 0 64 44");
    await expect(rowEl.locator(".md-pt-glyph-svg")).toHaveAttribute("aria-hidden", "true");
    await expect(rowEl.locator(".md-pt-id-text b")).toHaveText(copy.names[index]);
    await expect(rowEl.locator(".md-pt-id-text i")).toHaveText(row.en);
    await expect(rowEl.locator(".md-pt-cell p").nth(0)).toHaveText(copy.features[index]);
    await expect(rowEl.locator(".md-pt-cell p").nth(1)).toHaveText(copy.scenes[index]);
    await expect(rowEl.locator(".md-pt-cell-label")).toHaveText([
      "特点",
      "适用场景",
      "求解器模型",
    ]);
    const state = rowEl.locator(".md-pt-model-state");
    if (row.model >= 0) {
      await expect(state).toHaveAttribute("data-state", "ready");
      await expect(state).toHaveText(copy.modelReady);
      await expect(rowEl.locator(".md-pt-template")).toHaveText(row.template);
      const link = rowEl.locator(".md-pt-open");
      await expect(link).toHaveAttribute("href", "/nec");
      await expect(link).toContainText(copy.openText);
      await expect(link).toHaveAttribute(
        "aria-label",
        `${copy.openAria}${copy.modelNames[row.model]}`,
      );
      await expect(rowEl.locator(".md-pt-model-dash")).toHaveCount(0);
    } else {
      await expect(state).toHaveAttribute("data-state", "none");
      await expect(state).toHaveText(copy.modelNone);
      await expect(rowEl.locator(".md-pt-template")).toHaveCount(0);
      await expect(rowEl.locator(".md-pt-open")).toHaveCount(0);
      await expect(rowEl.locator(".md-pt-model-dash")).toHaveText("—");
      await expect(rowEl.locator(".md-pt-model-dash")).toHaveAttribute("aria-hidden", "true");
    }
  }
  // 色相只染线 / 文字：P1 / P2 / P3 / P4 的编号取各自 -ink 档。
  const toneTokens: [string, string][] = [
    ["accent", "--md-accent-ink"],
    ["blue", "--md-blue-ink"],
    ["green", "--md-green-ink"],
    ["gold", "--md-gold-ink"],
  ];
  for (const [tone, token] of toneTokens) {
    await expect(
      page.locator(`.md-pt-row[data-tone='${tone}'] .md-pt-no span`).first(),
    ).toHaveCSS("color", await tokenColor(page, token));
  }

  // 02 原理注记：4 张卡 + 链路 / 小环 / 接收 / 阻抗条。
  await revealAll(page);
  const notes = page.locator("#md-pt-notes");
  await expect(notes.locator(".md-panel-head-title")).toHaveText(copy.notesTitle);
  await expect(notes.locator(".md-panel-head-meta")).toHaveText(copy.notesMeta);
  await expect(notes.locator(".md-pt-intro")).toHaveText(copy.notesIntro);
  await expect(notes.locator(".md-panel-foot")).toHaveText(copy.notesNote);
  await expect(notes.locator(".md-pt-note")).toHaveCount(4);
  for (const [index, key] of NOTE_KEYS.entries()) {
    const card = page.locator(`#md-pt-note-${key}`);
    await expect(card).toHaveAttribute("data-tone", NOTE_TONES[index]);
    await expect(card).toHaveAttribute("aria-labelledby", `md-pt-note-${key}-title`);
    await expect(card.locator(".md-pt-note-no")).toHaveText(`N${index + 1}`);
    await expect(card.locator(".md-pt-note-id h3")).toHaveText(copy.noteTerms[index]);
    await expect(card.locator(".md-pt-note-id h3")).toHaveAttribute(
      "id",
      `md-pt-note-${key}-title`,
    );
    await expect(card.locator(".md-pt-note-en")).toHaveText(copy.noteEns[index]);
    await expect(card.locator(".md-pt-note-tag")).toHaveText(copy.noteTags[index]);
    await expect(card.locator(".md-pt-note-text")).toHaveText(copy.noteTexts[index]);
  }

  // N1 EFHW 链路。
  const efhw = page.locator("#md-pt-note-efhw");
  const chain = efhw.locator(".md-pt-chain");
  await expect(chain).toHaveAttribute("role", "img");
  await expect(chain).toHaveAttribute("aria-label", copy.chainAria);
  await expect(chain.locator(".md-pt-chain-node")).toHaveCount(3);
  await expect(chain.locator(".md-pt-chain-node i")).toHaveText([...copy.chainLabels]);
  await expect(chain.locator(".md-pt-chain-node b")).toHaveText([
    "2.5–3.2 kΩ",
    "49:1 / 64:1",
    "50 Ω",
  ]);
  await expect(chain.locator(".md-pt-chain-node").nth(1)).toHaveAttribute("data-emphasis", "1");
  await expect(chain.locator(".md-pt-chain-arrow")).toHaveCount(2);
  await expect(efhw.locator(".md-pt-note-chips span")).toHaveText([...copy.noteChips[0]]);

  // N2 磁环示意。
  const loop = page.locator("#md-pt-note-loop");
  const loopfig = loop.locator(".md-pt-loopfig");
  await expect(loopfig).toHaveAttribute("role", "img");
  await expect(loopfig).toHaveAttribute("aria-label", copy.loopAria);
  await expect(loopfig.locator(".md-pt-loop-svg")).toHaveAttribute("viewBox", "0 0 96 64");
  await expect(loopfig.locator(".md-pt-loop-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(loopfig.locator(".md-pt-loop-text b")).toHaveText(copy.loopTexts[0]);
  await expect(loopfig.locator(".md-pt-loop-text i")).toHaveText(copy.loopTexts[1]);
  await expect(loop.locator(".md-pt-note-chips span")).toHaveText([...copy.noteChips[1]]);

  // N3 接收天线。
  const rxCard = page.locator("#md-pt-note-receive");
  await expect(rxCard.locator(".md-pt-rx-glyphs span")).toHaveCount(2);
  await expect(rxCard.locator(".md-pt-rx-glyphs svg")).toHaveCount(2);
  await expect(rxCard.locator(".md-pt-rx-glyphs svg").first()).toHaveAttribute("aria-hidden", "true");
  await expect(rxCard.locator(".md-pt-rx-name")).toHaveText([...copy.rxNames]);
  await expect(rxCard.locator(".md-pt-rx-tag")).toHaveText(copy.rxTag);
  await expect(rxCard.locator(".md-pt-note-chips span")).toHaveText([...copy.noteChips[2]]);

  // N4 倒 V 阻抗条：42 / 50 / 73 Ω 的线性比例。
  const invv = page.locator("#md-pt-note-invv");
  const bars = invv.locator(".md-pt-bars");
  await expect(bars).toHaveAttribute("role", "img");
  await expect(bars).toHaveAttribute("aria-label", copy.barsAria);
  await expect(bars.locator(".md-pt-bar")).toHaveCount(3);
  await expect(bars.locator(".md-pt-bar span")).toHaveText([...copy.barLabels]);
  await expect(bars.locator(".md-pt-bar").nth(0).locator("i b")).toHaveAttribute(
    "style",
    "width:57.5%",
  );
  await expect(bars.locator(".md-pt-bar").nth(1).locator("i b")).toHaveAttribute(
    "style",
    "width:68.5%",
  );
  await expect(bars.locator(".md-pt-bar").nth(2).locator("i b")).toHaveAttribute(
    "style",
    "width:100%",
  );
  await expect(bars.locator(".md-pt-bar em")).toHaveText(["≈ 42 Ω", "≈ 50 Ω", "73 Ω"]);
  await expect(bars.locator(".md-pt-bar").nth(2)).toHaveAttribute("data-muted", "1");
  await expect(invv.locator(".md-pt-note-chips span")).toHaveText([...copy.noteChips[3]]);

  // 03 要点：发射侧 2 + 接收侧 2，F2 两档电压。
  const tips = page.locator("#md-pt-tips");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(copy.tipsTitle);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(copy.tipsMeta);
  await expect(tips.locator(".md-pt-intro")).toHaveText(copy.tipsIntro);
  await expect(tips.locator(".md-panel-foot")).toHaveText(copy.tipsNote);
  const cols = tips.locator(".md-pt-fcol");
  await expect(cols).toHaveCount(2);
  await expect(cols.nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(cols.nth(1)).toHaveAttribute("data-tone", "green");
  for (const [index, col] of [0, 1].entries()) {
    await expect(cols.nth(index).locator(".md-pt-fgroup-head span")).toHaveText([
      copy.groupTitles[index],
      copy.groupMetas[index],
    ]);
  }
  await expect(tips.locator(".md-pt-tip")).toHaveCount(4);
  for (const [index, tone] of TIP_TONES.entries()) {
    const tip = tips.locator(".md-pt-tip").nth(index);
    await expect(tip).toHaveAttribute("data-tone", tone);
    await expect(tip.locator(".md-pt-tip-no")).toHaveText(`F${index + 1}`);
    await expect(tip.locator(".md-pt-tip-tag")).toHaveText(copy.tipTags[index]);
    await expect(tip.locator("h3")).toHaveText(copy.tipTitles[index]);
    await expect(tip.locator(".md-pt-tip-text")).toHaveText(copy.tipTexts[index]);
    await expect(tip.locator(".md-pt-note-chips span")).toHaveText([...copy.tipChips[index]]);
  }
  await expect(tips.locator(".md-pt-tip").nth(0).locator(".md-pt-link-chip")).toHaveText([
    copy.names[0],
  ]);
  await expect(tips.locator(".md-pt-tip").nth(1).locator(".md-pt-link-chip")).toHaveText([
    copy.names[1],
  ]);
  await expect(tips.locator(".md-pt-tip").nth(2).locator(".md-pt-link-chip")).toHaveText([
    copy.names[2],
    copy.names[3],
  ]);
  await expect(tips.locator(".md-pt-tip").nth(3).locator(".md-pt-link-chip")).toHaveText([
    copy.names[2],
    copy.names[3],
  ]);
  const hv = tips.locator(".md-pt-tip").nth(1).locator(".md-pt-hv");
  await expect(hv.locator(".md-pt-hv-head span")).toHaveText([copy.hvHead, copy.hvFlag]);
  await expect(hv.locator(".md-pt-hv-row").nth(0).locator("span")).toHaveText(copy.hvQrp);
  await expect(hv.locator(".md-pt-hv-row").nth(0).locator("b")).toHaveText(copy.hvQrpValue);
  await expect(hv.locator(".md-pt-hv-row").nth(1).locator("span")).toHaveText(copy.hv100Label);
  await expect(hv.locator(".md-pt-hv-row").nth(1).locator("b")).toHaveText(copy.hv100Value);
  await expect(hv.locator(".md-pt-hv-row").nth(1)).toHaveAttribute("data-strong", "1");
  await expect(hv.locator(".md-pt-hv-row").nth(0)).not.toHaveAttribute("data-strong", /.*/);

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注 / 页尾面板都不出现。
  const pageText = await page.locator(".md-pt-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "逐字照录",
    "原文顺序",
    "呈现派生",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不写 URL",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-pt-page")).not.toContainText("{}");
  await expect(page.locator(".md-pt-page")).not.toContainText("undefined");
  await expect(page.locator(".md-pt-page h1")).toHaveCount(1);
  await expect(page.locator(".md-pt-page h2")).toHaveCount(3);
  await expect(page.locator(".md-pt-page h3")).toHaveCount(8);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
  // 章节号由 `read` 签名的 CSS 生成，文字断言捕获不到：面板标题自带 01 / 02 / 03。
  const panelTitles = page.locator(".md-pt-page h2.md-panel-head-title");
  await expect(panelTitles).toHaveCount(3);
  expect(
    await panelTitles.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none"]);
  const open = page.locator("#md-pt-row-efhw .md-pt-open");
  await open.hover();
  const openHover = await open.evaluate((el) => {
    const style = getComputedStyle(el);
    return { backgroundImage: style.backgroundImage, backgroundSize: style.backgroundSize };
  });
  expect(openHover.backgroundImage, "求解器入口悬停不应出现阅读签名下划线擦出").toBe("none");
});

test("现代风实用天线专题：从候选盘把 .nec 模板交接进求解器（一次性写入并取走）", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);
  await page.locator("#md-pt-row-invv .md-pt-open").click();
  await expect(page).toHaveURL(/\/nec/);
  await expect(page.getByText(/已加载方案库模板：倒 V/)).toBeVisible();
  const left = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.toLowerCase().includes("nec")),
  );
  expect(left).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风实用天线专题：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPage(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-pt-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-pt-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-pt-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-pt-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
    ]);
    await expect(page.locator(".md-domain-tag")).toHaveText(copy.tag);
    await expect(page.locator(".md-pt-figure-head span")).toHaveText([
      copy.figTitle,
      copy.figMeta,
    ]);
    await expect(page.locator(".md-pt-lane-scene b")).toHaveText(
      copy.lanes.map((lane) => lane.label),
    );
    await expect(page.locator(".md-pt-lane-scene i")).toHaveText(
      copy.lanes.map((lane) => lane.note),
    );
    await expect(page.locator(".md-pt-figure-legend span")).toHaveText([...copy.figLegend]);
    await expect(page.locator(".md-pt-figure-note")).toHaveText(copy.figNote);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-pt-shortlist .md-panel-head-title")).toHaveText(
      copy.shortlistTitle,
    );
    await expect(page.locator("#md-pt-shortlist .md-panel-head-meta")).toHaveText(
      copy.shortlistMeta,
    );
    await expect(page.locator("#md-pt-shortlist .md-panel-foot")).toHaveText(copy.shortlistNote);
    await expect(page.locator(".md-pt-mhead [role='columnheader']")).toHaveText([...copy.cols]);
    await expect(page.locator(".md-pt-row .md-pt-id-text b")).toHaveText([...copy.names]);
    await expect(page.locator(".md-pt-row .md-pt-cell p").nth(0)).toHaveText(copy.features[0]);
    await expect(page.locator(".md-pt-row .md-pt-cell p").nth(1)).toHaveText(copy.scenes[0]);

    await revealAll(page);
    await expect(page.locator("#md-pt-notes .md-panel-head-title")).toHaveText(copy.notesTitle);
    await expect(page.locator("#md-pt-notes .md-panel-head-meta")).toHaveText(copy.notesMeta);
    await expect(page.locator("#md-pt-notes .md-pt-intro")).toHaveText(copy.notesIntro);
    await expect(page.locator("#md-pt-notes .md-panel-foot")).toHaveText(copy.notesNote);
    await expect(page.locator(".md-pt-note-id h3")).toHaveText([...copy.noteTerms]);
    await expect(page.locator(".md-pt-note-en")).toHaveText([...copy.noteEns]);
    await expect(page.locator(".md-pt-note-tag")).toHaveText([...copy.noteTags]);
    await expect(page.locator("#md-pt-notes .md-pt-note-text").nth(0)).toHaveText(
      copy.noteTexts[0],
    );
    await expect(page.locator("#md-pt-tips .md-panel-head-title")).toHaveText(copy.tipsTitle);
    await expect(page.locator("#md-pt-tips .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator("#md-pt-tips .md-pt-intro")).toHaveText(copy.tipsIntro);
    await expect(page.locator("#md-pt-tips .md-panel-foot")).toHaveText(copy.tipsNote);
    await expect(page.locator(".md-pt-fgroup-head span")).toHaveText([
      copy.groupTitles[0],
      copy.groupMetas[0],
      copy.groupTitles[1],
      copy.groupMetas[1],
    ]);
    await expect(page.locator(".md-pt-tip h3")).toHaveText([...copy.tipTitles]);
    await expect(page.locator(".md-pt-tip-tag")).toHaveText([...copy.tipTags]);
    await expect(page.locator(".md-pt-tip-text").nth(0)).toHaveText(copy.tipTexts[0]);

    if (locale !== "zh") {
      const text = await page.locator(".md-pt-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      // 设计期说明（来源 / 派生 / 契约 / 外壳 / 签名徽标）在三语里都不出现。
      const lowered = text.toLowerCase();
      for (const forbidden of [
        "verbatim",
        "core",
        "static",
        "sig ·",
        "data contract",
        "layout state",
        "family reference",
        "derived from",
        "source order",
        "route shell",
        "url",
      ]) {
        expect(
          lowered,
          `${locale} 页面不应出现设计期说明「${forbidden}」`,
        ).not.toContain(forbidden);
      }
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
            ".md-pt-scope, .md-pt-scope-text, .md-pt-count, .md-pt-figure-head span, .md-pt-lane-scene b, .md-pt-lane-scene i, .md-pt-pick, .md-pt-figure-legend span, .md-pt-figure-note, .md-readout-band-label, .md-readout-band i, .md-pt-intro, .md-panel-foot, .md-panel-head-meta, .md-panel-head-title, .md-pt-id-text b, .md-pt-cell p, .md-pt-cell-label, .md-pt-model-state, .md-pt-open, .md-pt-note-id h3, .md-pt-note-tag, .md-pt-note-text, .md-pt-chain-node, .md-pt-loop-text b, .md-pt-loop-text i, .md-pt-rx-tag, .md-pt-note-chips span, .md-pt-bar span, .md-pt-fgroup-head span, .md-pt-tip-tag, .md-pt-tip h3, .md-pt-tip-text, .md-pt-hv-head, .md-pt-hv-flag, .md-pt-hv-row span, .md-pt-hv-row b, .md-pt-link-chip",
          ),
        );
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-pt-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = q(".md-readpath").getBoundingClientRect();
        const scope = q(".md-pt-scope").getBoundingClientRect();
        const figure = q(".md-pt-figure").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          rowCols: cols(".md-pt-row"),
          mheadDisplay: cs(".md-pt-mhead").display,
          notesCols: cols(".md-pt-notes-grid"),
          fieldCols: cols(".md-pt-field-grid"),
          readoutCols: cols(".md-readout-band"),
          laneCols: cols(".md-pt-lane"),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          scopeBottom: Math.round(scope.bottom),
          figureW: figure.width,
          titleSize: cs(".md-pt-page .md-article-title").fontSize,
          modelDisplay: cs(".md-pt-model").display,
          modelCols:
            cs(".md-pt-model").display === "grid"
              ? getComputedStyle(q(".md-pt-model")).gridTemplateColumns.split(" ").length
              : 0,
          panelPadding: cs(".md-pt-shortlist .md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-pt-shortlist .md-panel-head-title"), "::before")
            .content,
          columnGap: cs(".md-page-head").columnGap,
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.rowCols, `${tag} 候选行网格`).toBe(width >= 1024 ? 5 : 2);
      expect(layout.mheadDisplay, `${tag} 候选表头`).toBe(width >= 1024 ? "grid" : "none");
      expect(layout.notesCols, `${tag} 注记列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.fieldCols, `${tag} 要点列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.laneCols, `${tag} 车道列数`).toBe(3);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.modelDisplay, `${tag} 模型格布局`).toBe(width >= 1024 ? "flex" : "grid");
      if (width < 1024) {
        expect(layout.modelCols, `${tag} 模型格列数`).toBe(3);
      }
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      if (width >= 1024) {
        expect(layout.columnGap, `${tag} 页头栏距`).toBe("20px");
      }
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(340);
        expect(layout.figureW, `${tag} 选型盘宽`).toBeCloseTo(340, 0);
      } else {
        // <1024 右栏落到页头下方铺满整宽，选型盘随栏宽，排在读法 / 范围说明之后。
        expect(layout.figureW, `${tag} 选型盘整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 选型盘排在范围说明之后`).toBeGreaterThanOrEqual(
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

test("现代风实用天线专题：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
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
      ".md-pt-page .md-page-head",
      "#md-pt-shortlist .md-pt-row",
      "#md-pt-notes .md-pt-note",
      "#md-pt-tips .md-pt-tip",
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
            root.querySelectorAll<HTMLElement>(".md-pt-page > [aria-hidden='true']"),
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
      link.href = "/practical-antennas";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、候选盘、原理注记与要点都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "候选盘应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "原理注记不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[3], "要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[2], "原理注记与要点不应合并挂载").not.toBe(batches[3]);
  expect(placeholders).toHaveLength(2);
  expect(placeholders[0], "原理注记首帧应有占位").toBe(592);
  expect(placeholders[1], "要点首帧应有占位").toBe(480);
  // 占位取三语全宽度最低实高下限：37rem ≤ 604px、30rem ≤ 495px。
  await expect(page.locator("#md-pt-notes")).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator("#md-pt-tips")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() => ({
      notes: document.getElementById("md-pt-notes")!.offsetHeight,
      tips: document.getElementById("md-pt-tips")!.offsetHeight,
    }));
    expect(heights.notes, `@ ${width} 原理注记挂载后不应收缩`).toBeGreaterThanOrEqual(
      placeholders[0],
    );
    expect(heights.tips, `@ ${width} 要点挂载后不应收缩`).toBeGreaterThanOrEqual(
      placeholders[1],
    );
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风实用天线专题：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPage(page, { theme, locale });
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

test("像素风实用天线专题：保留旧版页头、核心概念、五列对比表与要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/practical-antennas");
  const table = page.getByRole("table", { name: "天线对比", exact: true });
  await expect(table).toBeVisible();
  await expect(table.getByRole("row")).toHaveCount(6);
  await expect(page.locator(".md-pt-page")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "在求解器中打开" })).toHaveCount(2);
  await expect(page.locator('span[role="tooltip"]', { hasText: "暂无可用模型" })).toHaveCount(3);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("一根半波长导线");
  expect(mainText).toContain("制作与使用要点");
});
