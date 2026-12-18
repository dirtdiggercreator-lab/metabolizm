// main.js — точка входа.
window.addEventListener('DOMContentLoaded', () => {
  const state = State.create();
  window.__state = state;

  const canvas = document.getElementById('scheme-canvas');
  Scheme.init(canvas, state);

  // временно: тест — снижаем здоровье печени и сердца, чтобы увидеть цвета
  // (потом уберём)
  state.organs.liver.health = 55;
  state.organs.heart.health = 35;
  state.organs.kidneys.health = 85;
  state.fatOverload = 30;

  let n = 0;
  Loop.start(state, (s) => {
    n++;
    if (n % 3 === 0) Scheme.draw();
  });
});
