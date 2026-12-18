// panels.js — панель выбранного органа: хеллбары + мини-схема.
const Panels = {
  el: null,
  miniCanvas: null,
  selectedId: null,

  // direct: 100 = зелёный (больше — лучше); inverse: 0 = зелёный (меньше — лучше)
  substanceDirection: {
    oxygen: 'direct', glucose: 'direct', amino: 'direct', lipids: 'direct',
    glycogen: 'direct', water: 'direct', iron: 'direct', calcium: 'direct',
    sodium: 'direct', potassium: 'direct', trace: 'direct',
    insulin: 'direct', glucagon: 'direct', hormones: 'direct',
    co2: 'inverse', waste: 'inverse'
  },

  init() { this.el = document.getElementById('organ-panel'); },

  shortLabel(id) {
    const map = {
      oxygen: 'O₂', glucose: 'глюк', co2: 'CO₂',
      water: 'вода', amino: 'амин', lipids: 'липид', glycogen: 'глик'
    };
    return map[id] || (SUBSTANCES[id] ? SUBSTANCES[id].label : id);
  },

  barColor(score) {
    const s = Math.max(0, Math.min(100, score));
    const hue = Math.round(s * 1.2);
    return `hsl(${hue}, 70%, 55%)`;
  },

  bar(label, text, score) {
    const s = Math.max(0, Math.min(100, score));
    return `<div class="op-bar-row"><span class="op-bar-label">${label}</span>` +
      `<div class="op-bar"><div class="op-bar-fill" style="width:${s}%;background:${this.barColor(s)}"></div>` +
      `<span class="op-bar-text">${text}</span></div></div>`;
  },

  showOrgan(id, state) {
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st || !this.el) return;
    this.selectedId = id;

    let html = `<div class="organ-title">${o.label}</div>`;
    html += this.bar('здор.', Math.round(st.health), st.health);              // direct
    html += this.bar('износ', Math.round(st.wear), 100 - st.wear);            // inverse
    const reserveMax = o.reserveMax || 100;
    const reserveScore = reserveMax > 0 ? (st.reserve / reserveMax) * 100 : 100;
    html += this.bar('резерв', Math.round(st.reserve), reserveScore);         // direct

    const pool = state.pools[id] || {};
    const ids = ['oxygen', 'glucose', 'co2', 'water', 'amino', 'lipids'];
    if (id === 'liver') ids.push('glycogen');
    html += `<div class="op-section">Запасы</div>`;
    for (const sid of ids) {
      const sub = SUBSTANCES[sid];
      if (!sub) continue;
      const v = pool[sid] || 0;
      const dir = this.substanceDirection[sid] || 'direct';
      const score = dir === 'inverse' ? (100 - v) : v;
      html += this.bar(this.shortLabel(sid), Math.round(v), score);
    }

    html += `<button class="op-debug-btn" id="debug-damage-btn">Debug: -20 HP</button>`;
    html += `<canvas id="organ-mini"></canvas>`;
    this.el.innerHTML = html;
    this.el.style.display = 'block';
    this.miniCanvas = document.getElementById('organ-mini');
    const dbg = document.getElementById('debug-damage-btn');
    if (dbg) dbg.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetSt = state.organs[id];
      if (targetSt) targetSt.health = Math.max(0, targetSt.health - 20);
    });
  },

  isOpen() {
    return this.el && this.el.style.display !== 'none';
  }
};
