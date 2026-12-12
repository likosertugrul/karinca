import "server-only";
import { randomBytes } from "node:crypto";

// Karıştırılan karakterler yok (0/O, 1/I/L, 5/S, 8/B, 2/Z)
const ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";

export function appointmentCode() {
  const bytes = randomBytes(6);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function manageToken() {
  return randomBytes(24).toString("base64url");
}
