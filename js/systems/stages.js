// stages.js — переключение этапов взросления по времени (с разбросом из stagePlan).
const Stages = {
  update(state) {
    if (!state.stagePlan || !state.stagePlan.length) return;
    let cur = state.stagePlan[0].id;
    for (const step of state.stagePlan) {
      if (state.elapsedSeconds < step.endSec) { cur = step.id; break; }
      cur = step.id;
    }
    state.stage = cur;
  }
};
