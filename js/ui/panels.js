// panels.js — панель выбранного органа.
const Panels = {
  el: null,
  init() {
    this.el = document.getElementById('bottom-bar');
    this.el.innerHTML = '<div class="panel-hint">Нажми на орган, чтобы посмотреть его состояние</div>';
  },
  showOrgan(id, state) {
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st) return;
    const pool = state.pools[id] || {};
    const statusLabel = { normal: 'норма', inflamed: 'воспалён', disabled: 'отключён' }[st.status] || st.status;
    const chronicText = st.chronic ? ` · хроника: ${st.chronic}` : '';
    const topPool = ['oxygen', 'glucose', 'co2'].map(sid => {
      const label = SUBSTANCES[sid] ? SUBSTANCES[sid].label : sid;
      return `${label}: ${Math.round(pool[sid] || 0)}`;
    }).join(' · ');
    this.el.innerHTML =
      `<div class="panel-title">${o.label}</div>` +
      `<div class="panel-row">Здоровье: <b>${Math.round(st.health)}</b> · Износ: ${Math.round(st.wear)} · Резерв: ${Math.round(st.reserve)}</div>` +
      `<div class="panel-row">Статус: ${statusLabel}${chronicText} · Доступ: ${st.access}</div>` +
      `<div class="panel-row">Запасы органа: ${topPool}</div>`;
  }
};
