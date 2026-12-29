import { preload } from "react-dom";
import "./fonts.css";

// The font files are in public/fonts, their CSS in fonts.css. The classes set the --font-* variables.
// The font variables sit on <html>: the App shell tokens live on :root and read them from there.
// Barlow carries the reading text; Anton, a condensed poster face, sets the brand, titles and the campaign posters.
export const bodySans = {
  variable: "ff-bm-body",
  preload: [
    "/fonts/barlow-700-latin.98aa8b5c.woff2",
    "/fonts/barlow-600-latin.488b5809.woff2",
    "/fonts/barlow-500-latin.80e7dc56.woff2",
    "/fonts/barlow-400-latin.7a686e76.woff2",
  ],
};

export const poster = {
  variable: "ff-bm-poster",
  preload: ["/fonts/anton-latin.23aab0b2.woff2"],
};

/** Asks for the main files before the CSS is read. Call it in the layout with the fonts the page uses. */
export function preloadFonts(...fonts: { readonly preload: readonly string[] }[]) {
  for (const href of fonts.flatMap((font) => font.preload)) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
