// symptoms.js — симптомы и их причины. Вклад причины = её weight.
const SYMPTOMS = {
  weakness: {
    id: 'weakness', label: 'Слабость',
    reasons: [
      { type: 'substance', id: 'oxygen', weight: 1 },
      { type: 'substance', id: 'glucose', weight: 1 },
      { type: 'substance', id: 'iron', weight: 1 },
      { type: 'state', id: 'sleepiness', weight: 1 }
    ],
    signalInterval: 40,
    colorThresholds: { yellow: 1, orange: 3, red: 5 }
  },
  thirst: {
    id: 'thirst', label: 'Жажда',
    reasons: [{ type: 'substance', id: 'water', weight: 1 }],
    signalInterval: 40,
    colorThresholds: { yellow: 1, orange: 2, red: 3 }
  },
  hunger: {
    id: 'hunger', label: 'Голод',
    reasons: [
      { type: 'substance', id: 'glucose', weight: 1 },
      { type: 'substance', id: 'amino', weight: 1 },
      { type: 'substance', id: 'fat', weight: 1 }
    ],
    signalInterval: 40,
    colorThresholds: { yellow: 1, orange: 2, red: 3 }
  },
  dyspnea: {
    id: 'dyspnea', label: 'Одышка',
    reasons: [
      { type: 'substance', id: 'oxygen', weight: 2 },
      { type: 'substance', id: 'co2', weight: 1, mode: 'excess' }
    ],
    signalInterval: 30,
    colorThresholds: { yellow: 1, orange: 3, red: 5 }
  },
  fever: {
    id: 'fever', label: 'Жар',
    reasons: [{ type: 'indicator', id: 'temperature', min: 37.5, weight: 2 }],
    signalInterval: 40,
    colorThresholds: { yellow: 1, orange: 2, red: 4 }
  },
  chills: {
    id: 'chills', label: 'Озноб',
    reasons: [{ type: 'indicator', id: 'temperature', max: 36.0, weight: 2 }],
    signalInterval: 40,
    colorThresholds: { yellow: 1, orange: 2, red: 4 }
  }
};
