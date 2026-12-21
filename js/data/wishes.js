// wishes.js — справочник желаний.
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
  egg: {
    id: 'egg', label: 'Яйца', icon: '🥚', category: 'food',
    gives: [{ substance: 'amino', amount: 12 }, { substance: 'lipids', amount: 8 }, { substance: 'iron', amount: 4 }],
    cooldown: 18, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 82 }]
  },
  rice: {
    id: 'rice', label: 'Рис', icon: '🍚', category: 'food',
    gives: [{ substance: 'glucose', amount: 30 }],
    cooldown: 18, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 85 }]
  },
  milk: {
    id: 'milk', label: 'Молоко', icon: '🥛', category: 'food',
    gives: [{ substance: 'calcium', amount: 12 }, { substance: 'amino', amount: 10 }, { substance: 'water', amount: 6 }],
    cooldown: 18, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 85 }]
  },
  soup: {
    id: 'soup', label: 'Суп', icon: '🍲', category: 'food',
    gives: [{ substance: 'water', amount: 12 }, { substance: 'sodium', amount: 8 }, { substance: 'amino', amount: 6 }],
    cooldown: 18, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 85 }]
  },
  nuts: {
    id: 'nuts', label: 'Орехи', icon: '🥜', category: 'food',
    gives: [{ substance: 'lipids', amount: 12 }, { substance: 'calcium', amount: 8 }, { substance: 'trace', amount: 10 }],
    cooldown: 18, conditions: [{ type: 'fullness', max: 92 }, { type: 'stomach', max: 85 }]
  },
  vitamins: {
    id: 'vitamins', label: 'Витамины', icon: '💊', category: 'food',
    gives: [{ substance: 'trace', amount: 14 }, { substance: 'calcium', amount: 8 }],
    cooldown: 30, conditions: [{ type: 'stomach', max: 95 }]
  },
  water: {
    id: 'water', label: 'Вода', icon: '💧', category: 'drink',
    gives: [{ substance: 'water', amount: 14 }],
    cooldown: 10, conditions: [{ type: 'thirst', min: 20 }, { type: 'stomach', max: 95 }]
  },
  sweetDrink: {
    id: 'sweetDrink', label: 'Сладкий напиток', icon: '🥤', category: 'drink',
    gives: [{ substance: 'water', amount: 14 }, { substance: 'glucose', amount: 14 }],
    cooldown: 12, conditions: [{ type: 'thirst', min: 20 }, { type: 'stomach', max: 95 }]
  },
  coffee: {
    id: 'coffee', label: 'Кофе', icon: '☕', category: 'drink',
    gives: [{ substance: 'water', amount: 6 }],
    effect: { brainMode: 'active' },
    cooldown: 30, conditions: [{ type: 'stomach', max: 95 }]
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

const WISH_ORDER = [
  'fish','meat','bread','fruits','salt','egg','rice','milk','soup','nuts','vitamins',
  'water','sweetDrink','coffee',
  'breath',
  'sleep','active','rest'
];
