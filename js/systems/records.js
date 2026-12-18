// records.js — рекорды забегов (localStorage).
const Records = {
  KEY: 'metabolizm_records',
  MAX: 10,
  CAUSE_MAP: { brain: 'Отказ мозга', heart: 'Остановка сердца', lungs: 'Отказ лёгких', kidneys: 'Отказ почек' },

  list() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  },

  fromState(state) {
    return {
      elapsedSeconds: state.elapsedSeconds,
      wearTotal: state.wearTotal || 0,
      stage: state.stage,
      stageLabel: (STAGES[state.stage] && STAGES[state.stage].label) || state.stage,
      deathCause: state.deathCause || null,
      indicators: Object.assign({}, state.indicators),
      date: Date.now()
    };
  },

  add(rec) {
    const arr = this.list();
    arr.push(rec);
    arr.sort((a, b) => b.elapsedSeconds - a.elapsedSeconds);
    const trimmed = arr.slice(0, this.MAX);
    try { localStorage.setItem(this.KEY, JSON.stringify(trimmed)); } catch (e) {}
    return trimmed;
  },

  render(state) {
    let html = '';

    if (state && !state.dead) {
      const years = State.ageYears(state).toFixed(1);
      const sec = Math.round(state.elapsedSeconds);
      const stageLabel = (STAGES[state.stage] && STAGES[state.stage].label) || state.stage;
      const ind = state.indicators;
      html += '<div class="panel-section-title">Текущий забег</div>';
      html += `<div class="panel-item"><span class="pi-label">${years} г · ${sec} с</span>` +
              `<span class="pi-value">износ ${(state.wearTotal || 0).toFixed(1)}%</span></div>`;
      html += `<div style="font-size:11px;color:#8b95a5;margin:-4px 0 10px 10px;">` +
              `этап: ${stageLabel} · пульс ${ind.pulse} · АД ${ind.pressure} · t ${Number(ind.temperature).toFixed(1)}° · SpO₂ ${ind.spo2}%</div>`;
    }

    const arr = this.list();
    html += '<div class="panel-section-title">Прошлые забеги</div>';
    if (!arr.length) {
      html += '<div style="color:#8b95a5">Пока нет записей. Они появятся, когда организм погибнет.</div>';
      return html;
    }

    arr.forEach((r, i) => {
      const years = (r.elapsedSeconds / BALANCE.secondsPerGameYear).toFixed(1);
      const sec = Math.round(r.elapsedSeconds);
      const causeText = r.deathCause ? ' · ' + (this.CAUSE_MAP[r.deathCause] || r.deathCause) : '';
      html += `<div class="panel-item"><span class="pi-label">#${i + 1} · ${years} г · ${sec} с</span>` +
              `<span class="pi-value">износ ${(r.wearTotal || 0).toFixed(1)}%</span></div>`;
      if (r.indicators) {
        html += `<div style="font-size:11px;color:#8b95a5;margin:-4px 0 8px 10px;">` +
                `этап: ${r.stageLabel || r.stage}${causeText} · пульс ${r.indicators.pulse} · АД ${r.indicators.pressure}` +
                ` · t ${Number(r.indicators.temperature).toFixed(1)}° · SpO₂ ${r.indicators.spo2}%</div>`;
      }
    });
    return html;
  }
};
