import type { ComponentProps } from "react";

export const inputClass =
  "w-full rounded-lg border border-line bg-surface-raised px-3 py-3 text-base text-ink " +
  "placeholder:text-ink-faint transition-colors duration-300 ease-settle " +
  "hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50 " +
  "aria-invalid:border-danger";

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

/** Label, input, optional hint and inline error, wired together for screen readers. */
export function Field({ name, label, hint, error, className = "", ...rest }: FieldProps) {
  const id = `field-${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${inputClass} ${className}`.trim()}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Form-level message. Errors are announced immediately, confirmations politely. */
export function FormMessage({ tone, children }: { tone: "error" | "success"; children: string }) {
  const color = tone === "error" ? "text-danger" : "text-ok";
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border border-line bg-surface-raised px-3 py-3 text-sm ${color}`}
    >
      {children}
    </p>
  );
}
