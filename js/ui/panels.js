// panels.js — панель выбранного органа (справа): хеллбары + мини-схема.
const Panels = {
  el: null,
  miniCanvas: null,
  selectedId: null,

  init() {
    this.el = document.getElementById('organ-panel');
  },

  shortLabel(id) {
    const map = {
      oxygen: 'O₂', glucose: 'глюк', co2: 'CO₂',
      water: 'вода', amino: 'амин', lipids: 'липид', glycogen: 'глик'
    };
    return map[id] || (SUBSTANCES[id] ? SUBSTANCES[id].label : id);
  },

  statusScore(id, value) {
    const sub = SUBSTANCES[id];
    if (!sub) return 100;
    if (value < sub.deficit || value > sub.excess) return 0;
    if (value < sub.normMin || value > sub.normMax) return 50;
    return 100;
  },

  barColor(score) {
    const hue = Math.round(score * 1.2);
    return `hsl(${hue}, 70%, 55%)`;
  },

  makeBar(label, value, max, color) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return `<div class="op-bar-row"><span class="op-bar-label">${label}</span>` +
      `<div class="op-bar"><div class="op-bar-fill" style="width:${pct}%;background:${color}"></div>` +
      `<span class="op-bar-text">${Math.round(value)}</span></div></div>`;
  },

  showOrgan(id, state) {
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st || !this.el) return;
    this.selectedId = id;

    const health = st.health;
    const wear = st.wear;
    const reserveMax = o.reserveMax || 0;
    const reserve = st.reserve;

    const healthScore = Math.max(0, Math.min(100, health));
    const wearScore = Math.max(0, Math.min(100, 100 - wear * 2));
    const reserveScore = reserveMax > 0 ? Math.min(100, (reserve / reserveMax) * 100) : 100;

    let html = `<div class="organ-title">${o.label}</div>`;
    html += this.makeBar('здор.', health, 100, this.barColor(healthScore));
    html += this.makeBar('износ', wear, 100, this.barColor(wearScore));
    html += this.makeBar('резерв', reserve, reserveMax > 0 ? reserveMax : 100, this.barColor(reserveScore));

    const pool = state.pools[id] || {};
    const ids = ['oxygen', 'glucose', 'co2', 'water', 'amino', 'lipids'];
    if (id === 'liver') ids.push('glycogen');
    html += `<div class="op-section">Запасы</div>`;
    for (const sid of ids) {
      const sub = SUBSTANCES[sid];
      if (!sub) continue;
      const v = pool[sid] || 0;
      const score = this.statusScore(sid, v);
      html += this.makeBar(this.shortLabel(sid), v, 100, this.barColor(score));
    }

    html += `<canvas id="organ-mini"></canvas>`;
    this.el.innerHTML = html;
    this.el.style.display = 'block';
    this.miniCanvas = document.getElementById('organ-mini');
  },

  isOpen() {
    return this.el && this.el.style.display !== 'none';
  }
};
