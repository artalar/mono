import { expect, userEvent, within } from "storybook/test";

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
    await userEvent.click(canvas.getByRole("button", { name: "invert" }));
    await expect(ink.value).toBe(originalPaper);
    await expect(paper.value).toBe(originalInk);
    await userEvent.click(canvas.getByRole("button", { name: "mix" }));
    await expect(ink.value).not.toBe(paper.value);
    await userEvent.click(canvas.getByRole("button", { name: "reset" }));
    await expect(ink.value).toBe(originalInk);
    await expect(paper.value).toBe(originalPaper);
  }
};
