import {
  INTER_400,
  INTER_600,
  INTER_700,
  INTER_800,
  INTER_900,
} from "./certificate-fonts.generated";

/**
 * Polices embarquées directement dans le SVG : le rendu est identique dans le
 * navigateur et lors de la conversion du SVG en PDF sur le serveur.
 */
export const CERTIFICATE_FONT_CSS = [
  [400, INTER_400],
  [600, INTER_600],
  [700, INTER_700],
  [800, INTER_800],
  [900, INTER_900],
]
  .map(
    ([weight, base64]) =>
      `@font-face{font-family:'3WInter';font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${base64}) format('woff2');}`
  )
  .join("");
