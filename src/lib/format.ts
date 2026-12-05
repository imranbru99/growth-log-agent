export function parseDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function todayStamp(now = new Date()) {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export function isFutureDay(date: Date, now = new Date()) {
  const limit = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 12, 0, 0);
  return date.getTime() > limit;
}

export function yearsSince(born: Date, on = new Date()) {
  let years = on.getUTCFullYear() - born.getUTCFullYear();
  const month = on.getUTCMonth() - born.getUTCMonth();
  if (month < 0 || (month === 0 && on.getUTCDate() < born.getUTCDate())) years -= 1;
  return Math.max(0, years);
}

export function formatMeasure(value: number) {
  return value.toFixed(1);
}

export function formatDelta(value: number | null) {
  if (value == null) return "";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}`;
}

export function formatStamp(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}
