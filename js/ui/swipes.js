// swipes.js — обработка тапов по схеме.
const Swipes = {
  init(canvas, state) {
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const lx = (sx - Scheme.offsetX) / Scheme.scale;
      const ly = (sy - Scheme.offsetY) / Scheme.scale;
      const id = Scheme.hitTest(lx, ly);

      if (id && id !== Scheme.selected) {
        Scheme.selected = id;
        Panels.showOrgan(id, state);
      } else {
        // повторный тап по выбранному или пустое место — снять выделение
        Scheme.selected = null;
        if (Panels.hide) Panels.hide();
      }
      Scheme.draw();
    });
  }
};
