// encyclopedia.js — энциклопедия: органы, вещества, цепочки.
const Encyclopedia = {
  substanceInfo: {
    oxygen:    { what: 'Газ-окислитель: без него клетки не дышат.', where: 'Лёгкие → кровь → органы.', deficit: 'Одышка, SpO2 падает, мозг страдает первым.', excess: 'Редко (головокружение).', depends: 'Железо, лёгкие.', organs: ['lungs', 'vessels', 'brain', 'heart', 'muscles'] },
    co2:       { what: 'Продукт дыхания, выводится лёгкими.', where: 'Органы → кровь → лёгкие.', deficit: '—', excess: 'Учащённое дыхание.', depends: 'Лёгкие.', organs: ['vessels', 'lungs'] },
    glucose:   { what: 'Главное топливо клеток.', where: 'Еда → кровь; печень ↔ гликоген; жир при дефиците.', deficit: 'Слабость, мозг голодает, урон здоровью.', excess: 'Жир (липогенез), инсулин растёт.', depends: 'Инсулин, глюкагон, печень, поджелудочная.', organs: ['vessels', 'liver', 'pancreas', 'brain', 'muscles'] },
    amino:     { what: 'Стройматериал (белок).', where: 'Мясо/рыба/яйца → кровь → мышцы, органы.', deficit: 'Мышцы слабеют, плохое восстановление.', excess: 'В отходы (мочевина).', depends: 'Кишечник, печень, почки.', organs: ['vessels', 'muscles', 'liver', 'kidneys'] },
    lipids:    { what: 'Жиры: энергия, запас.', where: 'Еда (с желчью) → кровь → жир, печень.', deficit: 'Слабость.', excess: 'Жировой слой, нагрузка на печень.', depends: 'Желчный.', organs: ['gallbladder', 'intestines', 'liver', 'vessels'] },
    water:     { what: 'Баланс жидкости, давление.', where: 'Питьё → кровь → почки.', deficit: 'Жажда, давление падает, урон здоровью.', excess: 'Отёки, нагрузка на почки.', depends: 'Почки, натрий/калий.', organs: ['vessels', 'kidneys'] },
    waste:     { what: 'Продукты распада (мочевина).', where: 'Метаболизм → кровь → почки.', deficit: '—', excess: 'Отравление, отёки.', depends: 'Почки.', organs: ['vessels', 'kidneys'] },
    iron:      { what: 'Переносит кислород в крови.', where: 'Мясо/рыба → кровь.', deficit: 'Слабость, SpO2 ниже.', excess: 'Токсично.', depends: 'Кишечник.', organs: ['vessels', 'intestines'] },
    calcium:   { what: 'Кости, мышцы, сердце.', where: 'Молоко/орехи → кровь.', deficit: 'Судороги, слабость сердца.', excess: 'Камни.', depends: 'Витамины, почки.', organs: ['vessels', 'muscles'] },
    sodium:    { what: 'Держит воду, давление.', where: 'Соль → кровь.', deficit: 'Слабость, давление падает.', excess: 'Высокое давление, отёки.', depends: 'Почки, вода.', organs: ['vessels', 'kidneys'] },
    potassium: { what: 'Ритм сердца.', where: 'Фрукты/овощи → кровь.', deficit: 'Аритмия.', excess: 'Аритмия.', depends: 'Почки.', organs: ['vessels', 'kidneys', 'heart'] },
    trace:     { what: 'Витамины и микроэлементы.', where: 'Фрукты/овощи/витамины → кровь.', deficit: 'Общая слабость, медленное восстановление.', excess: '—', depends: 'Пищеварение.', organs: ['vessels', 'intestines'] },
    insulin:   { what: 'Открывает клетки для глюкозы, строит гликоген.', where: 'Поджелудочная → кровь (при высокой глюкозе).', deficit: 'Глюкоза не заходит в мышцы.', excess: 'Глюкоза уходит в жир.', depends: 'Глюкоза, поджелудочная.', organs: ['pancreas', 'vessels', 'liver', 'muscles'] },
    glucagon:  { what: 'Разбирает гликоген в глюкозу.', where: 'Поджелудочная → кровь (при низкой глюкозе).', deficit: 'Печень не отдаёт запас.', excess: '—', depends: 'Глюкоза, печень.', organs: ['pancreas', 'vessels', 'liver'] },
    hormones:  { what: 'Щитовидка/надпочечники: скорость обмена, стресс.', where: 'Железы → кровь.', deficit: 'Обмен замедлен, вялость.', excess: 'Ускорение, пульс вверх.', depends: 'Мозг, щитовидка.', organs: ['brain', 'thyroid', 'adrenals'] },
    glycogen:  { what: 'Запас глюкозы в печени.', where: 'Печень (собирается при высокой глюкозе, отдаётся при низкой).', deficit: 'Нет буфера — глюкоза крови падает быстро.', excess: 'Склад полон.', depends: 'Глюкоза, инсулин, глюкагон.', organs: ['liver'] }
  },

  chainInfo: [
    { title: 'Кислородный путь', text: 'Лёгкие → кровь → мозг, сердце, мышцы, печень, почки. При дефиците первым страдает мозг (мгновенная смерть при HP=0). Авто-дыхание: при O₂<75 кровь дышит чаще.', organs: ['lungs','vessels','brain','heart','muscles','liver','kidneys'] },
    { title: 'Глюкозный буфер', text: 'Кровь ↔ печень (гликоген) ↔ жир. Без еды: ~2–3 мин на гликогене, потом ~2–3 мин на липолизе (жир → глюкоза), потом дефицит и урон. Ешь хлеб/рис раз в 15–20 сек, чтобы пополнять буфер.', organs: ['liver','pancreas','brain','muscles'] },
    { title: 'Жиры и желчь', text: 'Желчный → кишечник: желчь расщепляет жиры из еды. Нет желчи — липиды не усваиваются. Лишние липиды → жировой слой (lipogenesis) при высоком инсулине.', organs: ['gallbladder','intestines','liver'] },
    { title: 'Белок и аминокислоты', text: 'Мясо/рыба/яйца → кишечник → кровь → мышцы/органы. Дефицит — слабость, плохое восстановление, урон здоровью.', organs: ['stomach','intestines','muscles','liver','kidneys'] },
    { title: 'Вода и почки', text: 'Вода → кровь → почки фильтруют → вывод (моча). Дефицит воды — урон здоровью + падение давления. Избыток — отёки, нагрузка на почки.', organs: ['kidneys','vessels'] },
    { title: 'Сердце-насос', text: 'Сердце гонит кровь. HP < 80% → все органы получают урон. Сердце на 0 → резерв тает 10/сек → остановка сердца через ~10 сек (если не починить).', organs: ['heart'] },
    { title: 'Мозг-командир', text: 'Мозг управляет поведением (сон/активность/покой/стресс) и эндокринной командой (через гипоталамус → гипофиз → железы). Режим мозга меняет расход: сон ×0.7, покой ×0.9, активность ×1.2, стресс ×1.4.', organs: ['brain','thyroid','adrenals'] }
  ],

  renderOrgans(state) {
    let html = '<div class="panel-section-title">Органы</div>';
    for (const id in ORGANS) {
      const o = ORGANS[id], st = state.organs[id];
      if (!st) continue;
      const vital = o.vital ? 'жизненно важный' : 'обычный';
      html += `<div class="panel-item"><span class="pi-label">${o.label}</span><span class="pi-value">${Math.round(st.health)} · ${vital}</span></div>`;
    }
    return html;
  },

  renderSubstances(state) {
    let html = '<div class="panel-section-title">Вещества</div>';
    for (const id in this.substanceInfo) {
      const info = this.substanceInfo[id];
      const sub = SUBSTANCES[id];
      const hl = (info.organs || []).join(',');
      html += `<div class="enc-item clickable" data-highlight="${hl}"><div class="enc-title">${sub ? sub.label : id}</div>` +
        `<div class="enc-row"><b>Что:</b> ${info.what}</div>` +
        `<div class="enc-row"><b>Откуда/куда:</b> ${info.where}</div>` +
        (info.deficit !== '—' ? `<div class="enc-row"><b>Дефицит:</b> ${info.deficit}</div>` : '') +
        (info.excess !== '—' ? `<div class="enc-row"><b>Избыток:</b> ${info.excess}</div>` : '') +
        `<div class="enc-row"><b>Зависит от:</b> ${info.depends}</div></div>`;
    }
    return html;
  },

  renderChains() {
    let html = '<div class="panel-section-title">Цепочки и зависимости</div>';
    for (const c of this.chainInfo) {
      const hl = (c.organs || []).join(',');
      html += `<div class="enc-item clickable" data-highlight="${hl}"><div class="enc-title">${c.title}</div><div class="enc-row">${c.text}</div></div>`;
    }
    return html;
  },

  render(state) {
    return this.renderOrgans(state) + this.renderSubstances(state) + this.renderChains();
  }
};
