// logger.js — сбор логов и оверлей для отладки.
const Logger = {
  entries: [],
  maxEntries: 500,
  el: null,
  overlay: null,
  visible: false,
  _lastSignalKey: '',

  init() {
    this.overlay = document.getElementById('log-overlay');
    this.el = document.getElementById('log-content');
    const btn = document.getElementById('log-btn');
    if (btn) btn.addEventListener('click', () => this.toggle());
    const close = document.getElementById('log-close');
    if (close) close.addEventListener('click', () => this.toggle(false));
    const copy = document.getElementById('log-copy');
    if (copy) copy.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(this.entries.join('\n'));
    });
  },

  log(text) {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    this.entries.push(`[${hh}:${mm}:${ss}] ${text}`);
    if (this.entries.length > this.maxEntries) this.entries.shift();
    if (this.visible) this.render();
  },

  render() {
    if (!this.el) return;
    this.el.textContent = this.entries.join('\n');
    this.el.scrollTop = this.el.scrollHeight;
  },

  toggle(force) {
    this.visible = force !== undefined ? force : !this.visible;
    if (this.overlay) this.overlay.style.display = this.visible ? 'flex' : 'none';
    if (this.visible) this.render();
    if (typeof this.onVisibilityChange === 'function') this.onVisibilityChange(this.visible);
  },

  logTraits(state) {
    const t = (state.traits || []).map(id => (TRAITS[id] ? TRAITS[id].label : id)).join(', ');
    this.log('ЧЕРТЫ: ' + t);
  },

  snapshot(state) {
    const s = state.substances;
    const ind = state.indicators;
    const sig = state.signals.map(x => x.label).join(',') || '—';
    const f = v => (v === undefined ? 0 : v).toFixed(1);
    this.log(
      `t=${state.elapsedSeconds.toFixed(1)} возр=${State.ageYears(state).toFixed(1)} ` +
      `этап=${state.stage} режим=${state.brainMode} ` +
      `O2=${f(s.oxygen)} CO2=${f(s.co2)} глю=${f(s.glucose)} H2O=${f(s.water)} ` +
      `отх=${f(s.waste)} амин=${f(s.amino)} жел=${f(s.iron)} ` +
      `инс=${f(s.insulin)} глк=${f(s.glucagon)} ` +
      `пульс=${ind.pulse} АД=${ind.pressure} t=${ind.temperature} SpO2=${ind.spo2} дых=${ind.respiration} ` +
      `infl=${Math.round(state.inflammation||0)} inv=${state.activeInvasion ? state.activeInvasion.invasionId : '—'} жир=${(state.pools.fat && state.pools.fat.fat || 0).toFixed(0)} тонус=${state.tone} желуд=${Math.round(state.stomach)} сыт=${Math.round(state.fullness)} изн=${(state.wearTotal||0).toFixed(1)} hp(бр/ср/лг/мш/пч)=${Math.round(state.organs.brain.health)}/${Math.round(state.organs.heart.health)}/${Math.round(state.organs.lungs.health)}/${Math.round(state.organs.muscles.health)}/${Math.round(state.organs.liver.health)} ` +
      `сигн=[${sig}]`
    );
  },

  checkEvents(state) {
    const key = state.signals.map(x => x.symptomId).sort().join(',');
    if (key !== this._lastSignalKey) {
      if (key) {
        const list = state.signals.map(x => `${x.label}(${x.severity})`).join(', ');
        this.log(`СИГНАЛЫ: ${list}`);
      } else {
        this.log('СИГНАЛЫ: сняты');
      }
      this._lastSignalKey = key;
    }
  }
};
