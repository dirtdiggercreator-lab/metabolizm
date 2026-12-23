// settings.js — настройки игрока (сложность, звук, язык). Хранятся в localStorage.
const Settings = {
  KEY: 'metabolizm_settings',
  defaults: { sound: true, language: 'ru', difficulty: 'normal' },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? Object.assign({}, this.defaults, JSON.parse(raw)) : Object.assign({}, this.defaults);
    } catch (e) { return Object.assign({}, this.defaults); }
  },

  save(s) {
    try { localStorage.setItem(this.KEY, JSON.stringify(s)); } catch (e) {}
  },

  set(key, value) {
    const s = this.load();
    s[key] = value;
    this.save(s);
    return s;
  },

  damageMult(state) {
    const d = (state.settings && state.settings.difficulty) || 'normal';
    if (d === 'easy') return 0.7;
    if (d === 'hard') return 1.4;
    return 1.0;
  }
};
