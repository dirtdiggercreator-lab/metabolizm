// panels.js — панель выбранного органа (нижняя полоса).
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
    const statusLabel = { normal: 'норма', inflamed: 'воспалён', disabled: 'отключён' }[st.status] || st.status;
    const chronicText = st.chronic ? ` · хроника: ${st.chronic}` : '';
    this.el.innerHTML =
      `<div class="panel-title">${o.label}</div>` +
      `<div class="panel-row">Здоровье: <b>${Math.round(st.health)}</b> · Износ: ${Math.round(st.wear)} · Резерв: ${Math.round(st.reserve)}</div>` +
      `<div class="panel-row">Статус: ${statusLabel}${chronicText} · Доступ: ${st.access}</div>`;
  }
};
