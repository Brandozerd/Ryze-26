export type StudyStats = { minutes: number; beans: number };

export const DAILY_GOAL_MIN = 30;

const KEY = "ff-stats-v1";

function todayKey(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function readRaw(): StudyStats {
  if (typeof window === "undefined") return { minutes: 0, beans: 0 };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { minutes: 0, beans: 0 };
    const parsed = JSON.parse(raw) as { day?: string; minutes?: number; beans?: number };
    if (parsed.day !== todayKey()) return { minutes: 0, beans: 0 };
    return { minutes: Number(parsed.minutes) || 0, beans: Number(parsed.beans) || 0 };
  } catch {
    return { minutes: 0, beans: 0 };
  }
}

function write(next: StudyStats) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ day: todayKey(), ...next }));
  } catch {
    // The counters are a nicety. Ignore storage failures.
  }
  window.dispatchEvent(new Event("ff-stats"));
}

export function readStats(): StudyStats {
  return readRaw();
}

export function addFocusMinutes(minutes: number) {
  const rounded = Math.round(minutes);
  if (rounded <= 0) return;
  const current = readRaw();
  write({ ...current, minutes: current.minutes + rounded });
}

export function addBeans(count: number) {
  if (count <= 0) return;
  const current = readRaw();
  write({ ...current, beans: current.beans + Math.round(count) });
}
