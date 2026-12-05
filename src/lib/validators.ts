import { parseDay, isFutureDay } from "@/lib/format";
import { roundTenth } from "@/lib/delta";

export type MeasureInput = {
  childId: string;
  heightCm: number;
  weightKg: number;
  recordedOn: Date;
  note: string;
};

export type ChildInput = {
  givenName: string;
  familyName: string;
  preferredName: string;
  bornOn: Date;
  note: string;
};

function parseTenth(raw: string, min: number, max: number) {
  if (!/^\d+(\.\d)?$/.test(raw)) return null;
  const number = roundTenth(Number(raw));
  if (number < min || number > max) return null;
  return number;
}

export function parseMeasure(formData: FormData): { ok: true; data: MeasureInput } | { ok: false; error: string } {
  const childId = String(formData.get("childId") || "").trim();
  const heightCm = parseTenth(String(formData.get("heightCm") || "").trim(), 30, 230);
  const weightKg = parseTenth(String(formData.get("weightKg") || "").trim(), 2, 200);
  const recordedOn = parseDay(String(formData.get("recordedOn") || ""));
  const note = cleanText(formData.get("note"), 500);

  if (!childId) return { ok: false, error: "Choose a child." };
  if (heightCm == null) return { ok: false, error: "Enter height in centimeters, from 30.0 to 230.0, with at most one decimal." };
  if (weightKg == null) return { ok: false, error: "Enter weight in kilograms, from 2.0 to 200.0, with at most one decimal." };
  if (!recordedOn) return { ok: false, error: "Enter the date of the entry." };
  if (isFutureDay(recordedOn)) return { ok: false, error: "The entry date cannot be in the future." };
  return { ok: true, data: { childId, heightCm, weightKg, recordedOn, note } };
}

export function parseChild(formData: FormData): { ok: true; data: ChildInput } | { ok: false; error: string } {
  const givenName = cleanText(formData.get("givenName"), 40);
  const familyName = cleanText(formData.get("familyName"), 40);
  const preferredName = cleanText(formData.get("preferredName"), 40);
  const bornOn = parseDay(String(formData.get("bornOn") || ""));
  const note = cleanText(formData.get("note"), 500);
  if (givenName.length < 2) return { ok: false, error: "Enter a given name." };
  if (familyName.length < 2) return { ok: false, error: "Enter a family name." };
  if (!bornOn) return { ok: false, error: "Enter the child's birth date." };
  if (isFutureDay(bornOn)) return { ok: false, error: "The birth date cannot be in the future." };
  if (bornOn.getUTCFullYear() < 1995) return { ok: false, error: "Height Book keeps birth dates from 1995 onward." };
  return { ok: true, data: { givenName, familyName, preferredName, bornOn, note } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export function safeBookPath(value: FormDataEntryValue | null, fallback: string) {
  if (
    value === "/children" ||
    value === "/measures" ||
    value === "/admin/children" ||
    value === "/admin/measures"
  ) {
    return value;
  }
  return fallback;
}
