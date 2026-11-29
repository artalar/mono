import { colord } from "colord";
import { contrast } from "./contrast.js";

// Mix different paper treatments and independent ink hues, rather than
// always tinting/shading the same hue in a fixed light/dark order.
export function generatePalettes() {
  const startingHue = Math.random() * 360;
  const treatments = [
    { saturation: [45, 95], lightness: [12, 27] },
    { saturation: [65, 100], lightness: [40, 65] },
    { saturation: [25, 75], lightness: [72, 87] },
    { saturation: [10, 45], lightness: [90, 97] }
  ];
  const sample = ([min, max]) => min + Math.random() * (max - min);
  const palettes = treatments.map((treatment, index) => {
    const hue = (startingHue + index * 90 + Math.random() * 60) % 360;
    const paper = colord(colord({ h: hue, s: sample(treatment.saturation), l: sample(treatment.lightness) }).toHex());
    const lightInk = !colord('#000').isReadable(paper);
    let ink = colord({
      h: (hue + 60 + Math.random() * 240) % 360,
      s: 15 + Math.random() * 85,
      l: lightInk ? 86 + Math.random() * 10 : 5 + Math.random() * 18
    });
    for (let attempt = 0; attempt < 12 && !colord(ink.toHex()).isReadable(paper); attempt++) {
      ink = lightInk ? ink.lighten(.04) : ink.darken(.04);
    }
    if (!colord(ink.toHex()).isReadable(paper)) ink = contrast(paper);
    return { ink: ink.toHex(), paper: paper.toHex() };
  });
  for (let index = palettes.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [palettes[index], palettes[other]] = [palettes[other], palettes[index]];
  }
  return palettes;
}

// Scope the playground to its specimen so Storybook can mount it repeatedly.
export function initializeTheme(root) {
  const mainPicker = root.querySelector('#colorpicker-main');
  const backPicker = root.querySelector('#colorpicker-back');
  if (!mainPicker || !backPicker) return () => {};

  const presets = root.querySelector('#palette-presets');
  if (presets) {
    const buttons = generatePalettes().map(({ ink, paper }, index) => {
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
