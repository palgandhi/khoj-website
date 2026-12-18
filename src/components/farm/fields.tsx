"use client";

import type { ReactNode } from "react";

import { useLanguage } from "@/lib/i18n/context";

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {hint ? <p className="text-xs text-ink-faint">{hint}</p> : null}
      {children}
      {error ? <p className="text-xs text-crit">{error}</p> : null}
    </div>
  );
}

export const controlClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink " +
  "placeholder:text-ink-faint focus:border-teal focus:outline-none";

export function Select({
  id,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <select id={id} className={controlClass} value={value} onChange={(e) => onChange(e.target.value)}>
      {placeholder ? <option value="">{placeholder}</option> : null}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function NumberInput({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = "any",
  suffix,
  placeholder,
}: {
  id: string;
  value: number | "";
  onChange: (v: number | "") => void;
  min?: number;
  max?: number;
  step?: string | number;
  suffix?: string;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        className={`${controlClass} ${suffix ? "pr-24" : ""}`}
        value={value}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
      />
      {suffix ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-faint">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

/** Segmented control — easier to tap than a dropdown, and shows all options at once. */
export function Choice<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 3)}, 1fr)` }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`flex cursor-pointer flex-col gap-0.5 rounded-sm border px-3.5 py-3 text-left text-sm transition-colors ${
              active
                ? "border-teal bg-teal-wash font-medium text-ink"
                : "border-line bg-surface text-ink-soft hover:border-ink-faint"
            }`}
          >
            <span>{o.label}</span>
            {o.hint ? <span className="text-xs text-ink-faint">{o.hint}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function YesNo({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const { t } = useLanguage();
  return (
    <Choice<"yes" | "no">
      value={value ? "yes" : "no"}
      onChange={(v) => onChange(v === "yes")}
      options={[
        { value: "yes", label: t.common.yes },
        { value: "no", label: t.common.no },
      ]}
    />
  );
}
