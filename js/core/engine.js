// engine.js — расчёт графа за тик. Потоки между пулами узлов + авто-дыхание (feedback) + затухание гормонов.
const Engine = {
  tick(state, dt) {
    if (typeof Stages !== 'undefined') Stages.update(state);
    for (const line of CHAINS) {
      if (!this._conditionsOk(line, state)) continue;
      this._applyLine(line, state, dt);
    }
    this._decay(state, dt);
    if (typeof Wishes !== 'undefined') Wishes.tick(state, dt);
    if (typeof Organs !== 'undefined') {
      Organs.updateWear(state, dt);
      Organs.computeWearTotal(state);
      if (Organs.updateFat) Organs.updateFat(state);
      if (Organs.updateTone) Organs.updateTone(state);
      Organs.applyDamage(state, dt);
      Organs.checkDeath(state, dt);
      Organs.applyRepair(state, dt);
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
          if (c.min !== undefined && v < c.min) return false;
          if (c.max !== undefined && v > c.max) return false;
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

    // авто-регуляция (например, дыхание учащается при низком O2)
    let rate = line.baseRate;
    if (line.feedback) {
      const fb = line.feedback;
      const pool = state.pools[fb.node] || {};
      const v = pool[fb.substance] || 0;
      if (v < fb.low) {
        const span = fb.span || 15;
        const t = Math.min(1, (fb.low - v) / span);
        rate *= 1 + t * (fb.lowMultiplier - 1);
      } else if (v > fb.high) {
        const span = fb.span || 15;
        const t = Math.min(1, (v - fb.high) / span);
        rate *= 1 - t * (1 - fb.highMultiplier);
      }
    }

    // режим мозга и этап: множители к потреблению
    if (line.consumption) {
      const mm = (BALANCE.brainModeMultipliers && BALANCE.brainModeMultipliers[state.brainMode]) || 1;
      const sm = (BALANCE.stageDemandMultipliers && BALANCE.stageDemandMultipliers[state.stage]) || 1;
      rate *= mm * sm;
    }

    // черта «Быстрый метаболизм»: расход глюкозы выше
    if (state.traitMods && state.traitMods.glucoseBurn && line.inputs) {
      for (const inp of line.inputs) {
        if (inp.substance === 'glucose') { rate *= state.traitMods.glucoseBurn; break; }
      }
    }

    const want = rate * dt;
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
  },

  _decay(state, dt) {
    const blood = state.pools.blood;
    if (!blood) return;
    for (const sid in SUBSTANCES) {
      const sub = SUBSTANCES[sid];
      if (!sub.decayRate) continue;
      blood[sid] = Math.max(0, (blood[sid] || 0) - sub.decayRate * dt);
    }
  }
};
