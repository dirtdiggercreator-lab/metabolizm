// encyclopedia.js — энциклопедия (упрощённо: список органов + описание).
const Encyclopedia = {
  renderOrgans(state) {
    let html = '<div class="panel-section-title">Органы</div>';
    for (const id in ORGANS) {
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!st) continue;
      const vital = o.vital ? 'жизненно важный' : 'обычный';
      html += `<div class="panel-item"><span class="pi-label">${o.label}</span>` +
              `<span class="pi-value">${Math.round(st.health)} · ${vital}</span></div>`;
    }
    html += '<div class="panel-section-title">Подсказка</div>' +
            '<div style="color:#8b95a5">Статьи по цепочкам и состояниям появятся позже. Пока можно нажать на орган в схеме и посмотреть его состояние.</div>';
    return html;
  }
};
