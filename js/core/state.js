// state.js — состояние организма. Пулы веществ у каждого узла свои.
const State = {
  create() {
    const pools = {};
    pools.world = {};
    pools.fat = { fat: BALANCE.startFatStore };

    pools.blood = {};
    for (const id in SUBSTANCES) pools.blood[id] = SUBSTANCES[id].startValue;

    const organs = {};
    for (const id in ORGANS) {
      const o = ORGANS[id];
      if (id !== 'vessels') {
        pools[id] = {};
        for (const sid in SUBSTANCES) pools[id][sid] = Math.round(SUBSTANCES[sid].startValue * 0.7);
      }
      organs[id] = {
        health: o.startHealth, load: 0, wear: 0,
        status: 'normal', reserve: o.reserveMax,
        repairProgress: 0, chronic: null, access: 'normal'
      };
    }
    pools.liver.glycogen = SUBSTANCES.glycogen.startValue;

    // план этапов: накопленные секунды с разбросом
    const stagePlan = [];
    let acc = 0;
    for (const id of STAGE_ORDER) {
      const st = STAGES[id];
      if (st.durationSec === null) { stagePlan.push({ id, endSec: Infinity }); break; }
      const spread = BALANCE.stageDurationSpread || 0;
      const factor = 1 + (Math.random() * 2 - 1) * spread;
      acc += st.durationSec * factor;
      stagePlan.push({ id, endSec: acc });
    }

    return {
      elapsedSeconds: 0,
      pools,
      substances: pools.blood,
      organs,
      fatStore: BALANCE.startFatStore,
      fatOverload: BALANCE.startFatOverload,
      fatInflammation: BALANCE.startFatInflammation,
      tone: BALANCE.startTone,
      stage: stagePlan[0].id,
      stagePlan,
      indicators: { pulse: 70, pressure: 120, temperature: 36.6, spo2: 98, respiration: 15 },
      signals: [],
      activeInvasion: null,
      wishesCooldowns: {},
      brainMode: BALANCE.startBrainMode,
      stomach: BALANCE.startStomach,
      fullness: BALANCE.startFullness,
      sleepiness: BALANCE.startSleepiness,
      thirst: BALANCE.startThirst,
      muscleFatigue: BALANCE.startMuscleFatigue,
      criticalPause: false,
      flags: {},
      traits: [],
      traitMods: {},
      habits: {},
      habitBlocked: {},
      origin: null,
      settings: (typeof Settings !== 'undefined' ? Settings.load() : { difficulty: 'normal' }),
      history: []
    };
  },

  ageYears(state) { return state.elapsedSeconds / BALANCE.secondsPerGameYear; },

  pushHistory(state, kind, text) {
    if (!state.history) state.history = [];
    state.history.push({ t: Math.round(state.elapsedSeconds), kind, text });
    if (state.history.length > 60) state.history.shift();
  }
};
