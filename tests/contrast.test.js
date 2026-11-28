import assert from "node:assert/strict";
import test from "node:test";
import { colord } from "colord";
import { contrast } from "../contrast.js";

test("finds readable colors for grays, including middle gray", () => {
  for (let channel = 0; channel <= 255; channel++) {
    const background = colord({ r: channel, g: channel, b: channel });
    const foreground = contrast(background);
    assert.ok(foreground?.isReadable(background), background.toHex());
    assert.ok(colord(foreground.toHex()).isReadable(background), background.toHex());
  }
});

test("finds readable colors throughout the RGB gamut", () => {
  for (let r = 0; r <= 255; r += 17) {
    for (let g = 0; g <= 255; g += 17) {
      for (let b = 0; b <= 255; b += 17) {
        const background = colord({ r, g, b });
        const foreground = contrast(background);
        assert.ok(foreground?.isReadable(background), background.toHex());
        assert.ok(colord(foreground.toHex()).isReadable(background), background.toHex());
      }
    }
  }
});
