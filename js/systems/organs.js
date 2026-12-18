// organs.js — логика органов: фоновый износ и общий wearTotal.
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
  }
};
