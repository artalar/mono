import { colord } from "colord";
import { contrast } from "./contrast.js";

// Scope the playground to its specimen so Storybook can mount it repeatedly.
export function initializeTheme(root) {
  const mainPicker = root.querySelector('#colorpicker-main');
  const backPicker = root.querySelector('#colorpicker-back');
  if (!mainPicker || !backPicker) return () => {};

  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (main, back) => {
    root.style.setProperty('--mono-main', main);
    root.style.setProperty('--mono-back', back);
    mainPicker.value = main;
    backPicker.value = back;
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
