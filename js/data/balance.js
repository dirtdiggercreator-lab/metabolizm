// balance.js — глобальные числа баланса (то, что не привязано к одному веществу/органу).
const BALANCE = {
  // === Время и цикл ===
  tickRate: 10,                    // тиков в секунду
  secondsPerGameYear: 30,          // 1 игровой год = 30 реальных секунд (1 мин = 2 года)
  speedLevels: [1, 2, 4],
  indicatorThrottle: { 1: 1, 2: 5, 4: 10 },   // прореживание пульса/давления

  // === Приоритеты (вес при дележе) ===
  priorityWeights: { high: 3, normal: 2, low: 1 },

  // === Этапы ===
  stageDemandMultipliers: {
    infant: 0.6, child: 0.8, teen: 1.0,
    adult: 1.0, mature: 1.1, elderly: 1.2
  },
  stageDurationSpread: 0.1,        // ±10% разброс перехода

  // === Режим мозга ===
  brainModeMultipliers: {
    sleep: 0.7, rest: 0.9, active: 1.2, stress: 1.4
  },

  // === Износ ===
  wearMultipliers: {
    base: 1.0, inflammation: 1.5, stress: 1.3,
    toxins: 1.5, activeMetabolism: 1.2
  },
  organWearWeights: { vital: 3, normal: 2, minor: 1 },
  wearTotalVitalThreshold: 70,     // выше этого — maxWearVital влияет на wearTotal

  // === Физиологические ограничения ===
  stomachEmptyRate: 0.80,          // за тик (0-100)
  fullnessDecayPerTick: 0.25,
  sleepinessGainActive: 0.12,
  sleepinessDecaySleep: 0.5,
  thirstDecayPerTick: 0.08,
  muscleFatigueGainActive: 0.15,
  muscleFatigueDecayRest: 0.10,

  // === Резерв / спасение ===
  reserveDecayPerSec: 10,        // скорость таяния reserve при health=0
  reserveRestorePerSec: 1,
  repairProgressPerTick: 0.05,

  // === Бой ===
  maxActiveWishes: 1,
  tapsToKill: 5,
  tapCost: 1,
  reinforceWindowTicks: 50,

  // === Сигналы ===
  signalColorThresholds: { yellow: 1, orange: 3, red: 5 },
  defaultSignalInterval: 50,
  deepDeficitMultiplier: 0.5,

  // === Старт ===
  startStage: 'infant',
  startFatStore: 15,
  startFatOverload: 0,
  startFatInflammation: 0,
  startTone: 100,
  startSleepiness: 0,
  startThirst: 30,
  startFullness: 70,
  startStomach: 20,
  startMuscleFatigue: 0,
  startBrainMode: 'rest',

  // === Смерть ===
  brainReserveTicks: 2,            // мгновенно
  heartLungsReserveTicks: 100,     // ~10 сек окно

  // === Сохранение ===
  saveVersion: 1
};
