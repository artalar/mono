import { colord } from "colord";
import { contrast } from "./contrast.js";

// Scope the playground to its specimen so Storybook can mount it repeatedly.
export function initializeTheme(root) {
  const mainPicker = root.querySelector('#colorpicker-main');
  const backPicker = root.querySelector('#colorpicker-back');
  if (!mainPicker || !backPicker) return () => {};

  const presets = root.querySelector('#palette-presets');
  if (presets) {
    const startingHue = Math.random() * 360;
    const buttons = Array.from({ length: 4 }, (_, index) => {
      // Separate hue bands guarantee four distinct directions on every load.
      const color = colord({
        h: (startingHue + index * 90 + Math.random() * 30) % 360,
        s: 35 + Math.random() * 45,
        l: index % 2 === 0 ? 15 + Math.random() * 15 : 75 + Math.random() * 15
      });
      const ink = color.toHex();
      const paper = contrast(color).toHex();
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.ink = ink;
      button.dataset.paper = paper;
      button.style.setProperty('--preset-ink', ink);
      button.style.setProperty('--preset-paper', paper);
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `<span aria-hidden="true">Aa<span>↗</span></span><b>Palette 0${index + 1}</b>`;
      return button;
    });
    presets.replaceChildren(...buttons);
  }

  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (main, back) => {
    root.style.setProperty('--mono-main', main);
    root.style.setProperty('--mono-back', back);
    mainPicker.value = main;
    backPicker.value = back;
    root.querySelector('#ink-value').textContent = main;
    root.querySelector('#paper-value').textContent = back;
    for (const preset of root.querySelectorAll('[data-ink][data-paper]')) {
      preset.setAttribute('aria-pressed', String(preset.dataset.ink === main && preset.dataset.paper === back));
    }
  };
  const reset = () => scheme.matches
    ? apply('#eeeeee', '#111111')
    : apply('#111111', '#eeeeee');
  const input = ({ target }) => {
    if (target !== mainPicker && target !== backPicker) return;
    const color = colord(target.value);
    const synced = root.querySelector('#colorpicker-sync').checked;
    apply(
      target === mainPicker ? color.toHex() : synced ? contrast(color).toHex() : mainPicker.value,
      target === backPicker ? color.toHex() : synced ? contrast(color).toHex() : backPicker.value
    );
  };
  const click = ({ target }) => {
    const button = target.closest('button');
    if (button?.dataset.ink && button?.dataset.paper) apply(button.dataset.ink, button.dataset.paper);
    if (button?.id === 'colorreset') reset();
    if (button?.id === 'colorinvert') apply(backPicker.value, mainPicker.value);
    if (button?.id === 'colormix') {
      const color = colord({ h: Math.random() * 360, s: 20 + Math.random() * 80, l: 10 + Math.random() * 80 });
      apply(color.toHex(), contrast(color).toHex());
    }
  };
  root.addEventListener('input', input);
  root.addEventListener('click', click);
  scheme.addEventListener('change', reset);
  reset();
  return () => {
    root.removeEventListener('input', input);
    root.removeEventListener('click', click);
    scheme.removeEventListener('change', reset);
  };
}
