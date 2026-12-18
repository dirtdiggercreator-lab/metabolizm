// state.js — создание стартового состояния и базовые операции над ним.
const State = {
  create() {
    const substances = {};
    for (const id in SUBSTANCES) substances[id] = SUBSTANCES[id].startValue;

    const organs = {};
    for (const id in ORGANS) {
      const o = ORGANS[id];
      organs[id] = {
        health: o.startHealth, load: 0, wear: 0,
        status: 'normal', reserve: o.reserveMax,
        repairProgress: 0, chronic: null, access: 'normal'
      };
    }

    return {
      elapsedSeconds: 0,
      substances,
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

  // возраст в годах
  ageYears(state) { return state.elapsedSeconds / BALANCE.secondsPerGameYear; }
};
