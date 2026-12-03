import { toBijoy, toUnicode } from "@kovapdf/bijoy-unicode";

export const MAX_CONVERTER_LENGTH = 20_000;
export type ConversionDirection = "unicode-to-bijoy" | "bijoy-to-unicode";

/** Shared by the browser tool and the server endpoint; never stores submitted text. */
export function convertBangla(text: string, direction: ConversionDirection): string {
  if (typeof text !== "string" || text.length > MAX_CONVERTER_LENGTH) {
    throw new RangeError(`Text must contain at most ${MAX_CONVERTER_LENGTH} UTF-16 code units.`);
  }
  if (direction === "unicode-to-bijoy") return toBijoy(text, { flavour: "classic" });
  if (direction === "bijoy-to-unicode") {
    // The engine preserves a standalone ¶ as Latin punctuation. In this explicit
    // Bijoy tool it is the classic ক্ষ glyph; normalize to its modern equivalent.
    // Previous: return toUnicode(text);
    return toUnicode(text.replace(/¶/g, "ÿ"));
  }
  throw new TypeError("Unsupported conversion direction.");
}
