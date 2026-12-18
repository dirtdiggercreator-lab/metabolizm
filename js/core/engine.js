// engine.js — расчёт графа за тик (упрощённая версия: линии применяются по порядку,
// при нехватке ресурса линия берёт сколько есть; пропорциональный дележ — позже).
const Engine = {
  tick(state, dt) {
    for (const line of CHAINS) {
      if (!this._conditionsOk(line, state)) continue;
      this._applyLine(line, state, dt);
    }
  },

  _conditionsOk(line, state) {
    for (const c of (line.conditions || [])) {
      switch (c.type) {
        case 'substrate': {
          const v = state.substances[c.substance];
          if (v === undefined) return false;
          if (c.min !== undefined && v < c.min) return false;
          if (c.max !== undefined && v > c.max) return false;
          break;
        }
        case 'helper': {
          const v = state.substances[c.substance];
          if (v === undefined || v < c.min) return false;
          break;
        }
        case 'storageFull': {
          const v = state.substances[c.substance];
          if (v === undefined || v > c.max) return false;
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
    // доступный вход
    let available = Infinity;
    for (const inp of (line.inputs || [])) {
      const v = state.substances[inp.substance] || 0;
      available = Math.min(available, v / inp.amount);
    }
    if (available === Infinity) available = 0;

    // желаемый поток за тик
    const want = line.baseRate * dt;

    // ограничения
    const flow = Math.min(available, want, line.cap || Infinity);

    if (flow <= 0) return;

    // списать входы
    for (const inp of (line.inputs || [])) {
      state.substances[inp.substance] -= flow * inp.amount;
    }
    // начислить выходы (с учётом потерь)
    const lossFactor = 1 - (line.loss || 0);
    for (const out of (line.outputs || [])) {
      state.substances[out.substance] += flow * out.amount * lossFactor;
    }
  }
};
