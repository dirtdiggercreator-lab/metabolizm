// wishes.js — доступность, активация, кулдауны, физиологические параметры.
const Wishes = {
  _clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },

  // проверка условий доступности
  conditionsOk(wish, state) {
    for (const c of (wish.conditions || [])) {
      switch (c.type) {
        case 'fullness': {
          let blocked = false;
          if (c.min !== undefined && state.fullness < c.min) blocked = true;
          if (c.max !== undefined && state.fullness > c.max) blocked = true;
          if (blocked) {
            // при реальном голоде (дефицит глюкозы/аминокислот/жиров в крови) едим, несмотря на сытость
            const b = state.pools.blood;
            const hungry = (b.glucose < SUBSTANCES.glucose.deficit)
                        || (b.amino < SUBSTANCES.amino.deficit)
                        || (b.lipids < SUBSTANCES.lipids.deficit);
            if (!hungry) return false;
          }
          break;
        }
        case 'stomach':
          if (c.min !== undefined && state.stomach < c.min) return false;
          if (c.max !== undefined && state.stomach > c.max) return false;
          break;
        case 'thirst':
          if (c.min !== undefined && state.thirst < c.min) return false;
          if (c.max !== undefined && state.thirst > c.max) return false;
          break;
        case 'sleepiness':
          if (c.min !== undefined && state.sleepiness < c.min) return false;
          if (c.max !== undefined && state.sleepiness > c.max) return false;
          break;
        case 'muscleFatigue':
          if (c.min !== undefined && state.muscleFatigue < c.min) return false;
          if (c.max !== undefined && state.muscleFatigue > c.max) return false;
          break;
        case 'oxygenLow': {
          const v = (state.pools.blood && state.pools.blood.oxygen) || 0;
          if (c.max !== undefined && v > c.max) return false;
          break;
        }
      }
    }
    return true;
  },

  cooldownLeft(wishId, state) {
    return (state.wishesCooldowns && state.wishesCooldowns[wishId]) || 0;
  },

  canActivate(wishId, state) {
    const w = WISHES[wishId];
    if (!w) return { ok: false, reason: 'нет' };
    if (this.cooldownLeft(wishId, state) > 0) return { ok: false, reason: 'ждём' };
    if (!this.conditionsOk(w, state)) return { ok: false, reason: 'нельзя' };
    return { ok: true };
  },

  activate(wishId, state) {
    const chk = this.canActivate(wishId, state);
    if (!chk.ok) return chk;
    const w = WISHES[wishId];
    const blood = state.pools.blood;

    // вещества
    if (w.gives) {
      for (const g of w.gives) {
        const cur = blood[g.substance] || 0;
        blood[g.substance] = this._clamp(cur + g.amount, 0, 100);
      }
    }

    // еда/питьё набивают желудок и сытость
    if (w.category === 'food') {
      state.stomach = this._clamp(state.stomach + 22, 0, 100);
      state.fullness = this._clamp(state.fullness + 18, 0, 100);
    }
    if (w.category === 'drink') {
      state.stomach = this._clamp(state.stomach + 10, 0, 100);
      state.thirst = this._clamp(state.thirst - 25, 0, 100);
    }

    // эффект на режим мозга
    if (w.effect && w.effect.brainMode) {
      state.brainMode = w.effect.brainMode;
    }

    // кулдаун
    if (!state.wishesCooldowns) state.wishesCooldowns = {};
    state.wishesCooldowns[wishId] = w.cooldown || 0;

    return { ok: true };
  },

  // физиология и кулдауны за тик
  tick(state, dt) {
    // кулдауны
    const cd = state.wishesCooldowns || {};
    for (const id in cd) {
      if (cd[id] > 0) cd[id] = Math.max(0, cd[id] - dt);
    }

    const bm = state.brainMode || 'rest';
    state.stomach = this._clamp(state.stomach - BALANCE.stomachEmptyRate * dt, 0, 100);
    state.fullness = this._clamp(state.fullness - BALANCE.fullnessDecayPerTick * dt, 0, 100);
    state.thirst  = this._clamp(state.thirst + BALANCE.thirstDecayPerTick * dt, 0, 100);

    if (bm === 'sleep') {
      state.sleepiness = this._clamp(state.sleepiness - BALANCE.sleepinessDecaySleep * dt, 0, 100);
      state.muscleFatigue = this._clamp(state.muscleFatigue - BALANCE.muscleFatigueDecayRest * dt, 0, 100);
    } else if (bm === 'active' || bm === 'stress') {
      state.sleepiness = this._clamp(state.sleepiness + BALANCE.sleepinessGainActive * dt, 0, 100);
      state.muscleFatigue = this._clamp(state.muscleFatigue + BALANCE.muscleFatigueGainActive * dt, 0, 100);
    } else {
      state.muscleFatigue = this._clamp(state.muscleFatigue - BALANCE.muscleFatigueDecayRest * dt, 0, 100);
    }
  },

  // html для панели
  render(state) {
    const groups = { food: 'Еда', drink: 'Питьё', air: 'Дыхание', mode: 'Режим' };
    let html = '';
    for (const grp of ['food','drink','air','mode']) {
      const ids = WISH_ORDER.filter(id => WISHES[id].category === grp);
      if (!ids.length) continue;
      html += `<div class="panel-section-title">${groups[grp]}</div>`;
      html += '<div class="wish-grid">';
      for (const id of ids) {
        const w = WISHES[id];
        const chk = this.canActivate(id, state);
        const cdLeft = Math.ceil(this.cooldownLeft(id, state));
        let statusText = '';
        if (!chk.ok) {
          if (chk.reason === 'ждём') statusText = `через ${cdLeft} с`;
          else statusText = 'нельзя';
        }
        const cls = chk.ok ? 'wish-btn' : 'wish-btn disabled';
        html += `<button class="${cls}" data-wish="${id}">` +
                `<span class="wish-icon">${w.icon}</span>` +
                `<span class="wish-label">${w.label}</span>` +
                (statusText ? `<span class="wish-status">${statusText}</span>` : '') +
                `</button>`;
      }
      html += '</div>';
    }
    return html;
  }
};
