// save.js — сохранение/загрузка состояния в localStorage.
const Save = {
  KEY: 'metabolizm_save',
  VERSION: 1,

  serialize(state) {
    return JSON.stringify({ version: this.VERSION, state });
  },

  save(state) {
    try {
      localStorage.setItem(this.KEY, this.serialize(state));
      return true;
    } catch (e) { return false; }
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.state) return null;
      return data.state;
    } catch (e) { return null; }
  },

  has() { return !!localStorage.getItem(this.KEY); },
  clear() { try { localStorage.removeItem(this.KEY); } catch (e) {} }
};
