PRESS.register({
  path: '/_spec/forms',
  title: '基础组件 · 表单输入',
  group: '全局与组件',
  signature: 'kit',
  custom: true,
  render: () => `
  <div class="pp-master pp-kit">
    <header class="pp-master-hero">
      <span class="pp-kicker">GLOBAL KIT · K03 / S9 KITBASE</span>
      <h1 class="pp-master-title pp-kit-title">基础组件 · 表单输入</h1>
      <p class="pp-master-lede">表单、选择与输入：同一控件族共用一套 2px 墨框、零圆角、钴蓝选中与错误态口径，与 S9 的 K03 表单输入板对应。</p>
    </header>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">01 / 按钮 · 尺寸与层级</h2><span class="pp-meta">40 / 32 / 24PX</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:104px">40PX / 主尺寸</span>
          <button class="pp-btn pp-btn--primary" type="button" data-pp-toast="主操作">主操作</button>
          <button class="pp-btn" type="button" data-pp-toast="次操作">次操作</button>
          <button class="pp-btn pp-btn--ghost" type="button" data-pp-toast="幽灵">幽灵</button>
          <button class="pp-btn pp-btn--error" type="button" data-pp-toast="危险操作" data-pp-toast-tone="error">危险</button>
          <button class="pp-btn" type="button" disabled>禁用</button>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:104px">32PX / 次尺寸</span>
          <button class="pp-btn pp-btn--primary pp-btn--sm" type="button" data-pp-toast="主操作 · 小号">主操作</button>
          <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="次操作 · 小号">次操作</button>
          <button class="pp-btn pp-btn--ghost pp-btn--sm" type="button" data-pp-toast="幽灵 · 小号">幽灵</button>
          <button class="pp-btn pp-btn--sm" type="button" disabled>禁用</button>
        </div>
        <div class="pp-master-row">
          <span class="pp-label" style="min-width:104px">24PX / 紧凑</span>
          <button class="pp-btn pp-btn--primary pp-btn--xs" type="button" data-pp-toast="紧凑主操作">紧凑</button>
          <button class="pp-btn pp-btn--xs" type="button" data-pp-toast="紧凑次操作">紧凑</button>
          <button class="pp-ico-btn" type="button" aria-label="刷新" data-pp-toast="已刷新"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 5"/><path d="M20 5v6h-6"/></svg></button>
          <button class="pp-ico-btn" type="button" aria-label="设置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M4 12h2M18 12h2M12 4v2M12 18v2"/></svg></button>
        </div>
        <div class="pp-master-row">
          <button class="pp-btn pp-btn--primary pp-btn--block" type="button" data-pp-toast="全宽主按钮 · 移动端底部动作">全宽主按钮 / BLOCK</button>
        </div>
        <p class="pp-master-note">主 CTA 一屏只给一个；加载保留文案 + 方块脉冲，禁用不与错误态同现；图标按钮必填 aria-label。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">02 / Chip · 标签</h2><span class="pp-meta">FILTER · COUNT · RADIO</span></div>
      <div class="pp-master-card">
        <div class="pp-master-row">
          <div class="pp-check-group" role="radiogroup" aria-label="波段筛选">
            <button class="pp-chip" type="button" role="radio" aria-checked="true">全部 66</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">频率 / 波长 18</button>
            <button class="pp-chip" type="button" role="radio" aria-checked="false">电路 / 测量 16</button>
          </div>
          <button class="pp-chip" type="button" aria-pressed="false">独立开关 chip</button>
          <button class="pp-chip" type="button" disabled>禁用 chip</button>
        </div>
        <p class="pp-master-note">单选组一组只有一个选中；选中态钴蓝实底 + 深色内底边，可键盘方向键切换。</p>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">03 / 选择控件</h2><span class="pp-meta">CHECKBOX · RADIO · SWITCH</span></div>
      <div class="pp-master-grid pp-master-grid--3">
        <article class="pp-master-card">
          <span class="pp-label">CHECKBOX / 点击切换</span>
          <div class="pp-check-group" role="group" aria-label="标记">
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false"><span class="pp-choice-box" aria-hidden="true"></span>未选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="true"><span class="pp-choice-box" aria-hidden="true"></span>已选中</button>
            <button class="pp-choice" type="button" role="checkbox" aria-checked="false" disabled><span class="pp-choice-box" aria-hidden="true"></span>禁用</button>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">RADIO / 单选组</span>
          <div class="pp-check-group" role="radiogroup" aria-label="执照等级">
            <button class="pp-choice" type="button" role="radio" aria-checked="true" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>A 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>B 类</button>
            <button class="pp-choice" type="button" role="radio" aria-checked="false" data-shape="radio"><span class="pp-choice-box" aria-hidden="true"></span>C 类</button>
          </div>
        </article>
        <article class="pp-master-card">
          <span class="pp-label">SWITCH / 立即生效</span>
          <div class="pp-check-group">
            <button class="pp-switch" type="button" role="switch" aria-checked="true" aria-label="RX"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>RX</button>
            <button class="pp-switch" type="button" role="switch" aria-checked="false" aria-label="TX"><span class="pp-switch-track" aria-hidden="true"><span class="pp-switch-thumb"></span></span>TX</button>
          </div>
          <p class="pp-master-note">开关表达「立即生效」，复选框表达「待提交」，不要互换。</p>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">04 / 表单控件</h2><span class="pp-meta">FIELD · INPUT · SELECT · TEXTAREA</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <article class="pp-master-card">
          <div class="pp-field">
            <label class="pp-field-label" for="kb-call">呼号 / CALLSIGN · 必填</label>
            <input class="pp-input" id="kb-call" value="BA4ST" autocomplete="off" spellcheck="false">
            <span class="pp-field-hint">大写字母与数字，不含空格</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kb-freq">频率 / MHz</label>
            <input class="pp-input" id="kb-freq" value="99.9" inputmode="decimal" aria-invalid="true" aria-describedby="kb-freq-err" data-pp-freq="kb-freq-err" autocomplete="off">
            <span class="pp-field-err" id="kb-freq-err">超出 1.8–28 MHz · 红描边由 aria-invalid 驱动</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kb-dis">只读禁用</label>
            <input class="pp-input" id="kb-dis" value="只读禁用" disabled>
          </div>
        </article>
        <article class="pp-master-card">
          <div class="pp-field">
            <label class="pp-field-label" for="kb-level">执照等级 / SELECT</label>
            <span class="pp-select-wrap">
              <select class="pp-select-field" id="kb-level" data-pp-select-toast="执照等级">
                <option>请选择等级</option>
                <option>A 类</option>
                <option>B 类</option>
                <option>C 类</option>
              </select>
            </span>
            <span class="pp-field-hint">Field 的 for 与控件 id 配对，帮助文字始终在控件下方</span>
          </div>
          <div class="pp-field">
            <label class="pp-field-label" for="kb-note">值机备注 / TEXTAREA</label>
            <textarea class="pp-textarea" id="kb-note" maxlength="200" placeholder="记录通联情况…"></textarea>
            <span class="pp-field-hint">最多 200 字</span>
          </div>
        </article>
      </div>
    </section>

    <section class="pp-master-section">
      <div class="pp-master-head"><h2 class="pp-title">05 / 上传</h2><span class="pp-meta">DROPZONE · FILE ROWS</span></div>
      <div class="pp-master-grid pp-master-grid--2">
        <div class="pp-field">
          <button class="pp-dropzone" type="button" data-pp-toast="已接收：questions-A.json（示意）">
            <span class="pp-label">DROPZONE</span>
            <b>拖入题库 JSON / CSV，或点击选择</b>
            <span class="pp-field-hint">≤ 5 MB · .json / .csv · 单次 1 个文件</span>
          </button>
          <div class="pp-master-row">
            <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="上传进度 320ms 推进（示意）">模拟上传</button>
            <span class="pp-field-hint">进度推进 · 完成转绿 · 失败可重试</span>
          </div>
        </div>
        <div class="pp-field" style="gap:8px">
          <div class="pp-file-row" data-state="done">
            <span class="pp-label">DONE</span><b class="pp-mono">questions-A.json</b>
            <span class="pp-file-bar"><i style="width:100%"></i></span>
            <span class="pp-field-hint">1.8 MB</span>
          </div>
          <div class="pp-file-row" data-state="uploading">
            <span class="pp-label">45%</span><b class="pp-mono">questions-B.csv</b>
            <span class="pp-file-bar"><i style="width:45%"></i></span>
            <span class="pp-field-hint">842 KB</span>
          </div>
          <div class="pp-file-row" data-state="error">
            <span class="pp-label">ERR</span><b class="pp-mono">log-2026.adif</b>
            <span class="pp-file-bar"><i style="width:62%"></i></span>
            <button class="pp-btn pp-btn--sm" type="button" data-pp-toast="重试已接收">重试</button>
          </div>
          <p class="pp-master-note">不露原生文件选择器外观；拖拽 → 校验 → 进度 → 完成 / 失败重试。</p>
        </div>
      </div>
    </section>
  </div>`
});
