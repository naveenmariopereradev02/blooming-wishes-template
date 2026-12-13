/**
 * schedule.ts – timezone-aware scheduled unlock helpers (Phase 6).
 * Converts a chosen local date/time + IANA timezone into an exact UTC ISO string
 * using native Intl.DateTimeFormat (zero extra dependencies).
 */

export const COMMON_TIMEZONES = [
  'Asia/Colombo',
  'Asia/Kolkata',
  'UTC',
  'Europe/London',
  'Europe/Paris',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
] as const;

export function getLocalTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && isValidTimeZone(tz) ? tz : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function isValidTimeZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

function getZonedParts(utcMs: number, timeZone: string) {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map: Record<string, number> = {};
  for (const part of fmt.formatToParts(new Date(utcMs))) {
    if (part.type !== 'literal') map[part.type] = Number(part.value);
  }
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === 24 ? 0 : map.hour,
    minute: map.minute,
    second: map.second ?? 0,
  };
}

/**
 * Interprets a `YYYY-MM-DDTHH:mm` string in `timeZone` and returns an exact UTC ISO-8601 string.
 * Uses 2-pass offset refinement so DST transitions and half-hour offsets (+05:30) resolve accurately.
 */
export function localDateTimeToUtcIso(localValue: string, timeZone: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localValue.trim());
  if (!m) return undefined;
  const [, yr, mo, dy, hr, mn, sc] = m;
  const targetAsUtc = Date.UTC(Number(yr), Number(mo) - 1, Number(dy), Number(hr), Number(mn), Number(sc ?? 0));
  if (Number.isNaN(targetAsUtc)) return undefined;

  let guess = targetAsUtc;
  for (let pass = 0; pass < 2; pass++) {
    const p = getZonedParts(guess, timeZone);
    const renderedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    guess += targetAsUtc - renderedAsUtc;
  }
  return new Date(guess).toISOString();
}

/** Formats a UTC ISO timestamp as `YYYY-MM-DDTHH:mm` inside `timeZone` for `<input type="datetime-local">`. */
export function utcIsoToLocalInput(iso: string, timeZone: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const p = getZonedParts(ms, timeZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** Returns a human-readable date/time string in the given IANA timezone. */
export function formatUnlockDate(iso: string, timeZone: string, lang = 'en'): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  try {
    return new Intl.DateTimeFormat(lang, {
      timeZone: safeTz,
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toUTCString();
  }
}

export interface RemainingParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getRemainingParts(unlockAtIso: string, nowMs = Date.now()): RemainingParts {
  const target = Date.parse(unlockAtIso);
  if (Number.isNaN(target) || target <= nowMs) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalMs = target - nowMs;
  const totalSec = Math.ceil(totalMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { totalMs, days, hours, minutes, seconds };
}

export function isUnlockPending(unlockAt?: string, nowMs = Date.now()): boolean {
  if (!unlockAt) return false;
  const target = Date.parse(unlockAt);
  return !Number.isNaN(target) && target > nowMs;
}
