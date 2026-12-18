// state.js — состояние организма. Пулы веществ — у каждого узла свои (кровь, органы).
const State = {
  create() {
    const pools = {};
    pools.world = {};                      // мир — источник, значения не храним

    pools.blood = {};
    for (const id in SUBSTANCES) pools.blood[id] = SUBSTANCES[id].startValue;

    const organs = {};
    for (const id in ORGANS) {
      const o = ORGANS[id];
      pools[id] = {};
      for (const sid in SUBSTANCES) pools[id][sid] = Math.round(SUBSTANCES[sid].startValue * 0.7);
      organs[id] = {
        health: o.startHealth, load: 0, wear: 0,
        status: 'normal', reserve: o.reserveMax,
        repairProgress: 0, chronic: null, access: 'normal'
      };
    }
    pools.liver.glycogen = SUBSTANCES.glycogen.startValue; // запас гликогена в печени

    return {
      elapsedSeconds: 0,
      pools,
      substances: pools.blood,             // алиас: «анализ крови» читает кровь
      organs,
      fatStore: BALANCE.startFatStore,
      fatOverload: BALANCE.startFatOverload,
      fatInflammation: BALANCE.startFatInflammation,
      tone: BALANCE.startTone,
      stage: BALANCE.startStage,
      indicators: { pulse: 70, pressure: 120, temperature: 36.6, spo2: 98 },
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
      flags: {}
    };
  },

  ageYears(state) { return state.elapsedSeconds / BALANCE.secondsPerGameYear; }
};
