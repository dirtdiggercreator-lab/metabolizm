// chains.js — линии графа: from/to, тип, inputs/outputs, baseRate, cap, loss, conditions, defaultPriority.
// type: 'intake' (мир -> организм), 'transport' (орган -> орган), 'build'/'break' (превращение внутри органа).
// Узел 'world' — внешний мир. Узлы-органы и вещества — из ORGANS/SUBSTANCES.

const CHAINS = [
  // === КИСЛОРОД ===
  { id: 'o2_intake', label: 'O2: мир → лёгкие', from: 'world', to: 'lungs', type: 'intake',
    inputs: [], outputs: [{ substance: 'oxygen', amount: 1 }], baseRate: 1.6, cap: 2.5, loss: 0, feedback: { node: 'blood', substance: 'oxygen', low: 75, high: 85, lowMultiplier: 1.8, highMultiplier: 0.9, span: 15 },
    conditions: [{ type: 'access', organ: 'lungs', min: 'normal' }], defaultPriority: 'high' },

  { id: 'o2_lungs_blood', label: 'O2: лёгкие → кровь', from: 'lungs', to: 'blood', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 1.35, cap: 2.5, loss: 0, feedback: { node: 'blood', substance: 'oxygen', low: 75, high: 85, lowMultiplier: 1.8, highMultiplier: 0.9, span: 15 },
    conditions: [{ type: 'access', organ: 'lungs', min: 'normal' }], defaultPriority: 'high' },

  { id: 'o2_blood_brain', label: 'O2: кровь → мозг', from: 'blood', to: 'brain', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 0.35, cap: 1.0, loss: 0, conditions: [], defaultPriority: 'high' },

  { id: 'o2_blood_heart', label: 'O2: кровь → сердце', from: 'blood', to: 'heart', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 0.30, cap: 1.0, loss: 0, conditions: [], defaultPriority: 'high' },

  { id: 'o2_blood_muscles', label: 'O2: кровь → мышцы', from: 'blood', to: 'muscles', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 0.30, cap: 1.0, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'o2_blood_liver', label: 'O2: кровь → печень', from: 'blood', to: 'liver', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 0.20, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'o2_blood_kidneys', label: 'O2: кровь → почки', from: 'blood', to: 'kidneys', type: 'transport',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'oxygen', amount: 1 }],
    baseRate: 0.20, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },

  // === CO2 (обратно) ===
  { id: 'co2_brain_blood', label: 'CO2: мозг → кровь', from: 'brain', to: 'blood', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 0.25, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'co2_muscles_blood', label: 'CO2: мышцы → кровь', from: 'muscles', to: 'blood', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 0.25, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'co2_blood_lungs', label: 'CO2: кровь → лёгкие', from: 'blood', to: 'lungs', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 1.35, cap: 2.5, loss: 0, feedback: { node: 'blood', substance: 'co2', low: 34, high: 45, lowMultiplier: 0.7, highMultiplier: 1.5, span: 10 }, conditions: [], defaultPriority: 'normal' },

  { id: 'co2_out', label: 'CO2: лёгкие → мир', from: 'lungs', to: 'world', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [], baseRate: 1.5, cap: 2.5, loss: 0,
    conditions: [{ type: 'access', organ: 'lungs', min: 'normal' }], defaultPriority: 'normal' },

  // === ГЛЮКОЗА ===
  { id: 'glucose_blood_brain', label: 'Глюкоза: кровь → мозг', from: 'blood', to: 'brain', type: 'transport',
    inputs: [{ substance: 'glucose', amount: 1 }], outputs: [{ substance: 'glucose', amount: 1 }],
    baseRate: 0.35, cap: 1.0, loss: 0, conditions: [], defaultPriority: 'high' },

  { id: 'glucose_blood_muscles', label: 'Глюкоза: кровь → мышцы', from: 'blood', to: 'muscles', type: 'transport',
    inputs: [{ substance: 'glucose', amount: 1 }], outputs: [{ substance: 'glucose', amount: 1 }],
    baseRate: 0.30, cap: 1.0, loss: 0,
    conditions: [{ type: 'helper', substance: 'insulin', min: 20 }], defaultPriority: 'normal' },

  { id: 'glucose_blood_liver', label: 'Глюкоза: кровь → печень', from: 'blood', to: 'liver', type: 'transport',
    inputs: [{ substance: 'glucose', amount: 1 }], outputs: [{ substance: 'glucose', amount: 1 }],
    baseRate: 0.20, cap: 0.8, loss: 0,
    conditions: [{ type: 'substrate', substance: 'glucose', min: 65, node: 'blood' }],
    defaultPriority: 'normal' },

  // === ГЛИКОГЕН (печень: глюкоза <-> гликоген) ===
  { id: 'glycogen_build', label: 'Гликоген: сборка в печени', from: 'liver', to: 'liver', type: 'build',
    inputs: [{ substance: 'glucose', amount: 2 }], outputs: [{ substance: 'glycogen', amount: 1 }],
    baseRate: 0.35, cap: 1.0, loss: 0,
    conditions: [{ type: 'substrate', substance: 'glucose', min: 65, node: 'blood' }, { type: 'helper', substance: 'insulin', min: 40, node: 'blood' }, { type: 'storageFull', substance: 'glycogen', max: 85 }],
    defaultPriority: 'normal' },

  { id: 'glycogen_break', label: 'Гликоген: разборка в печени', from: 'liver', to: 'liver', type: 'break',
    inputs: [{ substance: 'glycogen', amount: 1 }], outputs: [{ substance: 'glucose', amount: 2 }],
    baseRate: 0.45, cap: 1.2, loss: 0,
    conditions: [{ type: 'substrate', substance: 'glucose', max: 55, node: 'blood' }, { type: 'helper', substance: 'glycogen', min: 5 }],
    defaultPriority: 'normal' },

  // === ВОДА ===
  { id: 'water_blood_kidneys', label: 'Вода: кровь → почки', from: 'blood', to: 'kidneys', type: 'transport',
    inputs: [{ substance: 'water', amount: 1 }], outputs: [{ substance: 'water', amount: 1 }],
    baseRate: 0.25, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'water_out', label: 'Вода: почки → мир (моча)', from: 'kidneys', to: 'world', type: 'transport',
    inputs: [{ substance: 'water', amount: 1 }], outputs: [], baseRate: 0.25, cap: 0.6, loss: 0,
    conditions: [{ type: 'access', organ: 'kidneys', min: 'normal' }], defaultPriority: 'normal' },

  // === ПРОДУКТЫ РАСПАДА ===
  { id: 'waste_blood_kidneys', label: 'Отходы: кровь → почки', from: 'blood', to: 'kidneys', type: 'transport',
    inputs: [{ substance: 'waste', amount: 1 }], outputs: [{ substance: 'waste', amount: 1 }],
    baseRate: 0.06, cap: 0.2, loss: 0, conditions: [], defaultPriority: 'normal' },

  { id: 'waste_out', label: 'Отходы: почки → мир (моча)', from: 'kidneys', to: 'world', type: 'transport',
    inputs: [{ substance: 'waste', amount: 1 }], outputs: [], baseRate: 0.06, cap: 0.2, loss: 0,
    conditions: [{ type: 'access', organ: 'kidneys', min: 'normal' }], defaultPriority: 'normal' },

  // === ГОРМОНЫ (поджелудочная) ===
  { id: 'insulin_release', label: 'Инсулин: поджелудочная → кровь', from: 'pancreas', to: 'blood', type: 'transport',
    inputs: [], outputs: [{ substance: 'insulin', amount: 1 }], baseRate: 0.10, cap: 0.3, loss: 0,
    conditions: [{ type: 'substrate', substance: 'glucose', min: 60, node: 'blood' }, { type: 'storageFull', substance: 'insulin', max: 70, node: 'blood' }],
    defaultPriority: 'normal' },

  { id: 'glucagon_release', label: 'Глюкагон: поджелудочная → кровь', from: 'pancreas', to: 'blood', type: 'transport',
    inputs: [], outputs: [{ substance: 'glucagon', amount: 1 }], baseRate: 0.10, cap: 0.3, loss: 0,
    conditions: [{ type: 'substrate', substance: 'glucose', max: 68, node: 'blood' }, { type: 'storageFull', substance: 'glucagon', max: 70, node: 'blood' }],
    defaultPriority: 'normal' }
];

// === Минимальные линии потребления/поступления (для проверки движка) ===
CHAINS.push(
  { id: 'food_glucose', label: 'Глюкоза из мира', from: 'world', to: 'blood', type: 'intake',
    inputs: [], outputs: [{ substance: 'glucose', amount: 1 }], baseRate: 0.5, cap: 1.5, loss: 0, conditions: [], defaultPriority: 'normal' },
  { id: 'water_intake', label: 'Вода из мира', from: 'world', to: 'blood', type: 'intake',
    inputs: [], outputs: [{ substance: 'water', amount: 1 }], baseRate: 0.12, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },
  { id: 'brain_consume', label: 'Мозг: расход O2+глюкоза → CO2', from: 'brain', to: 'brain', type: 'break',
    inputs: [{ substance: 'oxygen', amount: 1 }, { substance: 'glucose', amount: 1 }],
    outputs: [{ substance: 'co2', amount: 1 }], baseRate: 0.35, cap: 1, loss: 0, conditions: [], consumption: true, defaultPriority: 'normal' },
  { id: 'muscles_consume', label: 'Мышцы: расход O2+глюкоза → CO2+отходы', from: 'muscles', to: 'muscles', type: 'break',
    inputs: [{ substance: 'oxygen', amount: 1 }, { substance: 'glucose', amount: 1 }],
    outputs: [{ substance: 'co2', amount: 1 }, { substance: 'waste', amount: 0.2 }], baseRate: 0.30, cap: 1, loss: 0, conditions: [], consumption: true, defaultPriority: 'normal' },
  { id: 'heart_consume', label: 'Сердце: расход O2 → CO2', from: 'heart', to: 'heart', type: 'break',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }], baseRate: 0.30, cap: 1, loss: 0, conditions: [], consumption: true, defaultPriority: 'normal' },
  { id: 'liver_consume', label: 'Печень: расход O2+глюкоза → CO2', from: 'liver', to: 'liver', type: 'break',
    inputs: [{ substance: 'oxygen', amount: 1 }, { substance: 'glucose', amount: 0.5 }], outputs: [{ substance: 'co2', amount: 1 }], baseRate: 0.20, cap: 1, loss: 0, conditions: [], consumption: true, defaultPriority: 'normal' },
  { id: 'kidneys_consume', label: 'Почки: расход O2 → CO2', from: 'kidneys', to: 'kidneys', type: 'break',
    inputs: [{ substance: 'oxygen', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }], baseRate: 0.20, cap: 1, loss: 0, conditions: [], consumption: true, defaultPriority: 'normal' }
);

CHAINS.push(
  { id: 'co2_heart_blood', label: 'CO2: сердце → кровь', from: 'heart', to: 'blood', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 0.30, cap: 1.0, loss: 0, conditions: [], defaultPriority: 'normal' },
  { id: 'co2_liver_blood', label: 'CO2: печень → кровь', from: 'liver', to: 'blood', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 0.20, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' },
  { id: 'co2_kidneys_blood', label: 'CO2: почки → кровь', from: 'kidneys', to: 'blood', type: 'transport',
    inputs: [{ substance: 'co2', amount: 1 }], outputs: [{ substance: 'co2', amount: 1 }],
    baseRate: 0.20, cap: 0.8, loss: 0, conditions: [], defaultPriority: 'normal' }
);

CHAINS.push(
  { id: 'waste_muscles_blood', label: 'Отходы: мышцы → кровь', from: 'muscles', to: 'blood', type: 'transport',
    inputs: [{ substance: 'waste', amount: 1 }], outputs: [{ substance: 'waste', amount: 1 }],
    baseRate: 0.06, cap: 0.2, loss: 0, conditions: [], defaultPriority: 'normal' }
);

CHAINS.push(
  { id: 'lipolysis', label: 'Липолиз: жир → глюкоза', from: 'fat', to: 'blood', type: 'break',
    inputs: [{ substance: 'fat', amount: 1 }], outputs: [{ substance: 'glucose', amount: 1 }],
    baseRate: 0.55, cap: 1.2, loss: 0,
    conditions: [
      { type: 'substrate', substance: 'glucose', max: 45, node: 'blood' },
      { type: 'helper', substance: 'glycogen', max: 10, node: 'liver' }
    ],
    defaultPriority: 'high' },

  { id: 'lipogenesis', label: 'Липогенез: избыток глюкозы → жир', from: 'blood', to: 'fat', type: 'build',
    inputs: [{ substance: 'glucose', amount: 1 }], outputs: [{ substance: 'fat', amount: 1 }],
    baseRate: 0.15, cap: 0.5, loss: 0,
    conditions: [
      { type: 'substrate', substance: 'glucose', min: 85, node: 'blood' },
      { type: 'helper', substance: 'insulin', min: 50, node: 'blood' }
    ],
    defaultPriority: 'low' }
);

CHAINS.push(
  { id: 'glucose_liver_blood', label: 'Глюкоза: печень → кровь', from: 'liver', to: 'blood', type: 'transport',
    inputs: [{ substance: 'glycogen', amount: 1 }], outputs: [{ substance: 'glucose', amount: 2 }],
    baseRate: 0.5, cap: 1.2, loss: 0,
    conditions: [
      { type: 'substrate', substance: 'glucose', max: 55, node: 'blood' },
      { type: 'helper', substance: 'glycogen', min: 5 }
    ],
    defaultPriority: 'high' }
);
