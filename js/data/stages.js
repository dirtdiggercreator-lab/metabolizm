// stages.js — справочник этапов взросления.
// durationSec: null — этап без таймера (до смерти).
const STAGES = {
  infant:  { id: 'infant',  label: 'Младенец',  durationSec: 60,   threat: 0.1, profile: 'growth' },
  child:   { id: 'child',   label: 'Ребёнок',   durationSec: 300,  threat: 0.5, profile: 'growth' },
  teen:    { id: 'teen',    label: 'Подросток', durationSec: 180,  threat: 0.8, profile: 'growth' },
  adult:   { id: 'adult',   label: 'Взрослый',  durationSec: 660,  threat: 1.0, profile: 'maintenance' },
  mature:  { id: 'mature',  label: 'Зрелый',    durationSec: 600,  threat: 1.2, profile: 'maintenance' },
  elderly: { id: 'elderly', label: 'Пожилой',   durationSec: null, threat: 1.4, profile: 'wear' }
};
const STAGE_ORDER = ['infant', 'child', 'teen', 'adult', 'mature', 'elderly'];
