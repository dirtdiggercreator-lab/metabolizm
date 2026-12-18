// organs.js — логика органов: износ, здоровье (урон/восстановление), смерть.
const Organs = {
  updateWear(state, dt) {
    for (const id in state.organs) {
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!o || !st) continue;
      const rate = o.baseWearRate || 0;
      st.wear = Math.min(100, st.wear + rate * dt);
    }
  },

  computeWearTotal(state) {
    let sumW = 0, sumWeight = 0, maxVitalWear = 0;
    for (const id in state.organs) {
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!o || !st) continue;
      const w = o.weight || 1;
      sumW += st.wear * w;
      sumWeight += w;
      if (o.vital && st.wear > maxVitalWear) maxVitalWear = st.wear;
    }
    let total = sumWeight ? sumW / sumWeight : 0;
    if (maxVitalWear > BALANCE.wearTotalVitalThreshold) {
      total = Math.max(total, maxVitalWear);
    }
    state.wearTotal = Math.round(total * 10) / 10;
    return state.wearTotal;
  },

  updateHealth(state, dt) {
    const blood = state.pools.blood || {};
    const bloodO2 = blood.oxygen || 0;
    const bloodGlucose = blood.glucose || 0;

    // системный урон: если в крови дефицит O2 или глюкозы — страдают все органы
    let systemicDamage = 0;
    if (bloodO2 < SUBSTANCES.oxygen.deficit) {
      const depth = (SUBSTANCES.oxygen.deficit - bloodO2) / SUBSTANCES.oxygen.deficit;
      systemicDamage += depth * 0.5;
    }
    if (bloodGlucose < SUBSTANCES.glucose.deficit) {
      const depth = (SUBSTANCES.glucose.deficit - bloodGlucose) / SUBSTANCES.glucose.deficit;
      systemicDamage += depth * 0.4;
    }

    for (const id in state.organs) {
      if (id === 'blood') continue;
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!o || !st) continue;

      let dmgRate = systemicDamage;

      // старение: чем больше износ — тем больше урона
      if (st.wear > 3) {
        dmgRate += (st.wear - 3) * 0.02;
      }
      // воспаление
      if (st.status === 'inflamed') dmgRate += 0.3;
      // хроническое состояние
      if (st.chronic) dmgRate += 0.1;
      // мозг особенно чувствителен
      if (id === 'brain' && dmgRate > 0) dmgRate *= 1.5;

      if (dmgRate > 0) {
        st.health = Math.max(0, st.health - dmgRate * dt);
      } else if (st.health < 100 && st.status === 'normal') {
        const repair = o.baseRepairRate || 0.02;
        st.health = Math.min(100, st.health + repair * dt);
      }
    }
  },

  checkDeath(state, dt) {
    if (state.dead) return;

    const brain = state.organs.brain;
    const heart = state.organs.heart;
    const lungs = state.organs.lungs;
    const kidneys = state.organs.kidneys;

    // Мозг — мгновенная смерть
    if (brain.health <= 0) {
      state.dead = true;
      state.deathCause = 'brain';
      return;
    }

    // Сердце — резервное окно
    if (heart.health <= 0) {
      if (heart.reserve <= 0) {
        state.dead = true;
        state.deathCause = 'heart';
        return;
      }
      heart.reserve = Math.max(0, heart.reserve - BALANCE.reserveDecayPerSec * dt);
    } else if (heart.reserve < ORGANS.heart.reserveMax) {
      heart.reserve = Math.min(ORGANS.heart.reserveMax, heart.reserve + BALANCE.reserveRestorePerSec * dt);
    }

    // Лёгкие — резервное окно
    if (lungs.health <= 0) {
      if (lungs.reserve <= 0) {
        state.dead = true;
        state.deathCause = 'lungs';
        return;
      }
      lungs.reserve = Math.max(0, lungs.reserve - BALANCE.reserveDecayPerSec * dt);
    } else if (lungs.reserve < ORGANS.lungs.reserveMax) {
      lungs.reserve = Math.min(ORGANS.lungs.reserveMax, lungs.reserve + BALANCE.reserveRestorePerSec * dt);
    }

    // Почки — не смерть, а хроническое состояние
    if (kidneys.health <= 0 && !kidneys.chronic) {
      kidneys.chronic = 'chronic_weak_kidneys';
    }
  }
};
