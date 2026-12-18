// analyses.js — данные для панели «Анализы» (кровь / моча / всё).
const Analyses = {
  blood() {
    // что циркулирует в крови — берём из пула blood
    return ['oxygen', 'co2', 'glucose', 'amino', 'lipids', 'water', 'waste',
            'iron', 'calcium', 'sodium', 'potassium', 'trace',
            'insulin', 'glucagon', 'hormones', 'glycogen'];
  },
  urine() {
    // что выводится почками — упрощённо: вода, отходы, электролиты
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
    const pool = tab === 'urine' ? state.substances : state.substances;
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
  }
};
