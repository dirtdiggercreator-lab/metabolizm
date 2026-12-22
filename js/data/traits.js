// traits.js — скрытые черты. Влияют на события (теги) и метаболизм (mods).
const TRAITS = {
  workaholic:      { id:'workaholic',      label:'Трудяга',            kind:'behavior',     tags:{ work:2 } },
  anxious:         { id:'anxious',         label:'Тревожный',          kind:'behavior',     tags:{ stress:2 } },
  calm:            { id:'calm',            label:'Спокойный',          kind:'behavior',     tags:{ calm:2, stress:-1 } },
  hedonist:        { id:'hedonist',        label:'Гедонист',           kind:'behavior',     tags:{ alcohol:2, sweets:2 } },
  curious:         { id:'curious',         label:'Любознательный',     kind:'behavior',     tags:{ study:2 } },
  dachnik:         { id:'dachnik',         label:'Дачник',             kind:'behavior',     tags:{ outdoors:2, active:1 } },
  homebody:        { id:'homebody',        label:'Домосед',            kind:'behavior',     tags:{ sedentary:2, calm:1 } },
  social:          { id:'social',          label:'Социальный',         kind:'behavior',     tags:{ social:2 } },
  ascetic:         { id:'ascetic',         label:'Аскет',              kind:'behavior',     tags:{ ascetic:1 }, mods:{ sweetGlucoseMult:0.5 } },
  hardy:           { id:'hardy',           label:'Крепыш',             kind:'constitution', mods:{ reserveMult:1.2, fatigueGain:0.85 } },
  weakLiver:       { id:'weakLiver',       label:'Слабая печень',      kind:'constitution', mods:{ liverDamageMult:1.5 } },
  sweetTooth:      { id:'sweetTooth',      label:'Сладкоежка',         kind:'constitution', mods:{ sweetGlucoseMult:1.3 }, tags:{ sweets:1 } },
  fastMetabolism:  { id:'fastMetabolism',  label:'Быстрый метаболизм', kind:'constitution', mods:{ glucoseBurn:1.15 } },
  stressSensitive: { id:'stressSensitive', label:'Чувствительный к стрессу', kind:'constitution', mods:{ stressMult:1.2 } }
};

const TraitSystem = {
  roll(state) {
    const keys = Object.keys(TRAITS);
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    const chosen = keys.slice(0, 4);
    state.traits = chosen;
    state.traitMods = {};
    for (const id of chosen) {
      const t = TRAITS[id];
      if (t.mods) {
        for (const k in t.mods) {
          if (typeof t.mods[k] === 'number') {
            if (k.endsWith('Mult') || k === 'fatigueGain') {
              state.traitMods[k] = (state.traitMods[k] || 1) * t.mods[k];
            } else {
              state.traitMods[k] = (state.traitMods[k] || 0) + t.mods[k];
            }
          }
        }
      }
    }
    return chosen;
  },
  tagWeight(state, tag) {
    let w = 0;
    for (const id of (state.traits || [])) {
      const t = TRAITS[id];
      if (t && t.tags && t.tags[tag] !== undefined) w += t.tags[tag];
    }
    return w;
  }
};
