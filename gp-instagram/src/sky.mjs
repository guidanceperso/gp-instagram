import * as A from "astronomy-engine";
import { PHASES } from "./content.mjs";

const TZ = "Europe/Paris";
// Date du jour à Paris (AAAA-MM-JJ), ou la date passée en argument.
export function parisToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(new Date());
}
// Midi (heure de Paris) de la date donnée, sans dépendre du fuseau du serveur.
export function noonParis(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, 12));
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", hour12: false }).format(guess);
  const offset = Number(parts) - 12; // 1 (hiver) ou 2 (été)
  return new Date(Date.UTC(y, m - 1, d, 12 - offset));
}
export const moonSign = (date) => Math.floor(A.EclipticGeoMoon(date).lon / 30) % 12;
export const sunSign = (date) => Math.floor(A.SunPosition(date).elon / 30) % 12;
export function moonPhase(date) {
  const a = A.MoonPhase(date);
  return PHASES.find((p) => a < p.max);
}
export function addDays(ymd, n) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
export function weekday(ymd) { // 0 = dimanche
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
export function labelDay(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  const s = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function labelShort(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d))).replace(/^1 /, "1er ");
}

export const moonPhaseAngle = (date) => A.MoonPhase(date);
