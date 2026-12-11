"use client";

import { useState } from "react";
import type { FormatProfile } from "@/lib/exam-formats";
import { Chip } from "./ui";

const inputClass = "field mt-1";
const labelClass = "block text-[11px] font-extrabold uppercase tracking-[0.1em] text-muted";
const addClass =
  "btn h-full shrink-0 !rounded-[14px] !px-3.5 !py-2 text-xs hover:!bg-surface";

export default function ProfileEditor({
  profile,
  onChange,
}: {
  profile: FormatProfile;
  onChange: (profile: FormatProfile) => void;
}) {
  const [skillDraft, setSkillDraft] = useState("");
  const [trapDraft, setTrapDraft] = useState("");

  const set = (patch: Partial<FormatProfile>) =>
    onChange({ ...profile, ...patch, source: "custom" });

  const addSkill = () => {
    const name = skillDraft.trim();
    if (!name) return;
    if (profile.skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase())) return;
    set({
      skills: [...profile.skills, { name, description: "Added by you" }].slice(0, 6),
    });
    setSkillDraft("");
  };

  const addTrap = () => {
    const name = trapDraft.trim();
    if (!name) return;
    if (profile.traps.some((trap) => trap.name.toLowerCase() === name.toLowerCase())) return;
    set({
      traps: [...profile.traps, { name, description: "A wrong answer that looks right" }].slice(0, 6),
    });
    setTrapDraft("");
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_5.5rem_9.5rem]">
        <label className={labelClass}>
          Name
          <input
            className={inputClass}
            value={profile.name}
            onChange={(event) => set({ name: event.target.value.slice(0, 60) })}
          />
        </label>
        <label className={labelClass}>
          Choices
          <select
            className={inputClass}
            value={profile.optionsPerQuestion}
            onChange={(event) => set({ optionsPerQuestion: Number(event.target.value) })}
          >
            {[2, 3, 4, 5].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Seconds each
          <input
            type="number"
            min={20}
            max={240}
            className={`${inputClass} nums sm:w-28`}
            value={profile.secondsPerQuestion}
            onChange={(event) =>
              set({
                secondsPerQuestion: Math.min(
                  240,
                  Math.max(20, Number(event.target.value) || 60),
                ),
              })
            }
          />
        </label>
      </div>

      <div>
        <p className={labelClass}>Skills scored</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.skills.map((skill) => (
            <Chip
              key={skill.name}
              tone="accent"
              title={skill.description}
              onRemove={
                profile.skills.length > 1
                  ? () =>
                      set({
                        skills: profile.skills.filter((item) => item.name !== skill.name),
                      })
                  : undefined
              }
            >
              {skill.name}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            className={inputClass}
            placeholder="Add a skill, e.g. Stoichiometry"
            value={skillDraft}
            onChange={(event) => setSkillDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSkill();
              }
            }}
          />
          <button type="button" onClick={addSkill} className={addClass}>
            Add
          </button>
        </div>
      </div>

      <div>
        <p className={labelClass}>Traps</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.traps.map((trap) => (
            <Chip
              key={trap.name}
              title={trap.description}
              onRemove={
                profile.traps.length > 1
                  ? () =>
                      set({
                        traps: profile.traps.filter((item) => item.name !== trap.name),
                      })
                  : undefined
              }
            >
              {trap.name}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            className={inputClass}
            placeholder="Add a trap, e.g. Unit slip"
            value={trapDraft}
            onChange={(event) => setTrapDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTrap();
              }
            }}
          />
          <button type="button" onClick={addTrap} className={addClass}>
            Add
          </button>
        </div>
      </div>

      <p className="text-xs leading-[1.6] text-muted">{profile.summary}</p>
    </div>
  );
}
