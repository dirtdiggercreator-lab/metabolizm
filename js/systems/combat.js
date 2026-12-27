// combat.js — вторжения/иммунитет: подготовка (пауза, вложение ресурсов) → бой (тапы) → итог.
const Combat = {
  timer: null,
  _last: 0,
  _bound: false,

  init(state) {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (Loop.paused || state.criticalPause || state.dead) return;
      if (state.activeInvasion) return;
      if (Events && Events.current) return;
      const po = document.getElementById('panel-overlay');
      if (po && po.style.display === 'flex') return;
      if (Logger && Logger.visible) return;
      if (State.ageYears(state) < 2) return;
      if (Math.random() < 0.5) {
        const pool = ['poisoning', 'virus', 'bacteria', 'trauma'];
        this.trigger(state, pool[Math.floor(Math.random() * pool.length)]);
      }
    }, 30000);
  },

  trigger(state, invasionId) {
    if (state.activeInvasion) return false;
    const inv = INVASIONS[invasionId];
    if (!inv) return false;
    const foci = [];
    for (let i = 0; i < inv.fociCount; i++) foci.push({ hp: inv.focusHp, maxHp: inv.focusHp });
    state.activeInvasion = {
      invasionId,
      organId: inv.organId,
      foci,
      timeLeft: inv.durationSec,
      power: 0,
      invested: { glucose: 0, amino: 0, trace: 0 },
      phase: 'prep'
    };
    Loop.setPaused(true);
    this._last = performance.now();
    this.showOverlay(state);
    if (typeof State.pushHistory === 'function') State.pushHistory(state, 'event', 'Вторжение: ' + inv.label);
    return true;
  },

  startBattle(state) {
    const a = state.activeInvasion;
    if (!a) return;
    a.phase = 'battle';
    Loop.setPaused(false);
    this._last = performance.now();
    this.renderOverlay(state);
  },

  invest(state, substance, amount) {
    const a = state.activeInvasion;
    if (!a) return;
    const blood = state.pools.blood;
    const have = Math.floor(blood[substance] || 0);
    const take = Math.min(amount, have);
    if (take <= 0) return;
    blood[substance] = Math.max(0, (blood[substance] || 0) - take);
    a.invested[substance] = (a.invested[substance] || 0) + take;
    const mult = { glucose: 1, amino: 1.8, trace: 2.5 }[substance] || 1;
    a.power += take * mult;
    this.renderOverlay(state);
  },

  tap(state, idx) {
    const a = state.activeInvasion;
    if (!a || a.phase !== 'battle') return;
    const inv = INVASIONS[a.invasionId];
    const focus = a.foci[idx];
    if (!focus || focus.hp <= 0) return;
    if (a.power < inv.tapCost) return;
    a.power -= inv.tapCost;
    focus.hp = Math.max(0, focus.hp - inv.tapDamage);
    if (a.foci.every(f => f.hp <= 0)) {
      this.finish(state, true);
      return;
    }
    this.renderOverlay(state);
  },

  tick(state) {
    const a = state.activeInvasion;
    if (!a || a.phase !== 'battle') return;
    const now = performance.now();
    const speed = (typeof Loop !== 'undefined' && Loop.speed) ? Loop.speed : 1;
    const dt = Math.min(0.5, (now - this._last) / 1000) * speed;
    this._last = now;
    const inv = INVASIONS[a.invasionId];
    a.timeLeft -= dt;
    for (const f of a.foci) {
      if (f.hp > 0) f.hp = Math.min(f.maxHp * 1.5, f.hp + inv.spreadPerSec * dt);
    }
    const organ = state.organs[inv.organId];
    if (organ) organ.health = Math.max(0, organ.health - inv.organDamagePerSec * dt);
    if (a.timeLeft <= 0) {
      this.finish(state, false);
      return;
    }
    this.renderOverlay(state);
  },

  finish(state, win) {
    const a = state.activeInvasion;
    if (!a) return;
    const inv = INVASIONS[a.invasionId];
    state.activeInvasion = null;

    const eff = inv.aftermath || {};
    for (const k in eff) {
      const v = eff[k];
      const mult = win ? 0.6 : 1.4;
      if (k === 'inflammation') {
        state.inflammation = Math.max(0, Math.min(100, (state.inflammation || 0) + v * mult));
      } else if (k === 'sleepiness' || k === 'muscleFatigue') {
        state[k] = Math.max(0, Math.min(100, (state[k] || 0) + v * mult));
      } else if (k.endsWith('Health')) {
        const organId = k.replace('Health', '');
        if (state.organs[organId]) {
          state.organs[organId].health = Math.max(0, Math.min(100, state.organs[organId].health + v * mult));
        }
      }
    }

    const overlay = document.getElementById('invasion-overlay');
    if (overlay) overlay.style.display = 'none';

    if (typeof State.pushHistory === 'function') {
      State.pushHistory(state, 'event', (win ? 'Победа: ' : 'Поражение: ') + inv.label);
    }
  },

  showOverlay(state) {
    const overlay = document.getElementById('invasion-overlay');
    if (!overlay) return;
    overlay.style.display = 'flex';
    this._bindOnce();
    this.renderOverlay(state);
  },

  _bindOnce() {
    if (this._bound) return;
    this._bound = true;
    const startBtn = document.getElementById('inv-start');
    if (startBtn) startBtn.addEventListener('click', () => this.startBattle(window.__state));
    document.querySelectorAll('#inv-invest button').forEach(btn => {
      btn.addEventListener('click', () => this.invest(window.__state, btn.dataset.sub, 10));
    });
  },

  renderOverlay(state) {
    const a = state.activeInvasion;
    const overlay = document.getElementById('invasion-overlay');
    if (!a || !overlay) return;
    const inv = INVASIONS[a.invasionId];
    const organ = ORGANS[inv.organId];

    document.getElementById('inv-title').textContent = inv.icon + ' ' + inv.label;
    document.getElementById('inv-organ').textContent = 'Орган: ' + (organ ? organ.label : inv.organId);
    document.getElementById('inv-timer').textContent = 'Осталось: ' + Math.max(0, Math.ceil(a.timeLeft)) + ' с';
    document.getElementById('inv-power').textContent = 'Сила иммунитета: ' + Math.floor(a.power);

    const fociEl = document.getElementById('inv-foci');
    let html = '';
    for (let i = 0; i < a.foci.length; i++) {
      const f = a.foci[i];
      const dead = f.hp <= 0;
      html += `<button class="inv-focus ${dead ? 'dead' : ''}" data-focus="${i}" ${dead ? 'disabled' : ''}>` +
              `<span class="inv-focus-hp">${Math.ceil(f.hp)}</span></button>`;
    }
    fociEl.innerHTML = html;

    fociEl.querySelectorAll('.inv-focus').forEach(btn => {
      if (btn.disabled) return;
      btn.addEventListener('click', () => this.tap(window.__state, Number(btn.dataset.focus)));
    });

    const startBtn = document.getElementById('inv-start');
    if (startBtn) startBtn.style.display = (a.phase === 'prep') ? 'block' : 'none';
  }
};
