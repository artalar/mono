import { expect, userEvent, within } from "storybook/test";

import { colord } from "colord";

import { initializeTheme } from "../theme.js";

import initialPageDocument from "../index.html?raw";
import { extractBodyMarkup } from "./utils/html";


const initialOverviewMarkup = extractBodyMarkup(initialPageDocument);
let cleanupTheme = () => {};

export default {
  title: "Overview/Home",
  parameters: {
    layout: "fullscreen"
  }
};

export const InitialLanding = {
  render: () => {
    cleanupTheme();
    const root = document.createElement("div");
    root.innerHTML = initialOverviewMarkup;
    cleanupTheme = initializeTheme(root);
    return root;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 1, name: "mono" })
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Github" })).toBeVisible();
    const ink = canvas.getByLabelText("Foreground color");
    const paper = canvas.getByLabelText("Background color");
    const originalInk = ink.value;
    const originalPaper = paper.value;
    const presets = canvas.getAllByRole("button", { name: /Palette 0[1-4]/ });
    await expect(presets).toHaveLength(4);
    await expect(new Set(presets.map(button => button.dataset.ink)).size).toBe(4);
    for (const preset of presets) {
      const { ink: presetInk, paper: presetPaper } = preset.dataset;
      await expect(colord(presetInk).isReadable(presetPaper)).toBe(true);
      await userEvent.click(preset);
      await expect(ink.value).toBe(presetInk);
      await expect(paper.value).toBe(presetPaper);
      await expect(preset).toHaveAttribute("aria-pressed", "true");
      await expect(canvasElement.querySelector('#ink-value').textContent).toBe(presetInk);
    }
    await userEvent.click(canvas.getByRole("button", { name: "reset" }));
    await userEvent.click(canvas.getByRole("button", { name: "invert" }));
    await expect(ink.value).toBe(originalPaper);
    await expect(paper.value).toBe(originalInk);
    await userEvent.click(canvas.getByRole("button", { name: "Surprise me" }));
    await expect(ink.value).not.toBe(paper.value);
    await userEvent.click(canvas.getByRole("button", { name: "reset" }));
    await expect(ink.value).toBe(originalInk);
    await expect(paper.value).toBe(originalPaper);
  }
};
