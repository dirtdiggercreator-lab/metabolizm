// signals.js — определяет активные симптомы и их тяжесть из состояния.
const Signals = {
  evaluate(state) {
    const out = [];
    for (const id in SYMPTOMS) {
      const sym = SYMPTOMS[id];
      let severity = 0, active = 0;
      for (const r of (sym.reasons || [])) {
        if (this._reasonActive(r, state)) {
          severity += (r.weight || 1);
          active++;
        }
      }
      if (active > 0) out.push({ symptomId: id, label: sym.label, severity });
    }
    state.signals = out;
  },

  _reasonActive(r, state) {
    if (r.type === 'substance') {
      const sub = SUBSTANCES[r.id];
      const v = state.substances[r.id];
      if (!sub || v === undefined) return false;
      if (r.mode === 'excess') return v > sub.excess;
      return v < sub.deficit;
    }
    if (r.type === 'indicator') {
      const v = state.indicators[r.id];
      if (v === undefined) return false;
      if (r.min !== undefined && v < r.min) return false;
      if (r.max !== undefined && v > r.max) return false;
      return true;
    }
    if (r.type === 'state') {
      const v = state[r.id];
      if (v === undefined) return false;
      return v > 70;
    }
    return false;
  },

  colorFor(sym, severity) {
    const t = sym.colorThresholds || { yellow: 1, orange: 2, red: 3 };
    if (severity >= t.red) return '#c94848';
    if (severity >= t.orange) return '#d98641';
    if (severity >= t.yellow) return '#d9c241';
    return '#8b95a5';
  }
};
