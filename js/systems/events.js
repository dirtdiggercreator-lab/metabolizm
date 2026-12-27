// events.js — таймер событий (30с реального), выбор по этапу/чертам, привычки (порог 3, блок), затухание.
const Events = {
  timer: null,
  decayTimer: null,
  current: null,
  el: null,
  modal: null,

  init(state) {
    this.modal = document.getElementById('event-overlay');
    const closeBtn = document.getElementById('event-continue');
    if (closeBtn) closeBtn.addEventListener('click', () => this.hide());
    this.start(state);
  },

  start(state) {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (Loop.paused || state.criticalPause || state.dead) return;
      if (this.current) return;
      if (document.getElementById('panel-overlay').style.display === 'flex') return;
      if (Logger && Logger.visible) return;
      if (state.activeInvasion) return;
      if (state.habitBlocked) {
        for (const k in state.habitBlocked) {
          if (state.habitBlocked[k] > 0) state.habitBlocked[k]--;
        }
      }
      this.trigger(state);
    }, 30000);

    if (this.decayTimer) clearInterval(this.decayTimer);
    this.decayTimer = setInterval(() => {
      const h = state.habits || {};
      for (const k in h) {
        if (h[k] > 0) h[k] = Math.max(0, h[k] - 0.5);
      }
    }, 60000);
  },

  pick(state) {
    const stage = state.stage;
    const age = State.ageYears(state);
    const pool = EVENTS.filter(e => {
      if (!e.stages.includes(stage)) return false;
      if (e.ageMin !== undefined && age < e.ageMin) return false;
      if (e.ageMax !== undefined && age > e.ageMax) return false;
      if (state.lastEventId === e.id) return false;
      return true;
    });
    if (!pool.length) return null;
    const scored = [];
    let total = 0;
    for (const ev of pool) {
      let w = 1;
      for (const tag of (ev.tags || [])) {
        w += TraitSystem.tagWeight(state, tag);
      }
      // привычки: если привычка закреплена, событие чаще
      for (const tag of (ev.tags || [])) {
        const h = (state.habits && state.habits[tag]) || 0;
        if (h >= 2) w *= 1.5;
        if ((state.habitBlocked && state.habitBlocked[tag]) > 0) w *= 3;
      }
      scored.push({ ev, w });
      total += w;
    }
    let r = Math.random() * total;
    for (const s of scored) {
      r -= s.w;
      if (r <= 0) return s.ev;
    }
    return scored[0].ev;
  },

  trigger(state) {
    const ev = this.pick(state);
    if (!ev) return;
    this.current = ev;
    state.lastEventId = ev.id;
    this.showCard(state, ev);
  },

  showCard(state, ev) {
    if (!this.modal) return;
    // пауза
    if (typeof pauseForOverlay === 'function') pauseForOverlay();

    const title = document.getElementById('event-title');
    const text = document.getElementById('event-text');
    const buttons = document.getElementById('event-buttons');
    title.textContent = 'Событие';
    text.textContent = ev.text;
    buttons.innerHTML = '';

    // определить заблокированные привычки
    const blockedTags = [];
    for (const c of ev.choices) {
      if (c.tag && (state.habitBlocked && state.habitBlocked[c.tag] > 0)) blockedTags.push(c.tag);
    }

    let choices = ev.choices;
    if (blockedTags.length > 0) {
      // принудительно: оставить только choice с этим тегом
      const forced = ev.choices.filter(c => c.tag && blockedTags.includes(c.tag));
      if (forced.length > 0) choices = forced;
    }

    for (const c of choices) {
      const btn = document.createElement('button');
      btn.className = 'menu-btn';
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        const pendingInv = this.applyChoice(state, ev, c, blockedTags.length > 0);
        this.hide();
        if (pendingInv && typeof Combat !== 'undefined') Combat.trigger(state, pendingInv);
      });
      buttons.appendChild(btn);
    }

    this.modal.style.display = 'flex';
  },

  hide() {
    if (this.modal) this.modal.style.display = 'none';
    this.current = null;
    if (typeof resumeAfterOverlay === 'function') resumeAfterOverlay();
  },

  applyChoice(state, ev, choice, forced) {
    const mods = state.traitMods || {};
    const eff = choice.effects || {};
    const blood = state.pools.blood;

    let pendingInvasion = null;
    for (const k in eff) {
      const v = eff[k];
      if (k === 'invasion') { pendingInvasion = v; continue; }
      if (k === 'invChance') continue;
      if (k === 'stress') { if (v) state.brainMode = 'stress'; continue; }
      if (k === 'brainMode') { state.brainMode = v; continue; }
      if (k === 'glucose' && choice.tag === 'sweets') {
        blood.glucose = Math.min(100, Math.max(0, blood.glucose + v * (mods.sweetGlucoseMult || 1)));
        continue;
      }
      if (k.endsWith('Health')) {
        const organ = k.replace('Health', '');
        if (state.organs[organ]) {
          let dmg = v;
          if (organ === 'liver' && mods.liverDamageMult) dmg *= mods.liverDamageMult;
          if (v < 0 && typeof Settings !== 'undefined') dmg *= Settings.damageMult(state);
          state.organs[organ].health = Math.max(0, Math.min(100, state.organs[organ].health + dmg));
        }
        continue;
      }
      if (k === 'sleepiness' && choice.tag === 'stress' && mods.stressMult) {
        state.sleepiness = Math.max(0, Math.min(100, state.sleepiness + v * mods.stressMult));
        continue;
      }
      if (k === 'sleepiness' || k === 'muscleFatigue' || k === 'stomach' || k === 'fullness' || k === 'thirst') {
        state[k] = Math.max(0, Math.min(100, (state[k] || 0) + v * (k === 'muscleFatigue' ? (mods.fatigueGain || 1) : 1)));
        continue;
      }
      if (blood[k] !== undefined) {
        blood[k] = Math.max(0, Math.min(100, blood[k] + v));
      }
    }

    // привычки
    if (choice.tag) {
      if (!state.habits) state.habits = {};
      if (!state.habitBlocked) state.habitBlocked = {};

      if (state.habitBlocked[choice.tag] > 0) {
        state.habitBlocked[choice.tag] = Math.max(0, state.habitBlocked[choice.tag] - 1);
        state.habits[choice.tag] = 1; // после срыва счётчик = 1
      } else {
        const gain = (state.traits && state.traits.includes('hedonist') && (choice.tag === 'alcohol' || choice.tag === 'sweets')) ? 2 : 1;
        state.habits[choice.tag] = (state.habits[choice.tag] || 0) + gain;
        if (state.habits[choice.tag] >= 3) {
          state.habitBlocked[choice.tag] = 3; // 3 следующих события принудительны
        }
      }
    }
    if (State.pushHistory) State.pushHistory(state, 'event', choice.label);
    if (typeof Logger !== 'undefined' && Logger.log) {
      Logger.log('СОБЫТИЕ: ' + ev.id + ' -> ' + choice.label + (forced ? ' (принудительно)' : ''));
    }
  }
};
