// panels.js — панель выбранного органа (справа от тела).
const Panels = {
  el: null,
  bottom: null,
  init() {
    this.bottom = document.getElementById('bottom-bar');
    this.bottom.innerHTML = '<div class="panel-hint">Нажми на орган, чтобы посмотреть его состояние</div>';
    this.el = document.getElementById('organ-panel');
  },
  showOrgan(id, state) {
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st || !this.el) return;
    const pool = state.pools[id] || {};
    const statusLabel = { normal: 'норма', inflamed: 'воспалён', disabled: 'отключён' }[st.status] || st.status;
    const chronicText = st.chronic ? ` · хроника: ${st.chronic}` : '';
    const topPool = ['oxygen', 'glucose', 'co2'].map(sid => {
      const label = SUBSTANCES[sid] ? SUBSTANCES[sid].label : sid;
      return `${label}: ${Math.round(pool[sid] || 0)}`;
    }).join(' · ');
    this.el.style.display = 'block';
    this.el.innerHTML =
      `<div class="organ-title">${o.label}</div>` +
      `<div>Здоровье: <b>${Math.round(st.health)}</b> · Износ: ${Math.round(st.wear)}</div>` +
      `<div>Резерв: ${Math.round(st.reserve)} · Статус: ${statusLabel}${chronicText}</div>` +
      `<div>Доступ: ${st.access}</div>` +
      `<div>Запасы: ${topPool}</div>`;
  }
};
