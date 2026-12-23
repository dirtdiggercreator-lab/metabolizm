// organs.js — логика органов: износ, урон, смерть, восстановление.
const Organs = {

  updateFat(state) {
    const fat = (state.pools && state.pools.fat && state.pools.fat.fat) || 0;
    state.fatOverload = Math.max(0, Math.min(100, fat - 25));
    state.fatInflammation = Math.max(0, Math.min(100, (fat - 50) * 1.2));
  },

  updateTone(state) {
    const muscles = state.organs.muscles ? state.organs.muscles.health : 100;
    const sleepPenalty = state.sleepiness || 0;
    const fatiguePenalty = state.muscleFatigue || 0;
    state.tone = Math.round(Math.max(0, Math.min(100,
      muscles * 0.4 + (100 - sleepPenalty) * 0.3 + (100 - fatiguePenalty) * 0.3)));
  },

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

  // 1) только урон
  applyDamage(state, dt) {
    const blood = state.pools.blood || {};
    const bloodO2 = blood.oxygen || 0;
    const bloodGlucose = blood.glucose || 0;

    let systemicDamage = 0;
    if (bloodO2 < SUBSTANCES.oxygen.deficit) {
      const depth = (SUBSTANCES.oxygen.deficit - bloodO2) / SUBSTANCES.oxygen.deficit;
      systemicDamage += depth * 0.5;
    }
    if (bloodGlucose < SUBSTANCES.glucose.deficit) {
      const depth = (SUBSTANCES.glucose.deficit - bloodGlucose) / SUBSTANCES.glucose.deficit;
      systemicDamage += depth * 0.4;
    }

    const bloodWater = blood.water || 0;
    if (bloodWater < SUBSTANCES.water.deficit) {
      const depth = (SUBSTANCES.water.deficit - bloodWater) / SUBSTANCES.water.deficit;
      systemicDamage += depth * 0.35;
    }

    // сердце как насос: ниже 80% эффективности — кровоснабжение хуже, бьёт по всем
    const heart = state.organs.heart;
    if (heart) {
      const eff = Math.max(0, heart.health / 100);
      if (eff < 0.8) systemicDamage += (0.8 - eff) * 0.5;
    }

    if (typeof Settings !== 'undefined') systemicDamage *= Settings.damageMult(state);

    for (const id in state.organs) {
      if (id === 'vessels') continue;
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!o || !st) continue;

      let dmgRate = systemicDamage;
      if (st.wear > 20) dmgRate += (st.wear - 20) * 0.0015;
      if (st.status === 'inflamed') dmgRate += 0.05;
      if (st.chronic) dmgRate += 0.02;
      if (id === 'brain' && dmgRate > 0) dmgRate *= 1.5;

      if (dmgRate > 0) {
        const before = st.health;
        st.health = Math.max(0, st.health - dmgRate * dt);
        if (State.pushHistory) {
          for (const th of [70, 40, 20, 10]) {
            if (before >= th && st.health < th) {
              State.pushHistory(state, 'organ', ORGANS[id].label + ': HP ' + Math.round(st.health));
            }
          }
        }
      }
    }
  },

  // 2) смерть и резерв
  checkDeath(state, dt) {
    if (state.dead) return;

    const brain = state.organs.brain;
    const heart = state.organs.heart;
    const lungs = state.organs.lungs;
    const kidneys = state.organs.kidneys;

    // мозг — мгновенная смерть
    if (brain.health <= 0) {
      state.dead = true;
      state.deathCause = 'brain';
      return;
    }

    // сердце — резервное окно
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

    // лёгкие — резервное окно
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

    // почки — хроническое состояние, не смерть
    if (kidneys.health <= 0 && !kidneys.chronic) {
      kidneys.chronic = 'chronic_weak_kidneys';
    }
  },

  // 3) восстановление — только если орган жив (health > 0)
  applyRepair(state, dt) {
    for (const id in state.organs) {
      if (id === 'vessels') continue;
      const o = ORGANS[id];
      const st = state.organs[id];
      if (!o || !st) continue;
      if (st.health > 0 && st.health < 100 && st.status === 'normal') {
        const repair = o.baseRepairRate || 0.02;
        st.health = Math.min(100, st.health + repair * dt);
      }
    }
  }
};
