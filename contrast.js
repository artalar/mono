import { colord, extend } from "colord";
import a11yPlugin from "colord/plugins/a11y";
import mixPlugin from "colord/plugins/mix";

extend([a11yPlugin, mixPlugin]);

// https://github.com/omgovich/colord/issues/85#issuecomment-6951782642
export function contrast(color) {
  const base = colord(color);
  const palette = colord("#000").isReadable(base)
    ? base.shades(20)
    : base.tints(20);

  return palette
    .map((candidate) => colord(candidate.toHex()))
    .find((candidate) => candidate.isReadable(base));
}
