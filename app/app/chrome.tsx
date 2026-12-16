"use client";

import Link from "next/link";
import { usePill } from "../lib/use-pill";
import { useEffect, useState, useSyncExternalStore } from "react";
import { DAILY_GOAL_MIN, readStats, type StudyStats } from "@/lib/study-stats";

const THEMES = [
  { id: "espresso", label: "Espresso" },
  { id: "cool", label: "Cool" },
  { id: "midnight", label: "Midnight" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

const THEME_EVENT = "ff-theme";

const THEME_COLORS: Record<ThemeId, string> = {
  espresso: "#f2dc88",
  cool: "#c9ddd4",
  midnight: "#23202b",
};

function syncThemeColor(theme: ThemeId) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

function subscribeTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function readTheme(): ThemeId {
  const saved = document.documentElement.getAttribute("data-theme");
  return saved === "cool" || saved === "midnight" ? saved : "espresso";
}

// Text size for readers who need bigger type. The whole UI is sized in rem, so changing the
// root font size scales everything. Saved like the theme and applied before first paint.
const TEXT_SIZES = [
  { id: "normal", label: "Normal" },
  { id: "lg", label: "Large" },
  { id: "xl", label: "Larger" },
] as const;
type TextSizeId = (typeof TEXT_SIZES)[number]["id"];
const TEXT_EVENT = "ff-text-size";

function readTextSize(): TextSizeId {
  const saved = document.documentElement.getAttribute("data-text");
  return saved === "lg" || saved === "xl" ? saved : "normal";
}

function subscribeTextSize(onChange: () => void) {
  window.addEventListener(TEXT_EVENT, onChange);
  return () => window.removeEventListener(TEXT_EVENT, onChange);
}

export function TextSizeButton() {
  const size = useSyncExternalStore(subscribeTextSize, readTextSize, () => "normal" as TextSizeId);
  const index = TEXT_SIZES.findIndex((item) => item.id === size);
  const next = TEXT_SIZES[(index + 1) % TEXT_SIZES.length];

  function cycle() {
    if (next.id === "normal") document.documentElement.removeAttribute("data-text");
    else document.documentElement.setAttribute("data-text", next.id);
    try {
      window.localStorage.setItem("ff-text", next.id);
    } catch {
      // A size that does not save still works for this visit.
    }
    window.dispatchEvent(new Event(TEXT_EVENT));
  }

  return (
    <button
      type="button"
      onClick={cycle}
      className="nav-link"
      aria-label={`Text size: ${TEXT_SIZES[index].label}. Switch to ${next.label}.`}
      title={`Text size: ${TEXT_SIZES[index].label}`}
    >
      <span aria-hidden="true">
        A<span className="text-[1.15em]">A</span>
        {size !== "normal" ? <span className="ml-0.5 text-[0.7em]">{size === "lg" ? "+" : "++"}</span> : null}
      </span>
    </button>
  );
}

export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "espresso" as ThemeId);
  const { refs: chips, pill } = usePill(theme);

  useEffect(() => {
    syncThemeColor(readTheme());
  }, []);

  function choose(next: ThemeId) {
    document.documentElement.setAttribute("data-theme", next);
    syncThemeColor(next);
    try {
      window.localStorage.setItem("ff-theme", next);
    } catch {
      // A theme that does not save is still usable.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <div className="theme-switch" role="group" aria-label="Color theme">
      <span
        className="theme-pill"
        aria-hidden="true"
        style={{
          width: pill.w,
          height: pill.h,
          transform: `translate(${pill.x}px, ${pill.y}px)`,
        }}
      />
      {THEMES.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            chips.current[item.id] = el;
          }}
          type="button"
          onClick={() => choose(item.id)}
          aria-pressed={theme === item.id}
          data-theme-id={item.id}
          className="theme-chip"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function useStudyStats(): StudyStats {
  const [stats, setStats] = useState<StudyStats>({ minutes: 0, beans: 0 });

  useEffect(() => {
    const update = () => setStats(readStats());
    update();
    window.addEventListener("ff-stats", update);
    return () => window.removeEventListener("ff-stats", update);
  }, []);

  return stats;
}

export function TopBar({ active }: { active?: "home" | "test" }) {
  const stats = useStudyStats();
  const filled = Math.min(100, Math.round((stats.minutes / DAILY_GOAL_MIN) * 100));

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-6xl px-3 py-2.5">
        <div className="toy-bar flex flex-wrap items-center justify-between gap-2 px-2.5 py-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/" className="brand">
              <span className="brand-dot" aria-hidden="true" />
              Format Forge
            </Link>
            <nav className="flex items-center gap-0.5" aria-label="Main">
              <Link
                href="/"
                className={`nav-link ${active === "home" ? "is-active" : ""}`}
                aria-current={active === "home" ? "page" : undefined}
              >
                Home
              </Link>
              <Link
                href="/practice"
                className={`nav-link ${active === "test" ? "is-active" : ""}`}
                aria-current={active === "test" ? "page" : undefined}
              >
                Test
              </Link>
            </nav>
            <ThemeSwitch />
            <TextSizeButton />
          </div>
          <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
            <span className="pill pill-season" title="This season's badge">
              <FlowerIcon />
              Sakura Season
            </span>
            <span className="pill" title="Focus minutes today">
              <ClockIcon />
              <span className="nums">{stats.minutes}</span> min
            </span>
            <span
              className="pill"
              title={`Coffee beans earned today · ${filled}% of the ${DAILY_GOAL_MIN} minute goal`}
            >
              <BeanIcon />
              <span className="nums">{stats.beans}</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Dock({
  active,
  hasResults = false,
  onTab,
}: {
  active: "test" | "results" | "profile";
  hasResults?: boolean;
  onTab: (tab: "test" | "results" | "profile") => void;
}) {
  return (
    <nav className="dock" aria-label="Main menu">
      <Link href="/" className="dock-btn" aria-label="Home">
        <HomeIcon />
        <span className="dock-label">Home</span>
        {hasResults ? <span className="dock-dot" /> : null}
      </Link>
      <button
        type="button"
        onClick={() => onTab("test")}
        className="dock-btn"
        aria-current={active === "test" ? "page" : undefined}
      >
        <BookIcon />
        <span className="dock-label">Test</span>
      </button>
      <button
        type="button"
        onClick={() => onTab("results")}
        className="dock-btn"
        aria-current={active === "results" ? "page" : undefined}
      >
        <ChartIcon />
        <span className="dock-label">Results</span>
      </button>
      <button
        type="button"
        onClick={() => onTab("profile")}
        className="dock-btn"
        aria-current={active === "profile" ? "page" : undefined}
      >
        <UserIcon />
        <span className="dock-label">Edit</span>
      </button>
    </nav>
  );
}

export function StatsStrip() {
  const stats = useStudyStats();
  const filled = Math.min(100, Math.round((stats.minutes / DAILY_GOAL_MIN) * 100));

  return (
    <div className="panel flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
      <div className="flex items-center gap-2">
        <ClockIcon />
        <span className="nums font-display text-xl font-black">{stats.minutes}</span>
        <span className="text-xs font-bold text-muted">min focused</span>
      </div>
      <div className="flex items-center gap-2">
        <BeanIcon />
        <span className="nums font-display text-xl font-black">{stats.beans}</span>
        <span className="text-xs font-bold text-muted">
          {stats.beans === 1 ? "bean" : "beans"} earned
        </span>
      </div>
      <div className="min-w-[160px] flex-1">
        <div className="flex items-center justify-between text-[11px] font-extrabold">
          <span>Daily goal</span>
          <span className="nums text-muted">{DAILY_GOAL_MIN} min</span>
        </div>
        <div className="track mt-1.5">
          <div className="fill" style={{ width: `${filled}%` }} />
        </div>
      </div>
    </div>
  );
}

function FlowerIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <circle cx="12" cy="5" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="19" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="5" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="19" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function BeanIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <ellipse
        cx="12"
        cy="12"
        rx="6"
        ry="9"
        transform="rotate(35 12 12)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 7c3 2 5 8 2 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9.8 20.5v-6h4.4v6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2.5 2.5 0 0 1 2 1v14a2.5 2.5 0 0 0-2-1H5.5A1.5 1.5 0 0 1 4 16.5z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2.5 2.5 0 0 0-2 1v14a2.5 2.5 0 0 1 2-1h4.5A1.5 1.5 0 0 0 20 16.5z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 20h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="5.5" y="12" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
      <rect x="11" y="8" width="4" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
      <rect x="16.5" y="4.5" width="4" height="13.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth="2" />
      <path
        d="M4.5 20c0-3.6 3.4-5.6 7.5-5.6s7.5 2 7.5 5.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
