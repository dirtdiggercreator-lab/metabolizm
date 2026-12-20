// wishes.js — справочник желаний.
// gives: что даёт в кровь; effect: что меняет (brainMode); conditions: когда доступно.
const WISHES = {
  fish: {
    id: 'fish', label: 'Рыба', icon: '🐟', category: 'food',
    gives: [{ substance: 'lipids', amount: 14 }, { substance: 'amino', amount: 14 }, { substance: 'trace', amount: 8 }],
    cooldown: 20, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 82 }]
  },
  meat: {
    id: 'meat', label: 'Мясо', icon: '🥩', category: 'food',
    gives: [{ substance: 'amino', amount: 18 }, { substance: 'iron', amount: 12 }],
    cooldown: 20, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 82 }]
  },
  bread: {
    id: 'bread', label: 'Хлеб/каша', icon: '🍞', category: 'food',
    gives: [{ substance: 'glucose', amount: 24 }],
    cooldown: 15, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 85 }]
  },
  fruits: {
    id: 'fruits', label: 'Фрукты', icon: '🍎', category: 'food',
    gives: [{ substance: 'glucose', amount: 10 }, { substance: 'trace', amount: 8 }],
    cooldown: 15, conditions: [{ type: 'fullness', max: 95 }, { type: 'stomach', max: 88 }]
  },
  salt: {
    id: 'salt', label: 'Соль', icon: '🧂', category: 'food',
    gives: [{ substance: 'sodium', amount: 14 }],
    cooldown: 25, conditions: [{ type: 'stomach', max: 90 }]
  },
  water: {
    id: 'water', label: 'Вода', icon: '💧', category: 'drink',
    gives: [{ substance: 'water', amount: 20 }],
    cooldown: 10, conditions: [{ type: 'thirst', min: 20 }, { type: 'stomach', max: 95 }]
  },
  breath: {
    id: 'breath', label: 'Глубокий вдох', icon: '🌬', category: 'air',
    gives: [{ substance: 'oxygen', amount: 14 }],
    cooldown: 8, conditions: [{ type: 'oxygenLow', max: 74 }]
  },
  sleep: {
    id: 'sleep', label: 'Сон', icon: '😴', category: 'mode',
    effect: { brainMode: 'sleep' }, cooldown: 30,
    conditions: [{ type: 'sleepiness', min: 12 }]
  },
  active: {
    id: 'active', label: 'Активность', icon: '🏃', category: 'mode',
    effect: { brainMode: 'active' }, cooldown: 10,
    conditions: [{ type: 'muscleFatigue', max: 70 }]
  },
  rest: {
    id: 'rest', label: 'Покой', icon: '🧘', category: 'mode',
    effect: { brainMode: 'rest' }, cooldown: 6,
    conditions: []
  }
};
const WISH_ORDER = ['fish','meat','bread','fruits','salt','water','breath','sleep','active','rest'];
