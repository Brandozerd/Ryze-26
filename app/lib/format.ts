export function formatUsd(usd: number): string {
  if (usd === 0) return "$0.00";
  if (usd < 0.01) return "< $0.01";
  return `$${usd.toFixed(2)}`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function emptyStats(): {
  generated: number;
  solvedBlind: number;
  ambiguous: number;
  wrongKey: number;
  passed: number;
  thrownOut: number;
} {
  return { generated: 0, solvedBlind: 0, ambiguous: 0, wrongKey: 0, passed: 0, thrownOut: 0 };
}
