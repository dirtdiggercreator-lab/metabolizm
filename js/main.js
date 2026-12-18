// main.js — точка входа с главным меню.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);
  Panels.init();
  Swipes.init(canvas, state);
  Logger.init();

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
    const hue = Math.round(score * 1.2);
    return `hsl(${hue}, 70%, 55%)`;
  }
  function bar(label, score, text) {
    return `<div class="ind-bar-row"><span class="ind-bar-label">${label}</span>` +
           `<div class="ind-bar"><div class="ind-bar-fill" style="width:${score}%;background:${colorOf(score)}"></div>` +
           `<span class="ind-bar-text">${text}</span></div></div>`;
  }

  function renderOverlay(s) {
    const ind = s.indicators;
    const stageLabel = (STAGES[s.stage] && STAGES[s.stage].label) || s.stage;
    lifeEl.innerHTML =
      `<div class="life-row">возраст: ${State.ageYears(s).toFixed(1)} г</div>` +
      `<div class="life-row">этап: ${stageLabel}</div>`;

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

  // --- кнопки скорости ---
  const pauseBtn = document.getElementById('speed-pause');
  const speedBtns = document.querySelectorAll('.speed-btn');

  function clearPause() {
    if (Loop.paused) {
      Loop.setPaused(false);
      if (pauseBtn) { pauseBtn.classList.remove('active'); pauseBtn.textContent = '⏸'; }
    }
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      const p = Loop.togglePause();
      if (p) { pauseBtn.classList.add('active'); pauseBtn.textContent = '▶'; }
      else { pauseBtn.classList.remove('active'); pauseBtn.textContent = '⏸'; }
    });
  }

  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.speed);
      Loop.setSpeed(v);
      clearPause();
      speedBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // --- нижние кнопки-панели ---
  const panelOverlay = document.getElementById('panel-overlay');
  const panelTitle = document.getElementById('panel-title');
  const panelContent = document.getElementById('panel-content');
  const panelClose = document.getElementById('panel-close');

  function openPanel(kind) {
    if (!panelOverlay) return;
    let title = '', html = '';
    if (kind === 'analyses') {
      title = 'Анализы';
      html = '<div class="panel-section-title">Кровь</div>' + Analyses.renderTab(state, 'blood');
    } else if (kind === 'encyclopedia') {
      title = 'Энциклопедия';
      html = Encyclopedia.renderOrgans(state);
    } else if (kind === 'wishes') {
      title = 'Желания';
      html = '<div class="panel-section-title">Желания</div>' +
             '<div style="color:#8b95a5">Панель желаний в разработке.</div>';
    }
    panelTitle.textContent = title;
    panelContent.innerHTML = html;
    panelOverlay.style.display = 'flex';
  }

  document.querySelectorAll('.bottom-icon-btn').forEach(btn => {
    btn.addEventListener('click', () => openPanel(btn.dataset.panel));
  });
  if (panelClose) panelClose.addEventListener('click', () => { panelOverlay.style.display = 'none'; });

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
      Indicators.compute(s);
      Signals.evaluate(s);
      Logger.checkEvents(s);
      if (n % 10 === 0) Logger.snapshot(s);
      if (n % 3 === 0) {
        Scheme.draw();
        renderOverlay(s);
        if (Panels.selectedId && Panels.isOpen() && Panels.miniCanvas) {
          const st = s.organs[Panels.selectedId];
          if (st) Scheme.drawMiniOrgan(Panels.miniCanvas, Panels.selectedId, st.health);
        }
      }
    });
  }

  // --- главное меню ---
  const menu = document.getElementById('main-menu');
  const menuNew = document.getElementById('menu-new');
  const menuContinue = document.getElementById('menu-continue');
  const menuRecords = document.getElementById('menu-records');
  const menuInfo = document.getElementById('menu-info');

  const hasSave = !!localStorage.getItem('metabolizm_save');
  if (hasSave && menuContinue) menuContinue.disabled = false;

  if (menuNew) menuNew.addEventListener('click', () => {
    if (menu) menu.style.display = 'none';
    startGame();
  });

  if (menuContinue) menuContinue.addEventListener('click', () => {
    if (!hasSave) { if (menuInfo) menuInfo.textContent = 'Сохранений пока нет'; return; }
    if (menu) menu.style.display = 'none';
    startGame();
  });

  if (menuRecords) menuRecords.addEventListener('click', () => {
    if (menuInfo) menuInfo.textContent = 'Рекордов пока нет — сыграй первую партию';
  });
});
