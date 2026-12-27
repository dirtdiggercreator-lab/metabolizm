// main.js — точка входа с главным меню, сохранением и рекордами.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);
  Panels.init();
  Swipes.init(canvas, state);
  Logger.init();
  Logger.onVisibilityChange = (visible) => {
    if (visible) pauseForOverlay();
    else resumeAfterOverlay();
  };

  // --- общая пауза для оверлеев (панели + логи) ---
  let overlayWasOpen = false;
  let pausedBeforeOverlay = false;

  function syncPauseBtn() {
    if (!pauseBtn) return;
    pauseBtn.classList.toggle('paused', Loop.paused);
    pauseBtn.classList.toggle('active', !Loop.paused && Loop.speed === 1);
  }

  function syncSpeedBtns() {
    const b2 = document.querySelector('.speed-btn[data-speed="2"]');
    const b4 = document.querySelector('.speed-btn[data-speed="4"]');
    if (b2) b2.classList.toggle('active', !Loop.paused && Loop.speed === 2);
    if (b4) b4.classList.toggle('active', !Loop.paused && Loop.speed === 4);
  }

  function isAnyOverlayOpen() {
    if (panelOverlay && panelOverlay.style.display === 'flex') return true;
    if (Logger && Logger.visible) return true;
    return false;
  }

  function pauseForOverlay() {
    if (overlayWasOpen) return;
    overlayWasOpen = true;
    pausedBeforeOverlay = Loop.paused;
    Loop.setPaused(true);
    syncPauseBtn();
  }

  function resumeAfterOverlay() {
    if (isAnyOverlayOpen()) return;
    if (!overlayWasOpen) return;
    overlayWasOpen = false;
    Loop.setPaused(pausedBeforeOverlay);
    syncPauseBtn();
  }


  const indEl = document.getElementById('indicators');
  const sigEl = document.getElementById('signals');
  const lifeEl = document.getElementById('life-info');

  function scoreOf(value, bad, good) {
    const t = (Number(value) - bad) / (good - bad);
    return Math.max(0, Math.min(100, t * 100));
  }
  function scoreOfDeviation(value, center, badDelta) {
    const d = Math.abs(Number(value) - center);
    const t = 1 - d / badDelta;
    return Math.max(0, Math.min(100, t * 100));
  }
  function colorOf(score) {
    const sc = Math.max(0, Math.min(100, score));
    if (sc >= 70) return '#4fd1c5';
    if (sc >= 40) {
      const t = (70 - sc) / 30;
      const r = Math.round(79 + (217 - 79) * t);
      const g = Math.round(209 + (164 - 209) * t);
      const b = Math.round(197 + (65 - 197) * t);
      return `rgb(${r},${g},${b})`;
    }
    return '#ff6b6b';
  }
  function bar(label, score, text) {
    return `<div class="ind-bar-row"><span class="ind-bar-label">${label}</span>` +
           `<div class="ind-bar"><div class="ind-bar-fill" style="width:${score}%;background:${colorOf(score)};box-shadow:0 0 10px ${colorOf(score)}"></div>` +
           `<span class="ind-bar-text">${text}</span></div></div>`;
  }

  function renderOverlay(s) {
    const ind = s.indicators;
    const stageLabel = (STAGES[s.stage] && STAGES[s.stage].label) || s.stage;
    const modeMap = { sleep: 'сон', rest: 'покой', active: 'активность', stress: 'стресс' };
    const modeLabel = modeMap[s.brainMode] || s.brainMode;
    lifeEl.innerHTML =
      `<div class="life-row">возраст: ${State.ageYears(s).toFixed(1)} г</div>` +
      `<div class="life-row">этап: ${stageLabel}</div>` +
      `<div class="life-row">режим: ${modeLabel}</div>` +
      `<div class="life-row">желуд: ${Math.round(s.stomach||0)} · сыт: ${Math.round(s.fullness||0)}</div>` +
      `<div class="life-row">жажда: ${Math.round(s.thirst||0)} · сон: ${Math.round(s.sleepiness||0)}</div>` +
      `<div class="life-row">устал: ${Math.round(s.muscleFatigue||0)} · тонус: ${Math.round(s.tone||0)}</div>`;

    const pulseScore = scoreOfDeviation(ind.pulse, 70, 60);
    const pressureScore = scoreOfDeviation(ind.pressure, 115, 55);
    const tempScore = scoreOfDeviation(ind.temperature, 36.6, 2.5);
    const spo2Score = scoreOf(ind.spo2, 70, 96);
    const respScore = scoreOfDeviation(ind.respiration, 15, 15);
    const wearScore = 100 - Math.min(100, (s.wearTotal || 0) * 2);

    indEl.innerHTML =
      bar('пульс', pulseScore, ind.pulse) +
      bar('АД', pressureScore, ind.pressure) +
      bar('t', tempScore, Number(ind.temperature).toFixed(1) + '°') +
      bar('SpO₂', spo2Score, ind.spo2 + '%') +
      bar('дых', respScore, ind.respiration) +
      bar('износ', wearScore, (s.wearTotal || 0).toFixed(1) + '%');

    if (!s.signals.length) { sigEl.innerHTML = ''; return; }
    sigEl.innerHTML = s.signals.map(sig => {
      const sym = SYMPTOMS[sig.symptomId];
      const color = Signals.colorFor(sym, sig.severity);
      return `<span class="signal-badge" style="background:${color}">${sig.label}</span>`;
    }).join('');
  }

  // --- кнопки скорости: [⏸/▶ play/pause = 1x] [▶▶ 2x] [▶▶▶▶ 4x] ---
  const pauseBtn = document.getElementById('speed-pause');
  const speed2Btn = document.querySelector('.speed-btn[data-speed="2"]');
  const speed4Btn = document.querySelector('.speed-btn[data-speed="4"]');

  function setSpeedAndPlay(v) {
    Loop.setSpeed(v);
    Loop.setPaused(false);
    syncPauseBtn();
    syncSpeedBtns();
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      if (Loop.paused) {
        Loop.setSpeed(1);
        Loop.setPaused(false);
      } else {
        Loop.setPaused(true);
      }
      syncPauseBtn();
      syncSpeedBtns();
    });
  }

  if (speed2Btn) speed2Btn.addEventListener('click', () => setSpeedAndPlay(2));
  if (speed4Btn) speed4Btn.addEventListener('click', () => setSpeedAndPlay(4));

  // --- панели (Анализы / Энциклопедия / Желания / Рекорды) ---
  const panelOverlay = document.getElementById('panel-overlay');
  const panelTitle = document.getElementById('panel-title');
  const panelContent = document.getElementById('panel-content');
  const panelClose = document.getElementById('panel-close');


  function renderSettings() {
    const st = Settings.load();
    const diffs = [['easy', 'Лёгкий'], ['normal', 'Норма'], ['hard', 'Сложный']];
    let html = '<div class="panel-section-title">Сложность</div>';
    html += '<div class="wish-grid">' + diffs.map(([id, l]) =>
      `<button class="wish-btn ${st.difficulty === id ? 'active' : ''}" data-diff="${id}"><span class="wish-label">${l}</span><span class="wish-status">${id === 'easy' ? '×0.7 урон' : id === 'hard' ? '×1.4 урон' : '×1.0'}</span></button>`
    ).join('') + '</div>';
    html += '<div class="panel-section-title">Сохранение</div>';
    html += '<button class="menu-btn" id="reset-save">Сбросить сохранение</button>';
    return html;
  }

  function bindSettings() {
    panelContent.querySelectorAll('.wish-btn[data-diff]').forEach(btn => {
      btn.addEventListener('click', () => {
        Settings.set('difficulty', btn.dataset.diff);
        state.settings = Settings.load();
        panelContent.innerHTML = renderSettings();
        bindSettings();
      });
    });
    const reset = document.getElementById('reset-save');
    if (reset) reset.addEventListener('click', () => {
      Save.clear();
      Settings.save(Object.assign({}, Settings.defaults));
      panelContent.innerHTML = renderSettings();
      bindSettings();
      refreshMenu();
    });
  }


  if (panelOverlay) {
    panelOverlay.addEventListener('click', (e) => {
      const item = e.target.closest('.enc-item[data-highlight]');
      if (!item) return;
      const organs = (item.dataset.highlight || '').split(',').filter(x => x);
      if (!organs.length) return;
      panelOverlay.style.display = 'none';
      if (typeof resumeAfterOverlay === 'function') resumeAfterOverlay();
      if (typeof Scheme !== 'undefined' && Scheme.setHighlight) Scheme.setHighlight(organs, 5000);
    });
  }

  function openPanel(kind) {
    if (!panelOverlay) return;
    let title = '', html = '';
    if (kind === 'analyses') {
      title = 'Анализы';
      html = Analyses.renderPanel(state, openPanel._anTab || 'blood');
    } else if (kind === 'encyclopedia') {
      title = 'Энциклопедия';
      html = Encyclopedia.render(state);
    } else if (kind === 'wishes') {
      title = 'Желания';
      html = Wishes.render(state);
    } else if (kind === 'records') {
      title = 'Рекорды';
      html = Records.render(started && !state.dead ? state : null);
    } else if (kind === 'settings') {
      title = 'Настройки';
      html = renderSettings();
    }
    panelTitle.textContent = title;
    panelContent.innerHTML = html;
    pauseForOverlay();
    panelOverlay.style.display = 'flex';

    if (kind === 'wishes') {
      panelContent.querySelectorAll('.wish-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.wish;
          const res = Wishes.activate(id, state);
          if (res.ok) {
            panelOverlay.style.display = 'none';
            if (typeof resumeAfterOverlay === 'function') resumeAfterOverlay();
          }
        });
      });
    }
  }

  document.querySelectorAll('.bottom-icon-btn').forEach(btn => {
    btn.addEventListener('click', () => openPanel(btn.dataset.panel));
  });
  if (panelClose) panelClose.addEventListener('click', () => {
    panelOverlay.style.display = 'none';
    resumeAfterOverlay();
    if (state.dead && deathScreen) deathScreen.style.display = 'flex';
    else if (typeof started !== 'undefined' && !started && menu) menu.style.display = 'flex';
  });


  // --- экран смерти ---
  const deathScreen = document.getElementById('death-screen');
  const deathDetails = document.getElementById('death-details');
  const deathNew = document.getElementById('death-new');
  const deathRecords = document.getElementById('death-records');
  let deathShown = false;

  function buildDeathChain(s) {
    const hist = (s.history || []).slice(-12);
    if (!hist.length) return '';
    const icons = { signal: '⚠', organ: '🩹', event: '📝' };
    let html = '<div class="death-chain-title">Что привело к этому</div><div class="death-chain">';
    for (const h of hist) {
      const ic = icons[h.kind] || '·';
      html += `<div class="death-chain-item"><span class="dc-t">t=${h.t}с</span> ${ic} ${h.text}</div>`;
    }
    html += '</div>';
    const tips = {
      brain: 'Следи за кислородом и глюкозой: мозг страдает первым. Глубокий вдох при одышке, хлеб/рис при голоде.',
      heart: 'Сердце — насос. Его HP падает от дефицита кислорода/износа. Следи за SpO2 и пульсом.',
      lungs: 'Лёгкие зависят от кислорода в крови и железа. При одышке — глубокий вдох и покой.',
      kidneys: 'Почки страдают от обезвоживания и отходов. Пей воду, следи за давлением.'
    };
    if (tips[s.deathCause]) html += `<div class="death-tip">Совет: ${tips[s.deathCause]}</div>`;
    return html;
  }

  function buildDeathChain(s) {
    const hist = (s.history || []).slice(-12);
    if (!hist.length) return '';
    const icons = { signal: '⚠', organ: '🩹', event: '📝' };
    let html = '<div class="death-chain-title">Что привело к этому</div><div class="death-chain">';
    for (const h of hist) {
      const ic = icons[h.kind] || '·';
      html += `<div class="death-chain-item"><span class="dc-t">t=${h.t}с</span> ${ic} ${h.text}</div>`;
    }
    html += '</div>';
    const tips = {
      brain: 'Следи за кислородом и глюкозой: мозг страдает первым. Глубокий вдох при одышке, хлеб/рис при голоде.',
      heart: 'Сердце — насос. Его HP падает от дефицита кислорода/износа. Следи за SpO2 и пульсом.',
      lungs: 'Лёгкие зависят от кислорода в крови и железа. При одышке — глубокий вдох и покой.',
      kidneys: 'Почки страдают от обезвоживания и отходов. Пей воду, следи за давлением.'
    };
    if (tips[s.deathCause]) html += `<div class="death-tip">Совет: ${tips[s.deathCause]}</div>`;
    return html;
  }

  function showDeath(s) {
    if (deathShown) return;
    deathShown = true;
    Loop.setPaused(true);
    if (pauseBtn) { pauseBtn.classList.add('active'); pauseBtn.textContent = '▶'; }
    Records.add(Records.fromState(s));
    Save.clear();
    ['event-overlay', 'invasion-overlay', 'log-overlay', 'panel-overlay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    if (deathDetails) {
      const causeMap = {
        brain: 'Отказ мозга', heart: 'Остановка сердца',
        lungs: 'Отказ лёгких', kidneys: 'Отказ почек'
      };
      const years = State.ageYears(s).toFixed(1);
      const sec = Math.round(s.elapsedSeconds);
      const stageLabel = (STAGES[s.stage] && STAGES[s.stage].label) || s.stage;
      deathDetails.innerHTML =
        `<div>Причина: <b>${causeMap[s.deathCause] || s.deathCause}</b></div>` +
        `<div>Возраст: ${years} г (${sec} с) · этап: ${stageLabel}</div>` +
        `<div>Общий износ: ${(s.wearTotal || 0).toFixed(1)}%</div>` +
        buildDeathChain(s);
    }
    if (deathScreen) deathScreen.style.display = 'flex';
  }

  if (deathNew) deathNew.addEventListener('click', () => {
    if (deathScreen) deathScreen.style.display = 'none';
    Save.clear();
    location.reload();
  });
  const deathLogs = document.getElementById('death-logs');
  if (deathLogs) deathLogs.addEventListener('click', () => {
    Logger.toggle(true);
  });

  if (deathRecords) deathRecords.addEventListener('click', () => {
    if (deathScreen) deathScreen.style.display = 'none';
    openPanel('records');
  });


  // --- интро при рождении ---
  const introOverlay = document.getElementById('intro-overlay');
  const introText = document.getElementById('intro-text');
  const introButtons = document.getElementById('intro-buttons');

  function showIntro(cb) {
    const origin = INTRO_ORIGINS[Math.floor(Math.random() * INTRO_ORIGINS.length)];
    state.origin = origin.id;
    introText.textContent = origin.text;
    introButtons.innerHTML = '';

    // применить стартовые модификаторы места рождения
    const blood = state.pools.blood;
    for (const k in (origin.mods || {})) {
      const v = origin.mods[k];
      if (k === 'reserveMult') {
        for (const id in state.organs) {
          if (state.organs[id].reserve > 0) state.organs[id].reserve *= v;
        }
      } else if (k.endsWith('Health')) {
        const organ = k.replace('Health', '');
        if (state.organs[organ]) state.organs[organ].health += v;
      } else if (k === 'muscleFatigue') {
        state.muscleFatigue = Math.max(0, state.muscleFatigue + v);
      } else if (k === 'fullness') {
        state.fullness = Math.max(0, Math.min(100, state.fullness + v));
      } else if (blood[k] !== undefined) {
        blood[k] = Math.max(0, Math.min(100, blood[k] + v));
      }
    }

    const btn = document.createElement('button');
    btn.className = 'menu-btn primary';
    btn.textContent = 'Сделать первый вдох';
    btn.addEventListener('click', () => {
      introOverlay.style.display = 'none';
      cb();
    });
    introButtons.appendChild(btn);
    introOverlay.style.display = 'flex';
  }

  // --- игровой цикл ---
  let n = 0;
  let started = false;

  function startGame() {
    if (started) return;
    started = true;
    Indicators.compute(state);
    Signals.evaluate(state);
    Scheme.draw();
    renderOverlay(state);

    Loop.start(state, (s) => {
      n++;
      if (typeof Combat !== 'undefined' && s.activeInvasion) Combat.tick(s);
      Indicators.compute(s);
      Signals.evaluate(s);
      Logger.checkEvents(s);
      if (n % 50 === 0 && !s.dead) Save.save(s);
      if (s.dead) showDeath(s);           // автосейв раз в 5 секунд
      if (n % 10 === 0) Logger.snapshot(s);
      if (n % 3 === 0) {
        Scheme.draw();
        renderOverlay(s);
        if (Panels.selectedId && Panels.isOpen()) {
          Panels.update(s);
          if (Panels.miniCanvas) {
            const st = s.organs[Panels.selectedId];
            if (st) Scheme.drawMiniOrgan(Panels.miniCanvas, Panels.selectedId, st.health);
          }
        }
      }
    });
  }

  // автосейв при уходе со страницы
  window.addEventListener('pagehide', () => { if (started) Save.save(state); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && started) Save.save(state);
  });

  // --- главное меню ---
  const menu = document.getElementById('main-menu');
  const menuNew = document.getElementById('menu-new');
  const menuContinue = document.getElementById('menu-continue');
  const menuRecords = document.getElementById('menu-records');
  const menuSettings = document.getElementById('menu-settings');
  const menuInfo = document.getElementById('menu-info');

  function refreshMenu() {
    if (menuContinue) menuContinue.disabled = !Save.has();
  }
  refreshMenu();

  if (menuNew) menuNew.addEventListener('click', () => {
    Save.clear();
    if (menu) menu.style.display = 'none';
    for (const k in state) delete state[k];
    Object.assign(state, State.create());
    TraitSystem.roll(state);
    if (state.traitMods && state.traitMods.reserveMult) {
      for (const id in state.organs) {
        if (state.organs[id].reserve > 0) {
          state.organs[id].reserve *= state.traitMods.reserveMult;
        }
      }
    }
    if (!state.habits) state.habits = {};
    if (!state.habitBlocked) state.habitBlocked = {};
    showIntro(() => {
      startGame();
      Events.init(state);
      if (typeof Combat !== 'undefined') Combat.init(state);
    });
  });

  if (menuContinue) menuContinue.addEventListener('click', () => {
    const loaded = Save.load();
    if (!loaded) { if (menuInfo) menuInfo.textContent = 'Сохранений пока нет'; return; }
    Object.assign(state, loaded);
    state.substances = state.pools.blood;   // восстановить алиас
    if (!state.indicators) state.indicators = { pulse: 70, pressure: 120, temperature: 36.6, spo2: 98, respiration: 15 };
    if (menu) menu.style.display = 'none';
    startGame();
  });

  if (menuSettings) menuSettings.addEventListener('click', () => {
    if (menu) menu.style.display = 'none';
    openPanel('settings');
  });

  if (menuRecords) menuRecords.addEventListener('click', () => {
    if (menu) menu.style.display = 'none';
    openPanel('records');
  });
});
