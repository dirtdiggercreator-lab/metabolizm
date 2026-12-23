// organs.js — справочник органов.
// vital — жизненно важный (вес 3 в wearTotal); reserveMax — запас прочности при health=0
// (0 = не смерть, только хроническое состояние).
const ORGANS = {
  brain:       { id: 'brain',       label: 'Мозг',          vital: true,  weight: 3, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.05, reserveMax: 2,   startHealth: 100 },
  heart:       { id: 'heart',       label: 'Сердце',        vital: true,  weight: 3, cap: 100, baseWearRate: 0.02, baseRepairRate: 0.03, reserveMax: 100, startHealth: 100 },
  lungs:       { id: 'lungs',       label: 'Лёгкие',        vital: true,  weight: 3, cap: 100, baseWearRate: 0.02, baseRepairRate: 0.04, reserveMax: 100, startHealth: 100 },
  kidneys:     { id: 'kidneys',     label: 'Почки',         vital: true,  weight: 3, cap: 100, baseWearRate: 0.02, baseRepairRate: 0.03, reserveMax: 0,   startHealth: 100 },
  liver:       { id: 'liver',       label: 'Печень',        vital: false, weight: 2, cap: 100, baseWearRate: 0.02, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  stomach:     { id: 'stomach',     label: 'Желудок',       vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  intestines:  { id: 'intestines',  label: 'Кишечник',      vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  gallbladder: { id: 'gallbladder', label: 'Желчный',       vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  pancreas:    { id: 'pancreas',    label: 'Поджелудочная', vital: false, weight: 2, cap: 100, baseWearRate: 0.02, baseRepairRate: 0.03, reserveMax: 0,   startHealth: 100 },
  thyroid:     { id: 'thyroid',     label: 'Щитовидка',     vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  adrenals:    { id: 'adrenals',    label: 'Надпочечники',  vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 },
  muscles:     { id: 'muscles',     label: 'Мышцы',         vital: false, weight: 1, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.05, reserveMax: 0,   startHealth: 100 },
  vessels:     { id: 'vessels',     label: 'Сосуды/кровь',  vital: false, weight: 2, cap: 100, baseWearRate: 0.01, baseRepairRate: 0.04, reserveMax: 0,   startHealth: 100 }
};
