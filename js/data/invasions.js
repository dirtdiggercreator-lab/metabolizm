// invasions.js — вторжения (активный режим иммунитета).
const INVASIONS = {
  poisoning: {
    id: 'poisoning', label: 'Отравление', icon: '🤢',
    organId: 'stomach', fociCount: 3, focusHp: 24,
    tapCost: 4, tapDamage: 12,
    durationSec: 20, spreadPerSec: 1.0, organDamagePerSec: 0.5,
    aftermath: { inflammation: +18, liverHealth: -4, sleepiness: +8 }
  },
  virus: {
    id: 'virus', label: 'Вирус', icon: '🦠',
    organId: 'lungs', fociCount: 4, focusHp: 30,
    tapCost: 5, tapDamage: 15,
    durationSec: 22, spreadPerSec: 1.4, organDamagePerSec: 0.6,
    aftermath: { inflammation: +22, sleepiness: +10, lungsHealth: -6 }
  },
  bacteria: {
    id: 'bacteria', label: 'Бактерия', icon: '🧫',
    organId: 'intestines', fociCount: 3, focusHp: 30,
    tapCost: 4, tapDamage: 15,
    durationSec: 20, spreadPerSec: 1.2, organDamagePerSec: 0.5,
    aftermath: { inflammation: +15, sleepiness: +12, intestinesHealth: -4 }
  },
  trauma: {
    id: 'trauma', label: 'Травма', icon: '🩹',
    organId: 'muscles', fociCount: 2, focusHp: 28,
    tapCost: 4, tapDamage: 14,
    durationSec: 18, spreadPerSec: 1.0, organDamagePerSec: 0.4,
    aftermath: { inflammation: +12, muscleFatigue: +15, musclesHealth: -8 }
  }
};
