// engine.js — расчёт графа за тик. Потоки идут между пулами узлов (органов/крови/мира).
const Engine = {
  tick(state, dt) {
    for (const line of CHAINS) {
      if (!this._conditionsOk(line, state)) continue;
      this._applyLine(line, state, dt);
    }
  },

  _conditionsOk(line, state) {
    for (const c of (line.conditions || [])) {
      const node = c.node || line.from;
      const pool = state.pools[node] || {};
      switch (c.type) {
        case 'substrate': {
          const v = pool[c.substance] || 0;
          if (c.min !== undefined && v < c.min) return false;
          if (c.max !== undefined && v > c.max) return false;
          break;
        }
        case 'helper': {
          const v = pool[c.substance] || 0;
          if (v < c.min) return false;
          break;
        }
        case 'storageFull': {
          const v = pool[c.substance] || 0;
          if (v > c.max) return false;
          break;
        }
        case 'access': {
          const o = state.organs[c.organ];
          if (!o) return false;
          if (o.access === 'disabled') return false;
          if (c.min === 'normal' && o.access !== 'normal') return false;
          break;
        }
        default: break;
      }
    }
    return true;
  },

  _applyLine(line, state, dt) {
    const fromPool = state.pools[line.from] || {};
    const toPool = state.pools[line.to] || {};

    let available = Infinity;
    for (const inp of (line.inputs || [])) {
      const v = fromPool[inp.substance] || 0;
      available = Math.min(available, v / inp.amount);
    }
    if (available === Infinity && (line.inputs || []).length > 0) available = 0;

    const want = line.baseRate * dt;
    const flow = Math.min(available, want, line.cap || Infinity);
    if (flow <= 0) return;

    for (const inp of (line.inputs || [])) {
      fromPool[inp.substance] = (fromPool[inp.substance] || 0) - flow * inp.amount;
    }
    const lossFactor = 1 - (line.loss || 0);
    for (const out of (line.outputs || [])) {
      const cur = toPool[out.substance] || 0;
      toPool[out.substance] = Math.min(100, cur + flow * out.amount * lossFactor);
    }
  }
};
