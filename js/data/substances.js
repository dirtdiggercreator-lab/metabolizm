// substances.js — справочник веществ.
// Шкала 0-100. deficit — ниже = дефицит; normMin-normMax — норма; excess — выше = избыток.
const SUBSTANCES = {
  oxygen:    { id: 'oxygen',    label: 'Кислород',             deficit: 40, normMin: 60, normMax: 90, excess: 95,  startValue: 80 },
  co2:       { id: 'co2',       label: 'CO2',                  deficit: 0,  normMin: 35, normMax: 45, excess: 60,  startValue: 40 },
  glucose:   { id: 'glucose',   label: 'Глюкоза',              deficit: 40, normMin: 50, normMax: 80, excess: 90,  startValue: 70 },
  amino:     { id: 'amino',     label: 'Аминокислоты',         deficit: 30, normMin: 40, normMax: 70, excess: 85,  startValue: 60 },
  lipids:    { id: 'lipids',    label: 'Жиры (липиды)',                 deficit: 25, normMin: 40, normMax: 70, excess: 85,  startValue: 55 },
  glycogen:  { id: 'glycogen',  label: 'Гликоген',           deficit: 15, normMin: 25, normMax: 60, excess: 80,  startValue: 40 },
  water:     { id: 'water',     label: 'Вода',                 deficit: 35, normMin: 50, normMax: 80, excess: 90,  startValue: 65 },
  waste:     { id: 'waste',     label: 'Продукты распада',     deficit: 0,  normMin: 10, normMax: 40, excess: 60,  startValue: 20 },
  iron:      { id: 'iron',      label: 'Железо',               deficit: 30, normMin: 45, normMax: 70, excess: 85,  startValue: 60 },
  calcium:   { id: 'calcium',   label: 'Кальций',              deficit: 35, normMin: 50, normMax: 75, excess: 85,  startValue: 65 },
  sodium:    { id: 'sodium',    label: 'Натрий',               deficit: 30, normMin: 45, normMax: 70, excess: 85,  startValue: 60 },
  potassium: { id: 'potassium', label: 'Калий',                deficit: 35, normMin: 50, normMax: 75, excess: 85,  startValue: 65 },
  trace:     { id: 'trace',     label: 'Прочие микроэлементы', deficit: 30, normMin: 45, normMax: 70, excess: 85,  startValue: 60 },
  insulin:   { id: 'insulin',   label: 'Инсулин',              deficit: 20, normMin: 40, normMax: 70, excess: 85,  startValue: 55, decayRate: 0.005 },
  glucagon:  { id: 'glucagon',  label: 'Глюкагон',             deficit: 20, normMin: 40, normMax: 70, excess: 85,  startValue: 30, decayRate: 0.005 },
  hormones:  { id: 'hormones',  label: 'Прочие гормоны',       deficit: 30, normMin: 45, normMax: 70, excess: 85,  startValue: 60, decayRate: 0.015 }
};
