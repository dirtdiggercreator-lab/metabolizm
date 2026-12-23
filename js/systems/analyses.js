// analyses.js — панель «Анализы» с фильтром Кровь / Моча / Всё.
const Analyses = {
  blood() {
    return ['oxygen', 'co2', 'glucose', 'amino', 'lipids', 'water', 'waste',
            'iron', 'calcium', 'sodium', 'potassium', 'trace',
            'insulin', 'glucagon', 'hormones'];
  },
  urine() {
    return ['water', 'waste', 'sodium', 'potassium', 'calcium', 'trace'];
  },

  statusFor(id, value) {
    const sub = SUBSTANCES[id];
    if (!sub) return 'normal';
    if (value < sub.deficit) return 'bad';
    if (value > sub.excess) return 'bad';
    if (value < sub.normMin || value > sub.normMax) return 'warn';
    return 'good';
  },

  renderTab(state, tab) {
    const ids = tab === 'urine' ? this.urine() : this.blood();
    const pool = state.substances;
    let html = '';
    for (const id of ids) {
      const sub = SUBSTANCES[id];
      if (!sub) continue;
      const v = Math.round((pool[id] || 0) * 10) / 10;
      const st = this.statusFor(id, v);
      html += `<div class="panel-item"><span class="pi-label">${sub.label}</span>` +
              `<span class="pi-value pi-${st}">${v}</span></div>`;
    }
    return html;
  },

  renderPanel(state, tab) {
    const tabs = [['blood', 'Кровь'], ['urine', 'Моча'], ['all', 'Всё']];
    let html = '<div class="an-tabs">' + tabs.map(([id, label]) =>
      `<button class="an-tab ${tab === id ? 'active' : ''}" data-an-tab="${id}">${label}</button>`
    ).join('') + '</div>';

    if (tab === 'all') {
      html += '<div class="panel-section-title">Кровь</div>' + this.renderTab(state, 'blood');
      html += '<div class="panel-section-title">Моча</div>' + this.renderTab(state, 'urine');
    } else {
      html += this.renderTab(state, tab);
    }
    return html;
  }
};
