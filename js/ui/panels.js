// panels.js — панель выбранного органа: хеллбары + мини-схема, с обновлением каждый тик.
const Panels = {
  el: null,
  miniCanvas: null,
  selectedId: null,

  substanceDirection: {
    oxygen: 'direct', glucose: 'direct', amino: 'direct', lipids: 'direct',
    glycogen: 'direct', water: 'direct', iron: 'direct', calcium: 'direct',
    sodium: 'direct', potassium: 'direct', trace: 'direct',
    insulin: 'direct', glucagon: 'direct', hormones: 'direct',
    co2: 'inverse', waste: 'inverse'
  },

  init() {
    this.el = document.getElementById('organ-panel');
    if (this.el) {
      this.el.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;   // Debug-кнопка работает как обычно
        Scheme.selected = null;
        this.hide();
        Scheme.draw();
      });
    }
  },

  shortLabel(id) {
    const map = { oxygen:'O₂', glucose:'глюк', co2:'CO₂', water:'вода', amino:'амин', lipids:'липид', glycogen:'глик' };
    return map[id] || (SUBSTANCES[id] ? SUBSTANCES[id].label : id);
  },

  barColor(score) {
    const s = Math.max(0, Math.min(100, score));
    // норма — голубой (в стиле игры), при ухудшении — жёлтый/красный
    if (s >= 70) return '#4fd1c5';
    if (s >= 40) {
      const t = (70 - s) / 30;
      const r = Math.round(79 + (217 - 79) * t);
      const g = Math.round(209 + (164 - 209) * t);
      const b = Math.round(197 + (65 - 197) * t);
      return `rgb(${r},${g},${b})`;
    }
    return '#ff6b6b';
  },

  barRow(key, label, value, score) {
    const s = Math.max(0, Math.min(100, score));
    return `<div class="op-bar-row"><span class="op-bar-label">${label}</span>` +
      `<div class="op-bar"><div class="op-bar-fill" id="op-fill-${key}" style="width:${s}%;background:${this.barColor(s)};box-shadow:0 0 8px ${this.barColor(s)}"></div>` +
      `<span class="op-bar-text" id="op-text-${key}">${Math.round(value)}</span></div></div>`;
  },

  showOrgan(id, state) {
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st || !this.el) return;
    this.selectedId = id;

    let html = `<div class="organ-title">${o.label}</div>`;
    html += this.barRow('health', 'здор.', st.health, st.health);
    html += this.barRow('wear', 'износ', st.wear, 100 - st.wear);
    const reserveMax = o.reserveMax || 100;
    const reserveScore = reserveMax > 0 ? (st.reserve / reserveMax) * 100 : 100;
    html += this.barRow('reserve', 'резерв', st.reserve, reserveScore);

    const pool = state.pools[id] || {};
    const ids = ['oxygen','glucose','co2','water','amino','lipids'];
    if (id === 'liver') ids.push('glycogen');
    html += `<div class="op-section">Запасы</div>`;
    for (const sid of ids) {
      const sub = SUBSTANCES[sid];
      if (!sub) continue;
      const v = pool[sid] || 0;
      const dir = this.substanceDirection[sid] || 'direct';
      const score = dir === 'inverse' ? (100 - v) : v;
      html += this.barRow(sid, this.shortLabel(sid), v, score);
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

  update(state) {
    if (!this.selectedId || !this.isOpen()) return;
    const id = this.selectedId;
    const o = ORGANS[id];
    const st = state.organs[id];
    if (!o || !st) return;

    const setBar = (key, score, text) => {
      const fill = document.getElementById('op-fill-' + key);
      const txt = document.getElementById('op-text-' + key);
      const s = Math.max(0, Math.min(100, score));
      if (fill) { const col = this.barColor(s); fill.style.width = s + '%'; fill.style.background = col; fill.style.boxShadow = '0 0 8px ' + col; }
      if (txt) txt.textContent = text;
    };

    setBar('health', st.health, Math.round(st.health));
    setBar('wear', 100 - st.wear, Math.round(st.wear));
    const reserveMax = o.reserveMax || 100;
    const reserveScore = reserveMax > 0 ? (st.reserve / reserveMax) * 100 : 100;
    setBar('reserve', reserveScore, Math.round(st.reserve));

    const pool = state.pools[id] || {};
    const ids = ['oxygen','glucose','co2','water','amino','lipids'];
    if (id === 'liver') ids.push('glycogen');
    for (const sid of ids) {
      const sub = SUBSTANCES[sid];
      if (!sub) continue;
      const v = pool[sid] || 0;
      const dir = this.substanceDirection[sid] || 'direct';
      const score = dir === 'inverse' ? (100 - v) : v;
      setBar(sid, score, Math.round(v));
    }
  },

  hide() {
    this.selectedId = null;
    if (this.el) this.el.style.display = 'none';
  },

  isOpen() {
    return this.el && this.el.style.display !== 'none';
  }
};
