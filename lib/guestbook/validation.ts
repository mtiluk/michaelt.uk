export const MAX_NAME_LENGTH = 32;
export const MAX_NOTE_LENGTH = 140;

/** One tidy line: no control or invisible characters (emoji joiners stay) and no towers of accents. */
export function cleanText(value: string) {
  return value
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .replace(/(?!‍)[\p{Cc}\p{Cf}]/gu, "")
    .replace(/(\p{M}{2})\p{M}+/gu, "$1")
    .trim();
}
