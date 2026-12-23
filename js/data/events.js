// events.js — банк событий. tag у choice — привычка (alcohol/work/sweets/stress/sedentary/study).
const EVENTS = [
  // === Младенец ===
  { id: 'loud_sound', stages: ['infant'], ageMin: 0, ageMax: 2, tags: ['calm','stress'],
    text: 'Громкий звук за окном. Ты вздрагиваешь.',
    choices: [
      { label: 'Закричать', tag: 'stress', effects: { sleepiness: +5, brainMode: 'stress' } },
      { label: 'Лежать спокойно', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},
  { id: 'night_wake', stages: ['infant'], ageMin: 0, ageMax: 2, tags: ['calm','sleep'],
    text: 'Ночное пробуждение. Хочется есть.',
    choices: [
      { label: 'Покричать', tag: 'stress', effects: { sleepiness: +4 } },
      { label: 'Полежать', tag: 'calm', effects: { sleepiness: -3 } }
    ]},
  { id: 'new_taste', stages: ['infant'], ageMin: 0.5, ageMax: 2, tags: ['sweets','ascetic'],
    text: 'Новый вкус — сладкая каша.',
    choices: [
      { label: 'Попробовать', tag: 'sweets', effects: { glucose: +6, stomach: +5 } },
      { label: 'Отказаться', tag: 'ascetic', effects: { fullness: -2 } }
    ]},
  { id: 'vaccine', stages: ['infant'], ageMin: 0, ageMax: 2, tags: ['stress'],
    text: 'Прививка. Немного страшно.',
    choices: [
      { label: 'Сделать', tag: 'stress', effects: { stress: true, sleepiness: +4 } },
      { label: 'Отложить', tag: 'calm', effects: { sleepiness: -2 } }
    ]},

  // === Ребёнок ===
  { id: 'sweets_before_bed', stages: ['child'], ageMin: 2, ageMax: 8, tags: ['sweets','calm'],
    text: 'Сладкое перед сном. Так хочется.',
    choices: [
      { label: 'Съесть', tag: 'sweets', effects: { glucose: +10, sleepiness: +5 } },
      { label: 'Отказаться', tag: 'calm', effects: { sleepiness: -2 } }
    ]},
  { id: 'cold', stages: ['child'], ageMin: 2, ageMax: 10, tags: ['stress'],
    text: 'Простуда. Температура поднялась.',
    choices: [
      { label: 'Лечиться', tag: 'calm', effects: { brainMode: 'rest', sleepiness: -5, liverHealth: -4 } },
      { label: 'Перетерпеть', tag: 'stress', effects: { stress: true, liverHealth: -8 } }
    ]},
  { id: 'cartoons', stages: ['child'], ageMin: 3, ageMax: 10, tags: ['sedentary','study'],
    text: 'Мультики допоздна.',
    choices: [
      { label: 'Смотреть', tag: 'sedentary', effects: { sleepiness: +8 } },
      { label: 'Лечь спать', tag: 'calm', effects: { sleepiness: -5 } }
    ]},
  { id: 'bike_fall', stages: ['child'], ageMin: 4, ageMax: 10, tags: ['active','stress'],
    text: 'Упал с велосипеда.',
    choices: [
      { label: 'Встать и ехать', tag: 'active', effects: { muscleFatigue: +8, musclesHealth: -5 } },
      { label: 'Пожалеться', tag: 'stress', effects: { sleepiness: +4 } }
    ]},
  { id: 'vegetables', stages: ['child'], ageMin: 2, ageMax: 8, tags: ['sweets','ascetic'],
    text: 'Овощи на тарелке. Не хочется.',
    choices: [
      { label: 'Съесть', tag: 'ascetic', effects: { trace: +8, fullness: +5 } },
      { label: 'Отказаться', tag: 'sweets', effects: { glucose: +5 } }
    ]},
  { id: 'first_school', stages: ['child'], ageMin: 6, ageMax: 7, tags: ['stress','social'],
    text: 'Первый день в школе.',
    choices: [
      { label: 'Волноваться', tag: 'stress', effects: { stress: true, sleepiness: +4 } },
      { label: 'Спокойно', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},

  // === Подросток ===
  { id: 'exams', stages: ['teen'], ageMin: 15, ageMax: 17, tags: ['study','stress'],
    text: 'Экзамены. Надо готовиться.',
    choices: [
      { label: 'Зубрить', tag: 'study', effects: { sleepiness: +12, glucose: -8 } },
      { label: 'Выспаться', tag: 'calm', effects: { sleepiness: -8 } }
    ]},
  { id: 'fastfood', stages: ['teen'], ageMin: 13, ageMax: 18, tags: ['sweets','social'],
    text: 'Фастфуд с друзьями.',
    choices: [
      { label: 'Съесть', tag: 'sweets', effects: { lipids: +10, sodium: +8, stomach: +10 } },
      { label: 'Отказаться', tag: 'ascetic', effects: { fullness: -5 } }
    ]},
  { id: 'late_gaming', stages: ['teen'], ageMin: 12, ageMax: 17, tags: ['sedentary','stress'],
    text: 'Компьютер до утра.',
    choices: [
      { label: 'Играть', tag: 'sedentary', effects: { sleepiness: +12 } },
      { label: 'Спать', tag: 'calm', effects: { sleepiness: -8 } }
    ]},
  { id: 'sport', stages: ['teen'], ageMin: 12, ageMax: 18, tags: ['active','study'],
    text: 'Спортзал. Можно пойти.',
    choices: [
      { label: 'Пойти', tag: 'active', effects: { muscleFatigue: +10, oxygen: +5, musclesHealth: +3 } },
      { label: 'Диван', tag: 'sedentary', effects: { sleepiness: +4 } }
    ]},
  { id: 'crush', stages: ['teen'], ageMin: 13, ageMax: 17, tags: ['stress','social'],
    text: 'Первая влюблённость.',
    choices: [
      { label: 'Переживать', tag: 'stress', effects: { stress: true, sleepiness: +6 } },
      { label: 'Спокойно', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},

  // === Взрослый ===
  { id: 'two_shifts', stages: ['adult','mature'], ageMin: 20, ageMax: 45, tags: ['work','stress'],
    text: 'На этой неделе две смены — надо доделать ремонт.',
    choices: [
      { label: 'Вкалывать', tag: 'work', effects: { muscleFatigue: +12, sleepiness: +8, stress: true, glucose: -6 } },
      { label: 'Отказаться', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},
  { id: 'beer_after_work', stages: ['adult','mature'], ageMin: 20, ageMax: 45, tags: ['alcohol','stress'],
    text: 'После работы так устал... хочется пива.',
    choices: [
      { label: 'Выпить', tag: 'alcohol', effects: { water: -8, liverHealth: -12, brainMode: 'rest', sleepiness: -4 } },
      { label: 'Не пить', tag: 'calm', effects: { sleepiness: +3 } }
    ]},
  { id: 'study_course', stages: ['adult'], ageMin: 18, ageMax: 35, tags: ['study','stress'],
    text: 'Пойду учиться на курсы.',
    choices: [
      { label: 'Учиться', tag: 'study', effects: { glucose: -8, sleepiness: +8 } },
      { label: 'Забить', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},
  { id: 'dacha_trip', stages: ['adult','mature'], ageMin: 25, ageMax: 60, tags: ['outdoors','active'],
    text: 'Поеду на дачу.',
    choices: [
      { label: 'Копать', tag: 'active', effects: { oxygen: +5, muscleFatigue: +10, trace: +6 } },
      { label: 'Дома', tag: 'sedentary', effects: { sleepiness: +4 } }
    ]},
  { id: 'party', stages: ['adult'], ageMin: 18, ageMax: 40, tags: ['social','alcohol'],
    text: 'Гости и застолье.',
    choices: [
      { label: 'Есть и пить', tag: 'alcohol', effects: { lipids: +10, sodium: +8, liverHealth: -10 } },
      { label: 'Уйти пораньше', tag: 'calm', effects: { sleepiness: -2 } }
    ]},
  { id: 'office_stress', stages: ['adult','mature'], ageMin: 20, ageMax: 50, tags: ['stress'],
    text: 'Дедлайн на работе. Нервы на пределе.',
    choices: [
      { label: 'Паниковать', tag: 'stress', effects: { stress: true, sleepiness: +8 } },
      { label: 'Медитация', tag: 'calm', effects: { sleepiness: -4, brainMode: 'rest' } }
    ]},

  // === Зрелый ===
  { id: 'blood_pressure', stages: ['mature','elderly'], ageMin: 45, ageMax: 70, tags: ['stress','calm'],
    text: 'Давление шалит. Надо бы измерить.',
    choices: [
      { label: 'Измерить и успокоиться', tag: 'calm', effects: { sleepiness: -3 } },
      { label: 'Игнорировать', tag: 'stress', effects: { stress: true, heartHealth: -5 } }
    ]},
  { id: 'sweet_cholesterol', stages: ['mature'], ageMin: 40, ageMax: 60, tags: ['sweets','ascetic'],
    text: 'Сладкое и холестерин. Врач советует отказаться.',
    choices: [
      { label: 'Отказаться', tag: 'ascetic', effects: { glucose: -8, lipids: -5 } },
      { label: 'Съесть', tag: 'sweets', effects: { glucose: +10, lipids: +8 } }
    ]},
  { id: 'back_pain', stages: ['mature','elderly'], ageMin: 40, ageMax: 75, tags: ['active','sedentary'],
    text: 'Спина ноет. Надо размяться.',
    choices: [
      { label: 'Размяться', tag: 'active', effects: { muscleFatigue: +6, oxygen: +4 } },
      { label: 'Терпеть', tag: 'sedentary', effects: { stress: true } }
    ]},

  // === Пожилой ===
  { id: 'insomnia', stages: ['elderly'], ageMin: 60, ageMax: 120, tags: ['calm','stress'],
    text: 'Бессонница. Ворочаешься до утра.',
    choices: [
      { label: 'Ворочаться', tag: 'stress', effects: { sleepiness: +8 } },
      { label: 'Встать и подышать', tag: 'calm', effects: { sleepiness: -4, oxygen: +3 } }
    ]},
  { id: 'grandkids', stages: ['elderly'], ageMin: 60, ageMax: 100, tags: ['social','active'],
    text: 'Внуки приехали в гости.',
    choices: [
      { label: 'Поиграть', tag: 'active', effects: { muscleFatigue: +10, sleepiness: +4 } },
      { label: 'Посидеть рядом', tag: 'calm', effects: { brainMode: 'rest' } }
    ]},
  { id: 'memories', stages: ['elderly'], ageMin: 60, ageMax: 120, tags: ['stress','calm'],
    text: 'Воспоминания нахлынули.',
    choices: [
      { label: 'Грустить', tag: 'stress', effects: { stress: true } },
      { label: 'Радоваться', tag: 'calm', effects: { sleepiness: -2 } }
    ]}
];

const INTRO_ORIGINS = [
  { id: 'rich', text: 'Ты родился в богатой семье. Полные шкафы и холодильник, но и соблазнов немало.', mods: { glucose: +8, lipids: +6, fullness: +5 } },
  { id: 'eco', text: 'Ты родился в экологичном месте. Чистый воздух и вода, но с едой бывает туго.', mods: { oxygen: +6, water: +6, glucose: -6 } },
  { id: 'poor', text: 'Ты родился в бедной семье. Еды в обрез, зато организм закалён.', mods: { glucose: -8, amino: -6, reserveMult: 1.1 } },
  { id: 'working', text: 'Ты родился в трудовой семье. С ранних лет — работа и движение.', mods: { muscleFatigue: +5, musclesHealth: +3, amino: +4 } },
  { id: 'sickly', text: 'Ты родился болезненным ребёнком. Организм слабее, но есть шанс окрепнуть.', mods: { liverHealth: -5, kidneysHealth: -5, reserveMult: 0.9 } }
];
