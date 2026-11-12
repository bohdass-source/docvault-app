"use client";

import { REMINDER_OFFSET_CHOICES } from "@/lib/documents";
import { fill } from "@/lib/format";

/** Toggle chips for reminder lead times. Submits as `reminderOffsets` values. */
export function OffsetChips({
  selected,
  onToggle,
  dayOne,
  days,
}: {
  selected: number[];
  onToggle: (days: number) => void;
  /** Label for one day, for example "1 day". */
  dayOne: string;
  /** Template for the rest, for example "{days} days". */
  days: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {REMINDER_OFFSET_CHOICES.map((value) => (
        <label
          key={value}
          className={
            "figure flex cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-raised px-3 py-3 text-sm " +
            "text-ink-muted transition-colors duration-300 ease-settle hover:bg-surface-hover " +
            "has-[:checked]:border-accent has-[:checked]:text-ink " +
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
          }
        >
          <input
            type="checkbox"
            name="reminderOffsets"
            value={value}
            checked={selected.includes(value)}
            onChange={() => onToggle(value)}
            className="sr-only"
          />
          {value === 1 ? dayOne : fill(days, { days: value })}
        </label>
      ))}
    </div>
  );
}

export function toggleOffset(current: number[], days: number): number[] {
  return current.includes(days) ? current.filter((value) => value !== days) : [...current, days];
}
