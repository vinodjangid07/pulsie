import { customAlphabet } from "nanoid";

// Exclude 0, 1, i, l, and o so scratched stickers remain readable by hand.
const SHORT_ID_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const SHORT_ID_LENGTH = 7;

const createShortId = customAlphabet(SHORT_ID_ALPHABET, SHORT_ID_LENGTH);
const SHORT_ID_REGEX = new RegExp(`^[${SHORT_ID_ALPHABET}]{${SHORT_ID_LENGTH}}$`);

export function generateShortId(): string {
  return createShortId();
}

export function isValidShortId(value: string): boolean {
  return SHORT_ID_REGEX.test(value);
}
