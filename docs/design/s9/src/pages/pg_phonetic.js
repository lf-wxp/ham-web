/* S9 CONSOLE · s9/src/pages/pg_phonetic.js · 字母解释法（/phonetic），数据源 core::phonetic */
S9.B.pg_phonetic = () => {
  const words = ['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliett','Kilo','Lima','Mike','November','Oscar','Papa','Quebec','Romeo','Sierra','Tango','Uniform','Victor','Whiskey','X-ray','Yankee','Zulu'];
  const rows = [];
  for (let i = 0; i < 13; i++) rows.push([String.fromCharCode(65 + i), words[i], String.fromCharCode(78 + i), words[13 + i]]);
  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">字母解释法 / PHONETIC</h2>
      <div class="s9-note">26 个字母的 ITU 拼读词 · 可点朗读 · 用于呼号与关键信息的口头确认。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('字母对照 / ALPHABET', 'A–M / N–Z')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['字母', '拼读', '字母', '拼读'], rows, { density: 'compact' })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('怎么用 / USAGE', '呼号确认')}
          <div class="s9-panel-body s9-stack">
            ${F.note('呼号里的每个字母都用拼读词确认；数字直接读数字。例：BG4XXX → Bravo Golf Four X-ray X-ray X-ray。')}
            ${F.chip(F.iconSvg('play', { className: 's9-ico-inline' }) + '试听 BA4ST', { sm: true, act: 'ix-play', data: { v: 'BA4ST' } })}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('拼读词来自 core::phonetic::PHONETIC；本板不预置通联对象。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('可朗读', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
    ${F.note('拼读词按 ITU 字母表；X-ray 等带连字符的写法以 core::phonetic 为准。')}
  </div>`;
};
