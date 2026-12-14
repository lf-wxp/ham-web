/* S9 CONSOLE · s9/src/pages/choro.js · DXCC 世界地图（/dxcc-map）页面级板
   功能基线：crates/app/src/pages/dxcc_map.rs + pages/map/{map_view,dxcc_overlay,choropleth_overlay}.rs
   + crates/core/src/{dxcc,award_progress}.rs + data/dxcc.txt + public/dxcc-entities.bin。
   页面能力：统计口径（全部 / 台站 / 操作员）、波段切换、已通联 / 已确认 / 未通联三态着色、
   340 个实体的地图（174 边界 + 166 中心点）、地图拖拽 / 缩放 / 重置 / 悬停、
   点实体读详情（名称 / 英文名 / DXCC 编号 / 前缀 / 大洲 / 已通联波段 / 已确认）、
   在日志中查看、关闭详情、加载失败。页尾没有相关主题与自测。
   版面：页头 → 奖状台（口径 / 三项读数 + 进度条 / 波段台 / 地图 + 实体读数）→ 页尾 0 块
        → 状态矩阵 / 数据契约 / 族级参考。
   数据：设计板用一份确定性「示例日志快照」派生三态与读数，不复制真实用户日志；
   实体表与边界复用 pg_zone_map.js 的编译期快照（340 实体 / 174 边界），
   所有读数由快照派生，不写死业务数字。真实口径见
   docs/design/modern/s9-dxcc-map-page-redesign.md。 */

/* 日志里出现过的波段：与 core::log_stats::BAND_ORDER 同序；本板示例含 11 个波段。 */
S9.DXCC_BANDS = ['160m', '80m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m'];

/* 各波段的示例出现概率：低频与 20m / 15m 更常见，VHF 更少。
   概率只服务示例快照的分布，产品读数来自真实 logbook。 */
S9.DXCC_BAND_P = [0.012, 0.03, 0.075, 0.02, 0.11, 0.04, 0.06, 0.03, 0.05, 0.015, 0.01];

/* 340 个实体的英文名与大洲：来自 crates/core/data/dxcc.txt（生成物，按 DXCC 编号索引）。
   中文名与坐标沿用 pg_zone_map.js 的 S9.ZONE_ENTITIES，避免两份实体表漂移。 */
S9.DXCC_META = {246:["Sov Mil Order of Malta","EU"],247:["Spratly Islands","AS"],260:["Monaco","EU"],4:["Agalega & St. Brandon","AF"],165:["Mauritius","AF"],207:["Rodriguez Island","AF"],49:["Equatorial Guinea","AF"],195:["Annobon Island","AF"],176:["Fiji","OC"],489:["Conway Reef","OC"],460:["Rotuma Island","OC"],468:["Kingdom of Eswatini","AF"],474:["Tunisia","AF"],293:["Vietnam","AS"],107:["Guinea","AF"],24:["Bouvet","AF"],199:["Peter 1 Island","SA"],18:["Azerbaijan","AS"],75:["Georgia","AS"],514:["Montenegro","EU"],315:["Sri Lanka","AS"],117:["ITU HQ","EU"],289:["United Nations HQ","NA"],511:["Timor - Leste","OC"],336:["Israel","AS"],436:["Libya","AF"],215:["Cyprus","AS"],470:["Tanzania","AF"],450:["Nigeria","AF"],438:["Madagascar","AF"],444:["Mauritania","AF"],187:["Niger","AF"],483:["Togo","AF"],190:["Samoa","OC"],286:["Uganda","AF"],430:["Kenya","AF"],456:["Senegal","AF"],82:["Jamaica","NA"],492:["Yemen","AS"],432:["Lesotho","AF"],440:["Malawi","AF"],400:["Algeria","AF"],62:["Barbados","NA"],159:["Maldives","AS"],129:["Guyana","SA"],497:["Croatia","EU"],424:["Ghana","AF"],257:["Malta","EU"],482:["Zambia","AF"],348:["Kuwait","AS"],458:["Sierra Leone","AF"],299:["West Malaysia","AS"],46:["East Malaysia","OC"],369:["Nepal","AS"],414:["Dem. Rep. of the Congo","AF"],404:["Burundi","AF"],381:["Singapore","AS"],454:["Rwanda","AF"],90:["Trinidad & Tobago","SA"],402:["Botswana","AF"],160:["Tonga","OC"],370:["Oman","AS"],306:["Bhutan","AS"],391:["United Arab Emirates","AS"],376:["Qatar","AS"],304:["Bahrain","AS"],372:["Pakistan","AS"],506:["Scarborough Reef","AS"],386:["Taiwan","AS"],505:["Pratas Island","AS"],318:["China","AS"],157:["Nauru","OC"],203:["Andorra","EU"],422:["The Gambia","AF"],60:["Bahamas","NA"],181:["Mozambique","AF"],112:["Chile","SA"],217:["San Felix & San Ambrosio","SA"],47:["Easter Island","SA"],125:["Juan Fernandez Islands","SA"],13:["Antarctica","SA"],70:["Cuba","NA"],446:["Morocco","AF"],104:["Bolivia","SA"],272:["Portugal","EU"],256:["Madeira Islands","AF"],149:["Azores","EU"],144:["Uruguay","SA"],211:["Sable Island","NA"],252:["St. Paul Island","NA"],401:["Angola","AF"],409:["Cabo Verde","AF"],411:["Comoros","AF"],230:["Fed. Rep. of Germany","EU"],375:["Philippines","OC"],51:["Eritrea","AF"],510:["Palestine","AS"],191:["North Cook Islands","OC"],234:["South Cook Islands","OC"],188:["Niue","OC"],501:["Bosnia-Herzegovina","EU"],281:["Spain","EU"],21:["Balearic Islands","EU"],29:["Canary Islands","AF"],32:["Ceuta & Melilla","AF"],245:["Ireland","EU"],14:["Armenia","AS"],434:["Liberia","AF"],330:["Iran","AS"],179:["Moldova","EU"],52:["Estonia","EU"],53:["Ethiopia","AF"],27:["Belarus","EU"],135:["Kyrgyzstan","AS"],262:["Tajikistan","AS"],280:["Turkmenistan","AS"],227:["France","EU"],79:["Guadeloupe","NA"],169:["Mayotte","AF"],516:["St. Barthelemy","NA"],162:["New Caledonia","OC"],512:["Chesterfield Islands","OC"],84:["Martinique","NA"],175:["French Polynesia","OC"],508:["Austral Islands","OC"],36:["Clipperton Island","NA"],509:["Marquesas Islands","OC"],277:["St. Pierre & Miquelon","NA"],453:["Reunion Island","AF"],213:["St. Martin","NA"],99:["Glorioso Islands","AF"],124:["Juan de Nova & Europa","AF"],276:["Tromelin Island","AF"],41:["Crozet Island","AF"],131:["Kerguelen Islands","AF"],10:["Amsterdam & St. Paul Is.","AF"],298:["Wallis & Futuna Islands","OC"],63:["French Guiana","SA"],223:["England","EU"],114:["Isle of Man","EU"],265:["Northern Ireland","EU"],122:["Jersey","EU"],279:["Scotland","EU"],106:["Guernsey","EU"],294:["Wales","EU"],185:["Solomon Islands","OC"],507:["Temotu Province","OC"],239:["Hungary","EU"],287:["Switzerland","EU"],251:["Liechtenstein","EU"],120:["Ecuador","SA"],71:["Galapagos Islands","SA"],78:["Haiti","NA"],72:["Dominican Republic","NA"],116:["Colombia","SA"],216:["San Andres & Providencia","NA"],161:["Malpelo Island","SA"],137:["Republic of Korea","AS"],88:["Panama","NA"],80:["Honduras","NA"],387:["Thailand","AS"],295:["Vatican City","EU"],378:["Saudi Arabia","AS"],248:["Italy","EU"],225:["Sardinia","EU"],382:["Djibouti","AF"],77:["Grenada","NA"],109:["Guinea-Bissau","AF"],97:["St. Lucia","NA"],95:["Dominica","NA"],98:["St. Vincent","NA"],339:["Japan","AS"],177:["Minami Torishima","OC"],192:["Ogasawara","AS"],363:["Mongolia","AS"],259:["Svalbard","EU"],118:["Jan Mayen","EU"],342:["Jordan","AS"],291:["United States","NA"],105:["Guantanamo Bay","NA"],166:["Mariana Islands","OC"],20:["Baker & Howland Islands","OC"],103:["Guam","OC"],123:["Johnston Island","OC"],174:["Midway Island","OC"],197:["Palmyra & Jarvis Islands","OC"],110:["Hawaii","OC"],138:["Kure Island","OC"],9:["American Samoa","OC"],515:["Swains Island","OC"],297:["Wake Island","OC"],6:["Alaska","NA"],182:["Navassa Island","NA"],285:["US Virgin Islands","NA"],202:["Puerto Rico","NA"],43:["Desecheo Island","NA"],266:["Norway","EU"],100:["Argentina","SA"],254:["Luxembourg","EU"],146:["Lithuania","EU"],212:["Bulgaria","EU"],136:["Peru","SA"],354:["Lebanon","AS"],206:["Austria","EU"],224:["Finland","EU"],5:["Aland Islands","EU"],167:["Market Reef","EU"],503:["Czech Republic","EU"],504:["Slovak Republic","EU"],209:["Belgium","EU"],237:["Greenland","NA"],222:["Faroe Islands","EU"],221:["Denmark","EU"],163:["Papua New Guinea","OC"],91:["Aruba","SA"],344:["DPR of Korea","AS"],263:["Netherlands","EU"],517:["Curacao","SA"],520:["Bonaire","SA"],519:["Saba & St. Eustatius","NA"],518:["Sint Maarten","NA"],108:["Brazil","SA"],56:["Fernando de Noronha","SA"],253:["St. Peter & St. Paul","SA"],273:["Trindade & Martim Vaz","SA"],140:["Suriname","SA"],61:["Franz Josef Land","EU"],302:["Western Sahara","AF"],305:["Bangladesh","AS"],499:["Slovenia","EU"],379:["Seychelles","AF"],219:["Sao Tome & Principe","AF"],284:["Sweden","EU"],269:["Poland","EU"],466:["Sudan","AF"],478:["Egypt","AF"],236:["Greece","EU"],180:["Mount Athos","EU"],45:["Dodecanese","EU"],40:["Crete","EU"],282:["Tuvalu","OC"],301:["Western Kiribati","OC"],31:["Central Kiribati","OC"],48:["Eastern Kiribati","OC"],490:["Banaba Island","OC"],232:["Somalia","AF"],278:["San Marino","EU"],22:["Palau","OC"],390:["Asiatic Turkey","AS"],242:["Iceland","EU"],76:["Guatemala","NA"],308:["Costa Rica","NA"],37:["Cocos Island","NA"],406:["Cameroon","AF"],214:["Corsica","EU"],408:["Central African Republic","AF"],412:["Republic of the Congo","AF"],420:["Gabon","AF"],410:["Chad","AF"],428:["Cote d'Ivoire","AF"],416:["Benin","AF"],442:["Mali","AF"],54:["European Russia","EU"],126:["Kaliningrad","EU"],15:["Asiatic Russia","AS"],292:["Uzbekistan","AS"],130:["Kazakhstan","AS"],288:["Ukraine","EU"],94:["Antigua & Barbuda","NA"],66:["Belize","NA"],249:["St. Kitts & Nevis","NA"],464:["Namibia","AF"],173:["Micronesia","OC"],168:["Marshall Islands","OC"],345:["Brunei Darussalam","OC"],1:["Canada","NA"],150:["Australia","OC"],111:["Heard Island","AF"],153:["Macquarie Island","OC"],38:["Cocos (Keeling) Islands","OC"],147:["Lord Howe Island","OC"],171:["Mellish Reef","OC"],189:["Norfolk Island","OC"],303:["Willis Island","OC"],35:["Christmas Island","OC"],12:["Anguilla","NA"],96:["Montserrat","NA"],65:["British Virgin Islands","NA"],89:["Turks & Caicos Islands","NA"],172:["Pitcairn Island","OC"],513:["Ducie Island","OC"],141:["Falkland Islands","SA"],235:["South Georgia Island","SA"],241:["South Shetland Islands","SA"],238:["South Orkney Islands","SA"],240:["South Sandwich Islands","SA"],64:["Bermuda","NA"],33:["Chagos Islands","AF"],321:["Hong Kong","AS"],324:["India","AS"],11:["Andaman & Nicobar Is.","AS"],142:["Lakshadweep Islands","AS"],50:["Mexico","NA"],204:["Revillagigedo","NA"],480:["Burkina Faso","AF"],312:["Cambodia","AS"],143:["Laos","AS"],152:["Macao","AS"],309:["Myanmar","AS"],3:["Afghanistan","AS"],327:["Indonesia","OC"],333:["Iraq","AS"],158:["Vanuatu","OC"],384:["Syria","AS"],145:["Latvia","EU"],86:["Nicaragua","NA"],275:["Romania","EU"],74:["El Salvador","NA"],296:["Serbia","EU"],148:["Venezuela","SA"],17:["Aves Island","NA"],452:["Zimbabwe","AF"],502:["North Macedonia","EU"],522:["Republic of Kosovo","EU"],521:["Republic of South Sudan","AF"],7:["Albania","EU"],233:["Gibraltar","EU"],283:["UK Base Areas on Cyprus","AS"],250:["St. Helena","AF"],205:["Ascension Island","AF"],274:["Tristan da Cunha & Gough Islands","AF"],69:["Cayman Islands","NA"],270:["Tokelau Islands","OC"],170:["New Zealand","OC"],34:["Chatham Islands","OC"],133:["Kermadec Islands","OC"],16:["N.Z. Subantarctic Is.","OC"],132:["Paraguay","SA"],462:["South Africa","AF"],201:["Pr. Edward & Marion Is.","AF"]};

/* 重点实体先给定通联记录，保证示例读数里有可读的「已确认 + 多波段」样本；
   其余实体按确定性哈希生成。键 = DXCC 编号，值 = [波段, 是否已确认][]。 */
S9.DXCC_FEATURED = {
  339: [['20m', true], ['15m', false], ['40m', false], ['10m', true]],
  291: [['20m', false], ['40m', true], ['15m', false]],
  318: [['20m', false], ['40m', false]],
  230: [['20m', true], ['40m', false]],
  223: [['20m', false], ['80m', false]],
  150: [['15m', true], ['10m', false]],
  170: [['10m', true], ['15m', false]],
  29: [['15m', true], ['17m', false]],
  110: [['20m', false]],
};

S9.dxccRnd = (i, s = 1) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return Math.abs(x - Math.floor(x));
};

/* 示例日志快照：只在本板使用。先建分波段集合，再由并集派生整体三态，
   保证「已确认必然是已通联」「分波段之和 ≥ 整体」两件事同时成立。 */
S9.dxccSnapshot = () => {
  if (S9.DXCC_SNAPSHOT) return S9.DXCC_SNAPSHOT;
  const entities = (S9.ZONE_ENTITIES || []).map((e) => {
    const meta = S9.DXCC_META[e.dxcc] || [];
    return { ...e, nameEn: meta[0] || e.name, continent: meta[1] || '—' };
  });
  const byBand = {};
  S9.DXCC_BANDS.forEach((band) => {
    byBand[band] = { worked: new Set(), confirmed: new Set() };
  });
  entities.forEach((e) => {
    const featured = S9.DXCC_FEATURED[e.dxcc];
    const rows = featured || S9.DXCC_BANDS.map((band, i) => [
      band,
      S9.dxccRnd(e.dxcc, i + 7) < S9.DXCC_BAND_P[i],
      S9.dxccRnd(e.dxcc, i + 31) < 0.45,
    ])
      .filter(([, on]) => on)
      .map(([band, , confirmed]) => [band, confirmed]);
    rows.forEach(([band, confirmed]) => {
      const set = byBand[band];
      if (!set) return;
      set.worked.add(e.dxcc);
      if (confirmed) set.confirmed.add(e.dxcc);
    });
  });
  const worked = new Set();
  const confirmed = new Set();
  S9.DXCC_BANDS.forEach((band) => {
    byBand[band].worked.forEach((id) => worked.add(id));
    byBand[band].confirmed.forEach((id) => confirmed.add(id));
  });
  S9.DXCC_SNAPSHOT = {
    entities,
    byId: new Map(entities.map((e) => [e.dxcc, e])),
    byBand,
    worked,
    confirmed,
    total: entities.length,
    shapes: Object.keys(S9.ZONE_SHAPE_DATA || {}).length,
  };
  return S9.DXCC_SNAPSHOT;
};

S9.dxccCounts = (band = '') => {
  const snap = S9.dxccSnapshot();
  const set = band ? snap.byBand[band] : snap;
  const worked = set ? set.worked.size : 0;
  const confirmed = set ? set.confirmed.size : 0;
  return {
    total: snap.total,
    worked,
    confirmed,
    workedOnly: Math.max(0, worked - confirmed),
    unworked: Math.max(0, snap.total - worked),
  };
};

S9.dxccState = (dxcc, band = '') => {
  const snap = S9.dxccSnapshot();
  const set = band ? snap.byBand[band] : snap;
  if (!set) return 'empty';
  if (set.confirmed.has(dxcc)) return 'confirmed';
  if (set.worked.has(dxcc)) return 'worked';
  return 'empty';
};

S9.dxccStateText = (state) => (state === 'confirmed' ? '已确认' : state === 'worked' ? '已通联' : '未通联');

/* 某实体的全部已通联波段（与产品的详情一致：不随上方波段切换收窄）。 */
S9.dxccEntityBands = (dxcc) => {
  const snap = S9.dxccSnapshot();
  return S9.DXCC_BANDS
    .filter((band) => snap.byBand[band].worked.has(dxcc))
    .map((band) => ({ band, confirmed: snap.byBand[band].confirmed.has(dxcc) }));
};

/* 地图缩放：保持 2:1 视口，围绕中心收放；重置回整张世界地图。 */
S9.dxccZoom = (root, dir) => {
  const svg = $('[data-dxcc-svg]', root);
  if (!svg) return;
  if (dir === 'reset') {
    S9.dxccApplyView(root, svg, 0, 0, 720, 360);
    return;
  }
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  const factor = dir === 'out' ? 1 / 0.72 : 0.72;
  const nw = Math.min(720, Math.max(45, w * factor));
  const nh = nw / 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const nx = Math.min(Math.max(0, cx - nw / 2), 720 - nw);
  const ny = Math.min(Math.max(0, cy - nh / 2), 360 - nh);
  S9.dxccApplyView(root, svg, nx, ny, nw, nh);
};

S9.dxccApplyView = (root, svg, x, y, w, h) => {
  const view = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  root.dataset.dxccView = view;
  svg.setAttribute('viewBox', view);
  const map = $('[data-dxcc-map]', root);
  // 国家 / 地区名称与产品一致：放大到 2× 以上才显示，避免整图糊成一片。
  if (map) map.dataset.labels = 720 / w >= 2 ? '1' : '0';
};

/* 板内绘制：波段、选中实体、读数与右侧详情全部从 data-dxcc-* 读，
   动作只改根节点属性再调这里；不重建地图 DOM。 */
S9.dxccDraw = (root) => {
  if (!root) return;
  const snap = S9.dxccSnapshot();
  const band = root.dataset.dxccBand || '';
  const counts = S9.dxccCounts(band);
  const selectedId = Number(root.dataset.dxccSelected) || null;
  const selected = selectedId ? snap.byId.get(selectedId) : null;
  const selectedState = selected ? S9.dxccState(selected.dxcc, band) : '';
  // 详情与产品一致：状态 / 已确认字段按全部波段统计，不随上方波段收窄；只有地图角标跟着波段。
  const overallState = selected ? S9.dxccState(selected.dxcc, '') : '';

  // 地图：三态只改 data-state；选中实体加白描边与定位环。
  $$('.s9-dxcc-shape, .s9-dxcc-dot', root).forEach((node) => {
    const id = Number(node.dataset.dxcc);
    node.dataset.state = S9.dxccState(id, band);
    node.dataset.selected = id === selectedId ? '1' : '0';
  });
  const marker = $('[data-dxcc-marker]', root);
  if (marker) {
    if (selected) {
      const x = ((selected.lon + 180) * 2).toFixed(1);
      const y = ((90 - selected.lat) * 2).toFixed(1);
      marker.setAttribute('transform', `translate(${x} ${y})`);
      marker.dataset.on = '1';
      marker.dataset.state = selectedState;
    } else {
      marker.dataset.on = '0';
    }
  }

  // 波段台
  $$('[data-act="dxcc-band"]', root).forEach((btn) => {
    const on = (btn.dataset.band || '') === band;
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  // 三项读数 + 进度条 + 图例
  const setText = (sel, text) => {
    const el = $(sel, root);
    if (el) el.textContent = text;
  };
  const pct = (n) => (snap.total > 0 ? (n / snap.total) * 100 : 0);
  setText('[data-dxcc-kpi="worked"]', String(counts.worked));
  setText('[data-dxcc-kpi="confirmed"]', String(counts.confirmed));
  setText('[data-dxcc-kpi="unworked"]', String(counts.unworked));
  setText('[data-dxcc-kpi-sub="worked"]', `占 ${snap.total} · ${pct(counts.worked).toFixed(1)}%`);
  setText('[data-dxcc-kpi-sub="confirmed"]', counts.worked > 0 ? `占已通联 · ${((counts.confirmed / counts.worked) * 100).toFixed(1)}%` : '占已通联 · —');
  setText('[data-dxcc-kpi-sub="unworked"]', `占 ${snap.total} · ${pct(counts.unworked).toFixed(1)}%`);
  setText('[data-dxcc-key="confirmed"]', String(counts.confirmed));
  setText('[data-dxcc-key="worked-only"]', String(counts.workedOnly));
  setText('[data-dxcc-key="empty"]', String(counts.unworked));
  setText('[data-dxcc-view-label]', band ? `${band} · ${counts.worked} 通联 / ${snap.total} 实体` : `全部波段 · ${snap.total} 实体`);
  const bars = { confirmed: counts.confirmed, worked: counts.workedOnly, empty: counts.unworked };
  Object.entries(bars).forEach(([key, value]) => {
    const el = $(`[data-dxcc-bar="${key}"]`, root);
    if (el) el.style.width = `${pct(value)}%`;
  });
  const progress = $('[data-dxcc-progress]', root);
  if (progress) {
    progress.setAttribute(
      'aria-label',
      `${band || '全部波段'}：已确认 ${counts.confirmed}，已通联未确认 ${counts.workedOnly}，未通联 ${counts.unworked}，共 ${snap.total} 个实体`,
    );
  }

  // 地图 HUD / 选中读数
  setText('[data-dxcc-map-mode]', band ? `${band.toUpperCase()} · ${counts.worked} WORKED` : `DXCC · ${snap.total} ENTITIES`);
  const mapSelected = $('[data-dxcc-map-selected]', root);
  if (mapSelected) {
    mapSelected.hidden = !selected;
    if (selected) {
      mapSelected.dataset.state = selectedState;
      const name = $('b', mapSelected);
      const status = $('span', mapSelected);
      if (name) name.textContent = selected.name;
      if (status) status.textContent = S9.dxccStateText(selectedState);
    } else {
      const name = $('b', mapSelected);
      const status = $('span', mapSelected);
      if (name) name.textContent = '';
      if (status) status.textContent = '';
    }
  }

  // 图例（未选实体时显示在读数栏）
  ['worked', 'confirmed', 'unworked'].forEach((key) => {
    setText(`[data-dxcc-legend-count="${key}"]`, String(key === 'worked' ? counts.worked : key === 'confirmed' ? counts.confirmed : counts.unworked));
  });

  const prompt = $('[data-dxcc-prompt]', root);
  const entity = $('[data-dxcc-entity]', root);
  const railState = $('[data-dxcc-rail-state]', root);
  const live = $('[data-dxcc-live]', root);
  if (!selected) {
    if (prompt) prompt.hidden = false;
    if (entity) entity.hidden = true;
    if (railState) {
      railState.textContent = 'READY';
      railState.dataset.state = 'ready';
    }
    if (live) live.textContent = '未选实体';
    return;
  }

  if (prompt) prompt.hidden = true;
  if (entity) entity.hidden = false;
  if (railState) {
    railState.textContent = overallState.toUpperCase();
    railState.dataset.state = overallState;
  }
  setText('[data-dxcc-status]', S9.dxccStateText(overallState));
  const status = $('[data-dxcc-status]', root);
  if (status) status.dataset.state = overallState;
  setText('[data-dxcc-name]', selected.name);
  setText('[data-dxcc-name-en]', selected.name === selected.nameEn ? '' : selected.nameEn || '');
  setText('[data-dxcc-meta="dxcc"]', String(selected.dxcc));
  setText('[data-dxcc-meta="prefix"]', selected.prefix);
  setText('[data-dxcc-meta="continent"]', selected.continent || '—');
  const bands = S9.dxccEntityBands(selected.dxcc);
  setText('[data-dxcc-meta="bands"]', String(bands.length));
  setText('[data-dxcc-meta="confirmed"]', overallState === 'confirmed' ? '✓' : '—');
  const bandList = $('[data-dxcc-band-chips]', root);
  if (bandList) {
    bandList.innerHTML = bands.map((row) => `<span class="s9-dxcc-band-chip" data-state="${row.confirmed ? 'confirmed' : 'worked'}"${row.band === band ? ' data-current="1" aria-current="true"' : ''}>
      <b class="s9-mono">${escText(row.band)}</b><span>${row.confirmed ? '已确认' : '已通联'}</span>${row.band === band ? '<i class="s9-dxcc-chip-current">当前</i>' : ''}
    </span>`).join('');
  }
  const empty = $('[data-dxcc-empty]', root);
  if (empty) empty.hidden = bands.length > 0 || overallState !== 'empty';
  const noBand = $('[data-dxcc-no-band]', root);
  if (noBand) noBand.hidden = bands.length > 0 || overallState === 'empty';
  const openLog = $('[data-act="dxcc-open-log"]', root);
  if (openLog) openLog.dataset.dxcc = String(selected.dxcc);
  if (live) {
    live.textContent = `${selected.name}，${S9.dxccStateText(overallState)}，${bands.length} 个已通联波段`;
  }
};

S9.dxccSelect = (root, dxcc) => {
  if (!root) return;
  root.dataset.dxccSelected = String(dxcc);
  S9.dxccDraw(root);
};

S9.B.choro = () => {
  const snap = S9.dxccSnapshot();
  const counts = S9.dxccCounts('');
  const contract = S9.routeDataContract('/dxcc-map', 'map');
  const selected = snap.byId.get(339) || snap.entities[0] || null;
  const selectedId = selected ? selected.dxcc : '';
  const selectedBands = selected ? S9.dxccEntityBands(selected.dxcc) : [];
  const selectedState = selected ? S9.dxccState(selected.dxcc, '') : 'empty';
  const pct = (n) => (snap.total > 0 ? (n / snap.total) * 100 : 0);

  const bandCounts = (band) => S9.dxccCounts(band);
  const bandCell = (band) => {
    const c = bandCounts(band);
    const on = band === '';
    const label = band || '全部';
    return `<button type="button" class="s9-dxcc-band" data-act="dxcc-band" data-band="${band}" data-on="${on ? 1 : 0}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${label} · ${c.worked} 已通联 / ${c.confirmed} 已确认">
      <span class="s9-dxcc-band-name">${label}</span>
      <span class="s9-dxcc-band-count s9-mono">${c.worked}/${c.confirmed}</span>
      <span class="s9-dxcc-band-bar" aria-hidden="true"><i style="width:${pct(c.worked).toFixed(1)}%"></i></span>
    </button>`;
  };

  const shapes = Object.entries(S9.ZONE_SHAPE_DATA || {}).map(([dxcc, d]) => {
    const id = Number(dxcc);
    const e = snap.byId.get(id);
    if (!e) return '';
    const state = S9.dxccState(id, '');
    const on = id === selectedId;
    return `<path class="s9-dxcc-shape" data-act="dxcc-pick" data-dxcc="${id}" data-state="${state}" data-selected="${on ? 1 : 0}" d="${d}"></path>`;
  }).join('');

  const dots = snap.entities.filter((e) => !(S9.ZONE_SHAPE_DATA || {})[e.dxcc]).map((e) => {
    const state = S9.dxccState(e.dxcc, '');
    const x = ((e.lon + 180) * 2).toFixed(1);
    const y = ((90 - e.lat) * 2).toFixed(1);
    return `<g class="s9-dxcc-dot" data-act="dxcc-pick" data-dxcc="${e.dxcc}" data-state="${state}" data-selected="${e.dxcc === selectedId ? 1 : 0}">
      <circle class="s9-dxcc-dot-hit" cx="${x}" cy="${y}" r="5.5"></circle>
      <circle class="s9-dxcc-dot-core" cx="${x}" cy="${y}" r="2.2"></circle>
    </g>`;
  }).join('');

  const graticule = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) * 2).toFixed(1);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" class="s9-dxcc-gridline"></line>`);
  }
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((90 - lat) * 2).toFixed(1);
    graticule.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" class="s9-dxcc-gridline"></line>`);
  }
  const ticks = [-180, -120, -60, 0, 60, 120, 180].map((lon) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const dir = lon < 0 ? 'W' : lon > 0 ? 'E' : '';
    return `<text x="${x}" y="356" text-anchor="${lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle'}" class="s9-dxcc-tick s9-mono">${Math.abs(lon)}°${dir}</text>`;
  }).join('');
  const latTicks = [60, 30, 0, -30, -60].map((lat) => {
    const y = ((90 - lat) * 2).toFixed(1);
    const dir = lat < 0 ? 'S' : lat > 0 ? 'N' : '';
    return `<text x="5" y="${y}" text-anchor="start" class="s9-dxcc-tick s9-mono">${Math.abs(lat)}°${dir}</text>`;
  }).join('');
  const continents = [
    ['亚洲', 95, 48],
    ['欧洲', 18, 55],
    ['非洲', 20, 2],
    ['北美洲', -100, 48],
    ['南美洲', -58, -12],
    ['大洋洲', 133, -25],
  ].map(([name, lon, lat]) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const y = ((90 - lat) * 2).toFixed(1);
    return `<text x="${x}" y="${y}" text-anchor="middle" class="s9-dxcc-continent">${name}</text>`;
  }).join('');
  const countryLabels = [
    ['中国', 104, 35], ['日本', 138, 36], ['韩国', 127.5, 36.5], ['印度', 79, 22],
    ['英国', -2, 54], ['法国', 2.5, 46.5], ['德国', 10, 51], ['意大利', 12.5, 42.5],
    ['俄罗斯', 60, 58], ['美国', -98, 39], ['加拿大', -106, 56], ['墨西哥', -102, 23.5],
    ['巴西', -52, -10], ['阿根廷', -64, -34], ['澳大利亚', 133, -25], ['新西兰', 172, -42],
    ['南非', 24, -29], ['埃及', 30, 26.5], ['沙特阿拉伯', 45, 24],
  ].map(([name, lon, lat]) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const y = ((90 - lat) * 2).toFixed(1);
    return `<text x="${x}" y="${y}" text-anchor="middle" class="s9-dxcc-country">${name}</text>`;
  }).join('');

  const legendRow = (state, label, value) => `<div class="s9-dxcc-legend-row" data-state="${state}">
    <i class="s9-dxcc-swatch" aria-hidden="true"></i>
    <span>${label}</span>
    <b class="s9-mono" data-dxcc-legend-count="${state === 'confirmed' ? 'confirmed' : state === 'worked' ? 'worked' : 'unworked'}">${value}</b>
  </div>`;

  const bandChips = selectedBands.map((row) => `<span class="s9-dxcc-band-chip" data-state="${row.confirmed ? 'confirmed' : 'worked'}">
    <b class="s9-mono">${escText(row.band)}</b><span>${row.confirmed ? '已确认' : '已通联'}</span>
  </span>`).join('');

  const head = `<div class="s9-dxcc-head" ${S9.attrI(1)}>
    <div class="s9-dxcc-head-main">
      <span class="s9-dxcc-kicker s9-mono">MAP / DXCC ATLAS</span>
      <div class="s9-dxcc-title-row">
        <h2 class="s9-h s9-dxcc-title">DXCC 世界地图</h2>
        <span class="s9-dxcc-head-count s9-mono">${counts.worked} / ${snap.total} 实体 · ${pct(counts.worked).toFixed(1)}%</span>
      </div>
      <p class="s9-dxcc-sub">按通联日志着色 · 已通联 / 已确认 / 未通联；点一个实体，读数留在右侧。</p>
      <p class="s9-dxcc-scope">日志只保存在本机；已确认 = QSL 已收到（纸卡 / LoTW / eQSL）。岛屿等无国界实体以中心点标记。</p>
    </div>
    <div class="s9-dxcc-head-side">
      <div class="s9-row">${F.tag('SIG · MAP', { tone: 'blue' })}${F.tag('LOCAL LOG')}${F.tag('示例快照', { tone: 'gold' })}</div>
      <p class="s9-dxcc-head-note">${snap.total} 实体 · ${snap.shapes} 边界 / ${snap.total - snap.shapes} 中心点</p>
    </div>
  </div>`;

  const consoleHead = `<div class="s9-dxcc-console-head">
    <div>
      <span class="s9-dxcc-console-kicker s9-mono">奖状台 / DXCC ATLAS</span>
      <h3 class="s9-dxcc-console-title">一张地图，三种状态</h3>
    </div>
    <div class="s9-dxcc-console-meta">
      ${F.tag('340 ENTITIES', { tone: 'blue' })}
      ${F.tag('3 态着色')}
      ${F.tag('本地存档')}
    </div>
  </div>`;

  const toolbar = `<div class="s9-dxcc-toolbar">
    <div class="s9-dxcc-scope-field">
      ${F.label('统计口径')}
      ${F.select({
        id: 'dxcc-scope',
        label: '统计口径',
        value: '全部台站',
        options: ['全部台站', '台站 · 固定台', '台站 · 野外台', '操作员 · BG4XXX'],
        extra: 'aria-label="统计口径"',
      })}
      <span class="s9-dxcc-toolbar-note">与日志页 / 统计页 / 报告页共用同一份口径</span>
    </div>
    <div class="s9-dxcc-toolbar-total s9-mono">该口径 ${snap.total} 实体 · ${counts.worked} 已通联</div>
  </div>`;

  const readout = `<div class="s9-dxcc-readout">
    <div class="s9-dxcc-kpis">
      <div class="s9-dxcc-kpi" data-tone="worked">
        <span class="s9-dxcc-kpi-label">已通联</span>
        <b class="s9-dxcc-kpi-value s9-mono" data-dxcc-kpi="worked">${counts.worked}</b>
        <span class="s9-dxcc-kpi-sub" data-dxcc-kpi-sub="worked">占 ${snap.total} · ${pct(counts.worked).toFixed(1)}%</span>
      </div>
      <div class="s9-dxcc-kpi" data-tone="confirmed">
        <span class="s9-dxcc-kpi-label">已确认</span>
        <b class="s9-dxcc-kpi-value s9-mono" data-dxcc-kpi="confirmed">${counts.confirmed}</b>
        <span class="s9-dxcc-kpi-sub" data-dxcc-kpi-sub="confirmed">占已通联 · ${counts.worked > 0 ? ((counts.confirmed / counts.worked) * 100).toFixed(1) : '—'}%</span>
      </div>
      <div class="s9-dxcc-kpi" data-tone="unworked">
        <span class="s9-dxcc-kpi-label">未通联</span>
        <b class="s9-dxcc-kpi-value s9-mono" data-dxcc-kpi="unworked">${counts.unworked}</b>
        <span class="s9-dxcc-kpi-sub" data-dxcc-kpi-sub="unworked">占 ${snap.total} · ${pct(counts.unworked).toFixed(1)}%</span>
      </div>
    </div>
    <div class="s9-dxcc-progress-wrap">
      <div class="s9-dxcc-progress" data-dxcc-progress role="img" aria-label="全部波段：已确认 ${counts.confirmed}，已通联未确认 ${counts.workedOnly}，未通联 ${counts.unworked}，共 ${snap.total} 个实体">
        <i data-dxcc-bar="confirmed" data-state="confirmed" style="width:${pct(counts.confirmed).toFixed(1)}%"></i>
        <i data-dxcc-bar="worked" data-state="worked" style="width:${pct(counts.workedOnly).toFixed(1)}%"></i>
        <i data-dxcc-bar="empty" data-state="empty" style="width:${pct(counts.unworked).toFixed(1)}%"></i>
      </div>
      <div class="s9-dxcc-progress-key">
        <span><i data-state="confirmed" aria-hidden="true"></i>已确认 <b class="s9-mono" data-dxcc-key="confirmed">${counts.confirmed}</b></span>
        <span><i data-state="worked" aria-hidden="true"></i>已通联未确认 <b class="s9-mono" data-dxcc-key="worked-only">${counts.workedOnly}</b></span>
        <span><i data-state="empty" aria-hidden="true"></i>未通联 <b class="s9-mono" data-dxcc-key="empty">${counts.unworked}</b></span>
        <span class="s9-dxcc-view-label s9-mono" data-dxcc-view-label>全部波段 · ${snap.total} 实体</span>
      </div>
    </div>
  </div>`;

  const banddeck = `<div class="s9-dxcc-banddeck">
    <div class="s9-dxcc-banddeck-head">
      <span class="s9-dxcc-banddeck-kicker s9-mono">波段 / BAND</span>
      <span class="s9-dxcc-banddeck-note">数字 = 已通联 / 已确认 · 只列日志里出现过的波段</span>
    </div>
    <div class="s9-dxcc-bands" role="group" aria-label="波段切换">
      ${[''].concat(S9.DXCC_BANDS).map(bandCell).join('')}
    </div>
  </div>`;

  const map = `<div class="s9-dxcc-map-panel">
    <div class="s9-dxcc-map" data-dxcc-map data-labels="0">
      <svg class="s9-dxcc-svg" data-dxcc-svg viewBox="0 0 720 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label="DXCC 世界地图：按通联日志三态着色，可点选实体">
        <defs>
          <linearGradient id="dxcc-ocean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b1224"></stop>
            <stop offset="52%" stop-color="#070b16"></stop>
            <stop offset="100%" stop-color="#050812"></stop>
          </linearGradient>
          <radialGradient id="dxcc-screen-glow" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stop-color="#6f8cff" stop-opacity="0.10"></stop>
            <stop offset="100%" stop-color="#6f8cff" stop-opacity="0"></stop>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="720" height="360" class="s9-dxcc-ocean"></rect>
        <rect x="0" y="0" width="720" height="360" fill="url(#dxcc-screen-glow)" aria-hidden="true"></rect>
        <g class="s9-dxcc-grid" aria-hidden="true">${graticule.join('')}
          <line x1="0" y1="180" x2="720" y2="180" class="s9-dxcc-gridline s9-dxcc-gridline--strong"></line>
          <line x1="360" y1="0" x2="360" y2="360" class="s9-dxcc-gridline s9-dxcc-gridline--strong"></line>
        </g>
        <g class="s9-dxcc-shapes" aria-hidden="true">${shapes}</g>
        <g class="s9-dxcc-dots" aria-hidden="true">${dots}</g>
        <g class="s9-dxcc-labels" aria-hidden="true">${continents}</g>
        <g class="s9-dxcc-countries" aria-hidden="true">${countryLabels}</g>
        <g class="s9-dxcc-axis" aria-hidden="true">${ticks}${latTicks}</g>
        <g class="s9-dxcc-marker" data-dxcc-marker data-on="${selected ? 1 : 0}" data-state="${selectedState}" transform="translate(${selected ? ((selected.lon + 180) * 2).toFixed(1) : 0} ${selected ? ((90 - selected.lat) * 2).toFixed(1) : 0})" aria-hidden="true">
          <circle r="10" class="s9-dxcc-marker-ring"></circle>
          <circle r="3" class="s9-dxcc-marker-dot"></circle>
        </g>
      </svg>
      <div class="s9-dxcc-hud">
        <div class="s9-dxcc-hud-mode"><i aria-hidden="true"></i><span class="s9-mono" data-dxcc-map-mode>DXCC · ${snap.total} ENTITIES</span></div>
        <div class="s9-dxcc-hud-zoom" role="group" aria-label="地图缩放">
          ${F.btn('+', { variant: 'outline', icon: true, xs: true, act: 'dxcc-zoom', data: { dir: 'in' }, noArrow: true, extra: 'aria-label="放大"' })}
          ${F.btn('−', { variant: 'outline', icon: true, xs: true, act: 'dxcc-zoom', data: { dir: 'out' }, noArrow: true, extra: 'aria-label="缩小"' })}
          ${F.btn('⤢', { variant: 'outline', icon: true, xs: true, act: 'dxcc-zoom', data: { dir: 'reset' }, noArrow: true, extra: 'aria-label="重置视图"' })}
        </div>
      </div>
      <div class="s9-dxcc-coords s9-mono" data-dxcc-coord><span>光标</span><b>—</b></div>
      <div class="s9-dxcc-map-selected" data-dxcc-map-selected data-state="${selectedState}"${selected ? '' : ' hidden'}>
        <i aria-hidden="true"></i><b>${selected ? escText(selected.name) : ''}</b><span>${S9.dxccStateText(selectedState)}</span>
      </div>
      <div class="s9-dxcc-tip" data-dxcc-tip hidden><b data-dxcc-tip-name></b><span class="s9-mono" data-dxcc-tip-state></span></div>
    </div>
    <div class="s9-dxcc-caption-row">
      <p class="s9-dxcc-caption">${F.iconSvg('info', { className: 's9-ico-inline' })} 着色与计数只按本地通联日志自动统计；已确认 = QSL 已收到（纸卡 / LoTW / eQSL）。岛屿等无国界实体以中心点标记。</p>
      <p class="s9-dxcc-map-hint s9-mono">按钮缩放 · 放大后拖拽 · 双击复位 · 悬停查看实体</p>
    </div>
  </div>`;

  const rail = `<aside class="s9-dxcc-rail" aria-label="实体读数">
    <div class="s9-dxcc-rail-head">
      <span class="s9-dxcc-rail-kicker s9-mono">实体读数 / ENTITY READOUT</span>
      <span class="s9-dxcc-rail-state s9-mono" data-dxcc-rail-state data-state="${selectedState}">${selectedState.toUpperCase()}</span>
    </div>
    <div class="s9-dxcc-prompt" data-dxcc-prompt hidden>
      <div class="s9-dxcc-legend" aria-label="三态图例">
        ${legendRow('confirmed', '已确认', counts.confirmed)}
        ${legendRow('worked', '已通联', counts.worked)}
        ${legendRow('empty', '未通联', counts.unworked)}
      </div>
      <p class="s9-dxcc-prompt-title">点地图上的实体</p>
      <p class="s9-dxcc-prompt-copy">读数留在这里：名称、前缀、大洲、已通联波段与确认状态，不用滚回地图下面找。</p>
      <span class="s9-dxcc-prompt-hint s9-mono">${snap.total} 实体 · ${snap.shapes} 边界 / ${snap.total - snap.shapes} 中心点</span>
      <p class="s9-dxcc-prompt-note">已确认是已通联的子集；已确认指 QSL 已收到（纸卡 / LoTW / eQSL）。</p>
    </div>
    <div class="s9-dxcc-entity" data-dxcc-entity${selected ? '' : ' hidden'}>
      <div class="s9-dxcc-entity-top">
        <span class="s9-dxcc-status" data-dxcc-status data-state="${selectedState}">${S9.dxccStateText(selectedState)}</span>
        <button type="button" class="s9-dxcc-close" data-act="dxcc-close" aria-label="关闭实体详情">${F.iconSvg('close', { className: 's9-ico' })}</button>
      </div>
      <h3 class="s9-dxcc-entity-name" data-dxcc-name>${selected ? escText(selected.name) : ''}</h3>
      <p class="s9-dxcc-entity-en" data-dxcc-name-en>${selected && selected.name !== selected.nameEn ? escText(selected.nameEn) : ''}</p>
      <dl class="s9-dxcc-meta">
        <div><dt>DXCC 编号</dt><dd class="s9-mono" data-dxcc-meta="dxcc">${selected ? selected.dxcc : '—'}</dd></div>
        <div><dt>前缀</dt><dd class="s9-mono" data-dxcc-meta="prefix">${selected ? escText(selected.prefix) : '—'}</dd></div>
        <div><dt>大洲</dt><dd class="s9-mono" data-dxcc-meta="continent">${selected ? escText(selected.continent || '—') : '—'}</dd></div>
        <div><dt>已通联波段</dt><dd class="s9-mono" data-dxcc-meta="bands">${selectedBands.length}</dd></div>
        <div><dt>已确认</dt><dd class="s9-mono" data-dxcc-meta="confirmed">${selectedState === 'confirmed' ? '✓' : '—'}</dd></div>
      </dl>
      <div class="s9-dxcc-entity-bands">
        <div class="s9-dxcc-band-chips" data-dxcc-band-chips>${bandChips}</div>
        <p class="s9-dxcc-detail-note">详情按全部波段统计；上方波段只改变地图与读数。</p>
        <p class="s9-dxcc-empty" data-dxcc-empty${selectedState === 'empty' ? '' : ' hidden'}>还没有通联记录。在日志里记一条 QSO 后，这里会显示波段与确认状态。</p>
        <p class="s9-dxcc-no-band" data-dxcc-no-band hidden>已通联，但日志里没有登记波段；产品会显示 0 个已通联波段，不补示例。</p>
      </div>
      <div class="s9-dxcc-entity-actions">
        ${F.btn('在日志中查看', { variant: 'accent', act: 'dxcc-open-log', data: { dxcc: selected ? selected.dxcc : '' }, noArrow: true, className: 's9-dxcc-open-log' })}
        ${F.btn('关闭', { variant: 'ghost', act: 'dxcc-close', noArrow: true, className: 's9-dxcc-close-btn' })}
      </div>
    </div>
    <div class="s9-dxcc-rail-foot">
      <span>本地日志 · 离线可得</span>
      <span class="s9-mono">不写 URL / 不落盘</span>
    </div>
    <p class="s9-dxcc-live" data-dxcc-live role="status" aria-live="polite"></p>
  </aside>`;

  const consolePanel = `${F.panel('', '', `
    ${consoleHead}
    ${toolbar}
    ${readout}
    <div class="s9-dxcc-work">${banddeck}${map}${rail}</div>
  `, { className: 's9-dxcc-console', rawBody: true, attrs: `${S9.attrI(2)}` })}`;

  const states = `${F.panel('', '', `
    <div class="s9-dxcc-states-body">
      ${F.table(
        ['状态', '触发', '地图', '右侧读数', '文案 / 动作'],
        [
          ['默认', '首次进入 / 关闭详情', '三态照常着色，无选中', '三态图例 + 「点地图上的实体」', '不预选实体'],
          ['悬停', '光标移到色块 / 中心点', '描边提亮 + 光标经纬度', '保持不变', 'tooltip：名称 · 当前波段状态'],
          ['已选已确认', '点一个已确认实体', '白描边 + 定位环 + 角标', '名称 / 前缀 / 大洲 / 4 个波段', '绿色「已确认」，在日志中查看可用'],
          ['已选未通联', '点一个灰色实体', '灰描边 + 定位环 + 灰色角标', '「未通联」+ 0 个波段', '明说还没有通联记录，不补波段'],
          ['波段切换', '点波段台的一格', '只重算该波段三态', '三项读数 / 进度条 / 图例同步', '详情仍按全部波段统计（与产品一致）'],
          ['空日志', 'logbook 为空', '全部实体为未通联色', '0 / 0 / 340', '波段台只剩「全部」，不补示例实体'],
          ['加载失败', 'dxcc-entities.bin 读取失败', '地图区显示失败句', '本地日志读数仍可用', '不画假边界；实体表 / 统计不被替换'],
        ],
        { density: 'compact' },
      )}
      ${F.note('状态矩阵是设计板示意；产品由 LoadState 与 AwardProgress 进入对应状态，不伪造读数。设计板地图用按钮缩放、放大后拖拽；产品仍保留滚轮 / 双指缩放与反子午线环绕。')}
    </div>
  `, { className: 's9-dxcc-states-panel', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '默认 · 悬停 · 已选 · 未通联 · 波段 · 空日志 · 加载失败') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-dxcc-contract-body">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          ['主要数据', contract.items.join(' / '), contract.source, '本地日志 + 编译期几何'],
          ['空态策略', contract.empty, '缺数据不补 0 / 不补哈希值', '必须保持空态'],
          ['图形与读数', '三态着色 / 分波段计数 / 实体详情均为示例快照派生', '设计板示例日志快照（非真实用户数据）', '可见标注 · 不冒充真实'],
          ...contract.rows.filter((r) => r[0] !== '主要数据' && r[0] !== '空态策略' && r[0] !== '图形与读数').map((r) => [
            F.mono(r[0]),
            r[1],
            r[2],
            F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]),
        ],
        { density: 'compact' },
      )}
      ${F.note(contract.note)}
      ${F.note(`实体表 ${snap.total} 条来自 crates/core/src/dxcc.rs；边界 ${snap.shapes} 个来自 public/dxcc-entities.bin，其余 ${snap.total - snap.shapes} 个只有中心点。着色与计数只由本地 logbook 的 AwardProgress 派生，不发请求。`)}
      ${F.note('设计板示例快照：已通联 ' + counts.worked + ' / 已确认 ' + counts.confirmed + ' / 未通联 ' + counts.unworked + '，由固定哈希与 9 个重点实体生成；产品读数来自真实日志，不预置。')}
    </div>
  `, { className: 's9-dxcc-contract', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-dxcc-family-body">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 奖状台（口径 / 三项读数 + 进度条 / 波段台 / 地图 + 实体读数）→ 页尾 0 块'],
        ['组件规范', 'F.panel · F.panelHead · F.select · F.btn · F.tag · F.table · F.iconSvg · F.note'],
        ['差异清单', '本页 = 三态奖状着色 + 波段读数 + 实体详情；/zone-map 是分区着色，/grayline 是晨昏线，/grid-map 是网格热力。'],
        ['覆盖路由', '/dxcc-map · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-dxcc-family', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', 'map 族 · 地图') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-dxcc-page" data-dxcc-root data-dxcc-band="" data-dxcc-selected="${selectedId}" data-dxcc-view="0 0 720 360">
    ${head}
    ${consolePanel}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
