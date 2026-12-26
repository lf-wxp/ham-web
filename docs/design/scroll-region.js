/* 两套设计板共用：与产品 Table 一样，表名常驻，只有实际溢出的容器才进入 Tab 序。
   预览宽度、表格列宽和限高表的内容高度都可能独立变化，换板时随节点释放观察器。 */
customElements.define('ham-scroll-region', class extends HTMLElement {
  connectedCallback() {
    // 首个子元素也可以是 role=table 的矩阵或带按钮的热图。
    const content = this.firstElementChild;
    if (!content) return;
    // 手机壳与 iframe 共用卡片布局。壳内按模拟视口而非桌面窗口或扣除内距后的表宽分档。
    const threshold = { pairs: 900, grouped: 480 }[content.dataset.reflow];
    const preview = this.closest('#board[data-view="mobile"][data-mw]');
    const sync = () => {
      if (threshold) {
        const width = preview ? Number(preview.dataset.mw) : window.innerWidth;
        content.toggleAttribute('data-cards', width < threshold);
      }
      if (this.scrollWidth > this.clientWidth || this.scrollHeight > this.clientHeight) {
        const label = this.dataset.scrollLabel || content.getAttribute('aria-label')
          || content.querySelector('caption')?.textContent.trim();
        if (label) {
          this.setAttribute('role', 'region');
          this.setAttribute('aria-label', label);
        }
        this.tabIndex = 0;
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.removeAttribute('tabindex');
      }
    };
    this.observer = new ResizeObserver(sync);
    this.observer.observe(this);
    this.observer.observe(content);
    if (threshold) this.observer.observe(preview?.querySelector('.s9-mobile-shell') || document.documentElement);
    sync();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }
});
